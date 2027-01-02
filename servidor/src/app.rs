use crate::db::{self, Db, Gravado};
use axum::{
    extract::{DefaultBodyLimit, Path, Query, State},
    http::{header, HeaderMap, HeaderValue, StatusCode},
    response::{Html, IntoResponse, Redirect, Response},
    routing::{delete, get, post}, Json, Router,
};
use base64::{engine::general_purpose::URL_SAFE_NO_PAD as B64, Engine};
use serde::Deserialize;
use serde_json::{json, value::RawValue, Value};
use sha2::{Digest, Sha256};
use std::{path::PathBuf, sync::Arc, time::Duration};
use tower_http::{compression::CompressionLayer, services::{ServeDir, ServeFile}, set_header::SetResponseHeaderLayer};

#[derive(Clone)]
pub struct Servico { pub nome: &'static str, pub id: String, pub segredo: String, pub autorizar: String, pub trocar: String, pub perfil: String, pub ambito: &'static str, pub campo: &'static str }
impl Servico {
    pub fn google(id: String, segredo: String) -> Self {
        Servico { nome: "google", id, segredo, autorizar: "https://accounts.google.com/o/oauth2/v2/auth".into(), trocar: "https://oauth2.googleapis.com/token".into(), perfil: "https://openidconnect.googleapis.com/v1/userinfo".into(), ambito: "openid", campo: "sub" }
    }
    pub fn discord(id: String, segredo: String) -> Self {
        Servico { nome: "discord", id, segredo, autorizar: "https://discord.com/oauth2/authorize".into(), trocar: "https://discord.com/api/oauth2/token".into(), perfil: "https://discord.com/api/users/@me".into(), ambito: "identify", campo: "id" }
    }
}
pub struct Cfg { pub publico: String, pub web: PathBuf, pub fotos: PathBuf, pub servicos: Vec<Servico> }
#[derive(Clone)]
pub struct App { cfg: Arc<Cfg>, db: Db, http: reqwest::Client }

pub struct Erro(StatusCode, &'static str);
impl IntoResponse for Erro { fn into_response(self) -> Response { (self.0, Json(json!({ "erro": self.1 }))).into_response() } }
impl From<rusqlite::Error> for Erro { fn from(e: rusqlite::Error) -> Self { eprintln!("base de dados: {e}"); Erro(StatusCode::INTERNAL_SERVER_ERROR, "Erro no servidor.") } }
type R<T> = Result<T, Erro>;

fn aleatorio() -> String { let mut b = [0u8; 32]; getrandom::fill(&mut b).expect("sem fonte de números aleatórios"); B64.encode(b) }
fn hash(s: &str) -> [u8; 32] { Sha256::digest(s.as_bytes()).into() }
/// A página, com a versão de cada ficheiro no endereço. Assim, nem o browser nem a Cloudflare entregam código antigo.
fn pagina(web: &std::path::Path) -> String {
    let mut s = std::fs::read_to_string(web.join("index.html")).expect("falta web/index.html");
    for f in ["app.css", "dados.js", "linguas.js", "app.js", "captura.js"] {
        let v = B64.encode(&Sha256::digest(std::fs::read(web.join(f)).unwrap_or_else(|e| panic!("{f}: {e}")))[..9]);
        s = s.replace(&format!("\"{f}\""), &format!("\"{f}?v={v}\""));
    }
    s
}
/// O endereço de um retrato muda quando a imagem muda (`?v=`), por isso cada aparelho pode ficar com ele um ano.
async fn guardar_retrato(p: axum::extract::Request, seguinte: axum::middleware::Next) -> Response {
    let versao = p.uri().query().is_some_and(|q| q.split('&').any(|x| x.starts_with("v=")));
    let mut r = seguinte.run(p).await;
    let ok = r.status().is_success() || r.status() == StatusCode::NOT_MODIFIED;
    let v = match (ok, versao) { (true, true) => "public, max-age=31536000, immutable", (true, false) => "public, max-age=3600", _ => "no-store" };
    r.headers_mut().insert(header::CACHE_CONTROL, HeaderValue::from_static(v)); r
}
fn desafio(v: &str) -> String { B64.encode(hash(v)) }

impl App {
    pub fn novo(cfg: Cfg, db: Db) -> Self {
        let http = reqwest::Client::builder().timeout(Duration::from_secs(10)).user_agent("MCOCCompanionApp (https://github.com/Alexandre0911/mcoc-companion, 0.1)").redirect(reqwest::redirect::Policy::none()).build().expect("cliente HTTP");
        App { cfg: Arc::new(cfg), db, http }
    }
    fn seguro(&self) -> bool { self.cfg.publico.starts_with("https://") }
    fn nome(&self, n: &str) -> String { if self.seguro() { format!("__Host-{n}") } else { n.into() } }
    fn bolacha(&self, n: &str, v: &str, idade: i64) -> HeaderValue {
        let s = format!("{}={v}; Path=/; Max-Age={idade}; HttpOnly; SameSite=Lax{}", self.nome(n), if self.seguro() { "; Secure" } else { "" });
        HeaderValue::from_str(&s).expect("bolacha")
    }
    fn ler_bolacha(&self, h: &HeaderMap, n: &str) -> Option<String> {
        let n = self.nome(n);
        h.get_all(header::COOKIE).iter().filter_map(|v| v.to_str().ok()).flat_map(|v| v.split(';')).filter_map(|p| p.trim().split_once('=')).find(|(k, _)| *k == n).map(|(_, v)| v.to_owned())
    }
    fn servico(&self, n: &str) -> R<&Servico> { self.cfg.servicos.iter().find(|s| s.nome == n).ok_or(Erro(StatusCode::NOT_FOUND, "Esse login não está ativo.")) }
    fn volta(&self, s: &Servico) -> String { format!("{}/auth/{}/volta", self.cfg.publico, s.nome) }
    /// Sessão pela bolacha do browser ou pelo token da aplicação de computador.
    async fn sessao(&self, h: &HeaderMap, altera: bool) -> R<([u8; 32], i64, String)> {
        let fora = Erro(StatusCode::UNAUTHORIZED, "Inicia sessão primeiro.");
        let chave = if let Some(t) = h.get(header::AUTHORIZATION).and_then(|v| v.to_str().ok()).and_then(|v| v.strip_prefix("Bearer ")) { t.to_owned() } else {
            // Com bolacha, só o nosso próprio site pode alterar dados.
            if altera && h.get(header::ORIGIN).and_then(|v| v.to_str().ok()) != Some(self.cfg.publico.as_str()) { return Err(Erro(StatusCode::FORBIDDEN, "Pedido recusado.")); }
            match self.ler_bolacha(h, "ql") { Some(c) => c, None => return Err(fora) }
        };
        let k = hash(&chave);
        self.db.com(move |c| db::quem(c, k)).await?.map(|(id, s)| (k, id, s)).ok_or(fora)
    }
    async fn externo(&self, s: &Servico, code: &str, verificador: &str) -> Result<String, String> {
        #[derive(Deserialize)] struct T { access_token: String }
        let volta = self.volta(s);
        let r = self.http.post(&s.trocar).form(&[("grant_type", "authorization_code"), ("code", code), ("redirect_uri", &volta), ("client_id", &s.id), ("client_secret", &s.segredo), ("code_verifier", verificador)]).send().await.map_err(|e| e.without_url().to_string())?;
        if !r.status().is_success() { return Err(format!("troca do código: {}", r.status())); }
        let t: T = r.json().await.map_err(|e| e.without_url().to_string())?;
        let r = self.http.get(&s.perfil).bearer_auth(t.access_token).send().await.map_err(|e| e.without_url().to_string())?;
        if !r.status().is_success() { return Err(format!("perfil: {}", r.status())); }
        let v: Value = r.json().await.map_err(|e| e.without_url().to_string())?;
        v[s.campo].as_str().filter(|x| !x.is_empty() && x.len() <= 128).map(str::to_owned).ok_or("perfil sem identificador".into())
    }
}

#[derive(Deserialize)] struct Entrar { porta: Option<u16>, desafio: Option<String> }
async fn entrar(State(a): State<App>, Path(p): Path<String>, Query(q): Query<Entrar>) -> R<Response> {
    let s = a.servico(&p)?;
    let pc = match (q.porta, q.desafio) {
        (None, None) => String::new(),
        (Some(po), Some(d)) if po >= 1024 && d.len() == 43 && d.bytes().all(|b| b.is_ascii_alphanumeric() || b == b'-' || b == b'_') => format!("{po}.{d}"),
        _ => return Err(Erro(StatusCode::BAD_REQUEST, "Pedido inválido.")),
    };
    let (estado, ver) = (aleatorio(), aleatorio());
    let u = url::Url::parse_with_params(&s.autorizar, [("response_type", "code"), ("client_id", &s.id), ("redirect_uri", &a.volta(s)), ("scope", s.ambito), ("state", &estado), ("code_challenge", &desafio(&ver)), ("code_challenge_method", "S256")]).map_err(|_| Erro(StatusCode::INTERNAL_SERVER_ERROR, "Configuração inválida."))?;
    let mut r = Redirect::to(u.as_str()).into_response();
    r.headers_mut().append(header::SET_COOKIE, a.bolacha("ql_login", &format!("{p}.{estado}.{ver}.{pc}"), 600));
    Ok(r)
}
fn aviso(t: &str) -> Response {
    (StatusCode::BAD_REQUEST, Html(format!("<!DOCTYPE html><html lang=pt><meta charset=utf-8><meta name=viewport content='width=device-width'><title>MCOC Companion App</title><body style='background:#2b0b1a;color:#fff4ef;font:18px system-ui;padding:32px'><h1>Não foi possível entrar</h1><p>{t}</p><p><a style='color:#d6f53d' href='/#dados'>Voltar à aplicação</a><p lang=en>Sign-in didn't finish. Go back to the app and try again."))).into_response()
}
#[derive(Deserialize)] struct Volta { code: Option<String>, state: Option<String> }
async fn volta(State(a): State<App>, Path(p): Path<String>, Query(q): Query<Volta>, h: HeaderMap) -> R<Response> {
    let s = a.servico(&p)?.clone();
    let b = a.ler_bolacha(&h, "ql_login").unwrap_or_default();
    let v: Vec<&str> = b.splitn(4, '.').collect();
    let mut r = match (v.as_slice(), q.state, q.code) {
        ([bp, estado, ver, pc], Some(st), Some(code)) if *bp == p && hash(&st) == hash(estado) => match a.externo(&s, &code, ver).await {
            Err(e) => { eprintln!("login {p}: {e}"); aviso("O serviço de login não respondeu como esperado. Tenta outra vez.") }
            Ok(ext) => {
                let conta = a.db.com(move |c| db::conta(c, s.nome, &ext)).await?;
                let chave = aleatorio(); let k = hash(&chave);
                if let Some((porta, d)) = pc.split_once('.') {
                    let d = d.to_owned();
                    a.db.com(move |c| db::guardar_codigo(c, k, conta, &d)).await?;
                    Redirect::to(&format!("http://127.0.0.1:{porta}/?codigo={chave}")).into_response()
                } else {
                    a.db.com(move |c| db::nova_sessao(c, conta, k)).await?;
                    let mut r = Redirect::to("/#plantel").into_response();
                    r.headers_mut().append(header::SET_COOKIE, a.bolacha("ql", &chave, db::SESSAO)); r
                }
            }
        },
        _ => aviso("O pedido expirou ou foi cancelado."),
    };
    r.headers_mut().append(header::SET_COOKIE, a.bolacha("ql_login", "", 0));
    Ok(r)
}
#[derive(Deserialize)] struct Troca { codigo: String, verificador: String }
async fn trocar(State(a): State<App>, Json(t): Json<Troca>) -> R<Json<Value>> {
    let (k, d) = (hash(&t.codigo), desafio(&t.verificador));
    let conta = a.db.com(move |c| db::usar_codigo(c, k, &d)).await?.ok_or(Erro(StatusCode::UNAUTHORIZED, "O código expirou."))?;
    let chave = aleatorio(); let k = hash(&chave);
    a.db.com(move |c| db::nova_sessao(c, conta, k)).await?;
    Ok(Json(json!({ "token": chave })))
}
async fn eu(State(a): State<App>, h: HeaderMap) -> R<Json<Value>> {
    let s: Vec<_> = a.cfg.servicos.iter().map(|s| s.nome).collect();
    match a.sessao(&h, false).await {
        Ok((_, id, por)) => Ok(Json(json!({ "servicos": s, "conta": desafio(&format!("conta {id}"))[..16], "por": por }))),
        Err(Erro(StatusCode::UNAUTHORIZED, _)) => Ok(Json(json!({ "servicos": s, "conta": null }))),
        Err(e) => Err(e),
    }
}
fn plantel(p: db::Plantel) -> R<Json<Value>> { Ok(Json(json!({ "rev": p.rev, "dados": serde_json::from_str::<Value>(&p.dados).map_err(|_| Erro(StatusCode::INTERNAL_SERVER_ERROR, "Plantel ilegível."))? }))) }
async fn ler(State(a): State<App>, h: HeaderMap) -> R<Json<Value>> {
    let (_, id, _) = a.sessao(&h, false).await?;
    match a.db.com(move |c| db::ler(c, id)).await? { Some(p) => plantel(p), None => Ok(Json(json!({ "rev": 0, "dados": null }))) }
}
#[derive(Deserialize)] struct Envio { rev: i64, dados: Box<RawValue> }
async fn gravar(State(a): State<App>, h: HeaderMap, Json(e): Json<Envio>) -> R<Response> {
    let (_, id, _) = a.sessao(&h, true).await?;
    let v: Value = serde_json::from_str(e.dados.get()).map_err(|_| Erro(StatusCode::BAD_REQUEST, "Plantel inválido."))?;
    let cabe = |p: &Value| ["ro", "re"].iter().all(|k| p[k].as_array().is_some_and(|l| l.len() <= 4000));
    // até três plantéis: o primeiro na raiz, os outros em "mais"
    let mais = v.get("mais").is_none_or(|m| m.as_array().is_some_and(|l| l.len() <= 2 && l.iter().all(cabe)));
    let nomes = v.get("nomes").is_none_or(|n| n.as_array().is_some_and(|l| l.len() <= 3 && l.iter().all(|x| x.as_str().is_some_and(|s| s.chars().count() <= 60))));
    if e.rev < 0 || !cabe(&v) || !mais || !nomes { return Err(Erro(StatusCode::BAD_REQUEST, "Plantel inválido.")); }
    Ok(match a.db.com(move |c| db::gravar(c, id, e.rev, v)).await? { Gravado::Ok(rev) => Json(json!({ "rev": rev })).into_response(), Gravado::Conflito(p) => (StatusCode::CONFLICT, plantel(p)?).into_response() })
}
async fn sair(State(a): State<App>, h: HeaderMap) -> R<Response> {
    let (k, _, _) = a.sessao(&h, true).await?;
    a.db.com(move |c| db::sair(c, k)).await?;
    Ok(([(header::SET_COOKIE, a.bolacha("ql", "", 0))], Json(json!({}))).into_response())
}
async fn apagar(State(a): State<App>, h: HeaderMap) -> R<Response> {
    let (_, id, _) = a.sessao(&h, true).await?;
    a.db.com(move |c| db::apagar(c, id)).await?;
    Ok(([(header::SET_COOKIE, a.bolacha("ql", "", 0))], Json(json!({}))).into_response())
}
async fn saude(State(a): State<App>) -> R<&'static str> { a.db.com(|c| c.query_row("SELECT 1", [], |r| r.get::<_, i64>(0))).await?; Ok("ok") }

pub fn rotas(a: App) -> Router {
    let fixo = |n: &'static str, v: &'static str| SetResponseHeaderLayer::if_not_present(header::HeaderName::from_static(n), HeaderValue::from_static(v));
    let api = Router::new()
        .route("/auth/{p}/entrar", get(entrar)).route("/auth/{p}/volta", get(volta))
        .route("/api/trocar", post(trocar)).route("/api/eu", get(eu)).route("/api/plantel", get(ler).put(gravar))
        .route("/api/sair", post(sair)).route("/api/conta", delete(apagar)).route("/saude", get(saude))
        .layer(DefaultBodyLimit::max(1024 * 1024)).layer(fixo("cache-control", "no-store"));
    let web = a.cfg.web.clone(); let pagina = pagina(&web); let fotos = a.cfg.fotos.clone();
    // a lista fica sem cache, para os retratos novos aparecerem logo
    let lista = Router::new().route_service("/lista.json", ServeFile::new(fotos.join("lista.json")));
    let fotos = Router::new().fallback_service(ServeDir::new(fotos)).layer(axum::middleware::from_fn(guardar_retrato))
        // a aplicação de computador lê os píxeis dos retratos para reconhecer as capturas
        .layer(fixo("access-control-allow-origin", "*")).merge(lista);
    api.with_state(a).nest("/fotos", fotos).route("/", get({ let p = pagina.clone(); || async { Html(p) } })).route("/index.html", get(|| async { Html(pagina) })).fallback_service(ServeDir::new(web))
        .layer(CompressionLayer::new())
        .layer(fixo("cache-control", "no-cache")).layer(fixo("x-content-type-options", "nosniff")).layer(fixo("referrer-policy", "no-referrer"))
        .layer(fixo("content-security-policy", "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data:; connect-src 'self'; manifest-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'"))
}

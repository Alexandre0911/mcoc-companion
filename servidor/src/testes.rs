use crate::{app::*, db::Db};
use axum::{extract::Query, routing::{get, post}, Form, Json, Router};
use base64::{engine::general_purpose::URL_SAFE_NO_PAD as B64, Engine};
use reqwest::{Client, Method, RequestBuilder, Response};
use serde_json::{json, Value};
use sha2::{Digest, Sha256};
use std::collections::HashMap;

async fn ouvir(r: Router) -> String { let l = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap(); let e = format!("http://{}", l.local_addr().unwrap()); tokio::spawn(async move { axum::serve(l, r).await.unwrap() }); e }
/// Serviço de login a fingir: o código "x~desafio" dá o utilizador x e confirma o PKCE.
async fn falso() -> String {
    ouvir(Router::new()
        .route("/t", post(|Form(f): Form<HashMap<String, String>>| async move {
            let (u, d) = f["code"].split_once('~').unwrap();
            if B64.encode(Sha256::digest(&f["code_verifier"])) != d || f["client_secret"] != "s" { return Err(axum::http::StatusCode::BAD_REQUEST) }
            Ok(Json(json!({ "access_token": u })))
        }))
        .route("/p", get(|h: axum::http::HeaderMap| async move { let u = h["authorization"].to_str().unwrap()[7..].to_owned(); Json(json!({ "sub": u, "id": u })) }))
        .route("/a", get(|_: Query<HashMap<String, String>>| async { "" }))).await
}
struct T { e: String, h: Client }
async fn montar(n: &str) -> T {
    let f = falso().await;
    let d = std::env::temp_dir().join(format!("qls-{n}-{}", std::process::id())); let _ = std::fs::remove_dir_all(&d); std::fs::create_dir_all(&d).unwrap();
    let l = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap(); let e = format!("http://{}", l.local_addr().unwrap());
    let s = |mut s: Servico| { s.autorizar = format!("{f}/a"); s.trocar = format!("{f}/t"); s.perfil = format!("{f}/p"); s };
    let a = App::novo(Cfg { publico: e.clone(), web: "../web".into(), fotos: d.join("fotos"), servicos: vec![s(Servico::google("i".into(), "s".into())), s(Servico::discord("i".into(), "s".into()))] }, { crate::fotos::lista(&d.join("fotos")).unwrap(); Db::abrir(&d.join("x.sqlite")) }.unwrap());
    tokio::spawn(async move { axum::serve(l, rotas(a)).await.unwrap() });
    T { e, h: Client::builder().redirect(reqwest::redirect::Policy::none()).build().unwrap() }
}
fn bolacha(r: &Response, n: &str) -> Option<String> { r.headers().get_all("set-cookie").iter().filter_map(|v| v.to_str().ok()).find_map(|v| v.split(';').next()?.strip_prefix(&format!("{n}=")).filter(|v| !v.is_empty()).map(str::to_owned)) }
impl T {
    async fn inicio(&self, p: &str, extra: &str) -> (String, HashMap<String, String>) {
        let r = self.h.get(format!("{}/auth/{p}/entrar{extra}", self.e)).send().await.unwrap(); assert_eq!(r.status(), 303);
        let u = url::Url::parse(r.headers()["location"].to_str().unwrap()).unwrap();
        (bolacha(&r, "ql_login").unwrap(), u.query_pairs().into_owned().collect())
    }
    async fn volta(&self, p: &str, b: &str, code: &str, st: &str) -> Response { self.h.get(format!("{}/auth/{p}/volta", self.e)).query(&[("code", code), ("state", st)]).header("cookie", format!("ql_login={b}")).send().await.unwrap() }
    async fn entra(&self, p: &str, u: &str) -> String { let (b, q) = self.inicio(p, "").await; let r = self.volta(p, &b, &format!("{u}~{}", q["code_challenge"]), &q["state"]).await; assert_eq!(r.headers()["location"], "/#plantel"); bolacha(&r, "ql").unwrap() }
    fn p(&self, m: Method, c: &str, s: &str) -> RequestBuilder { self.h.request(m, format!("{}{c}", self.e)).header("cookie", format!("ql={s}")).header("origin", &self.e) }
}
fn corpo(rev: i64, n: &str) -> Value { json!({ "rev": rev, "dados": { "ro": [{ "n": n }], "re": [] } }) }

#[tokio::test] async fn conta_e_plantel() {
    let t = montar("a").await; let s = t.entra("google", "ana").await;
    let r: Value = t.p(Method::GET, "/api/plantel", &s).send().await.unwrap().json().await.unwrap(); assert_eq!(r, json!({ "rev": 0, "dados": null }));
    let r: Value = t.p(Method::PUT, "/api/plantel", &s).json(&corpo(0, "Loki")).send().await.unwrap().json().await.unwrap(); assert_eq!(r["rev"], 1);
    // outro aparelho, mesma conta
    let s2 = t.entra("google", "ana").await; let r: Value = t.p(Method::GET, "/api/plantel", &s2).send().await.unwrap().json().await.unwrap(); assert_eq!(r["dados"]["ro"][0]["n"], "Loki");
    // versão antiga: não grava e devolve a atual
    let r = t.p(Method::PUT, "/api/plantel", &s2).json(&corpo(0, "Thor")).send().await.unwrap(); assert_eq!(r.status(), 409); assert_eq!(r.json::<Value>().await.unwrap()["rev"], 1);
    // três plantéis, e uma aplicação antiga que só conhece o primeiro não apaga os outros
    let mut c = corpo(1, "Loki"); c["dados"]["nomes"] = json!(["A", "", "C"]); c["dados"]["mais"] = json!([{ "ro": [{ "n": "Thor" }], "re": [] }, { "ro": [], "re": [] }]);
    assert_eq!(t.p(Method::PUT, "/api/plantel", &s).json(&c).send().await.unwrap().status(), 200); assert_eq!(t.p(Method::PUT, "/api/plantel", &s).json(&corpo(2, "Odin")).send().await.unwrap().status(), 200);
    let r: Value = t.p(Method::GET, "/api/plantel", &s).send().await.unwrap().json().await.unwrap(); assert_eq!(r["dados"]["ro"][0]["n"], "Odin"); assert_eq!(r["dados"]["mais"], c["dados"]["mais"]); assert_eq!(r["dados"]["nomes"], c["dados"]["nomes"]);
    for m in [json!([{ "ro": [] }]), json!(1), json!([{ "ro": [], "re": [] }, { "ro": [], "re": [] }, { "ro": [], "re": [] }])] { let mut c = corpo(3, "x"); c["dados"]["mais"] = m; assert_eq!(t.p(Method::PUT, "/api/plantel", &s).json(&c).send().await.unwrap().status(), 400); }
    // outra pessoa, e a mesma referência noutro serviço, não veem nada
    for (p, u) in [("google", "rui"), ("discord", "ana")] { let o = t.entra(p, u).await; let r: Value = t.p(Method::GET, "/api/plantel", &o).send().await.unwrap().json().await.unwrap(); assert_eq!(r["rev"], 0); }
    // sair só fecha esta sessão
    assert_eq!(t.p(Method::POST, "/api/sair", &s).send().await.unwrap().status(), 200); assert_eq!(t.p(Method::GET, "/api/plantel", &s).send().await.unwrap().status(), 401); assert_eq!(t.p(Method::GET, "/api/plantel", &s2).send().await.unwrap().status(), 200);
    // apagar a conta apaga tudo
    assert_eq!(t.p(Method::DELETE, "/api/conta", &s2).send().await.unwrap().status(), 200); assert_eq!(t.p(Method::GET, "/api/plantel", &s2).send().await.unwrap().status(), 401);
    let n = t.entra("google", "ana").await; let r: Value = t.p(Method::GET, "/api/plantel", &n).send().await.unwrap().json().await.unwrap(); assert_eq!(r["rev"], 0);
}
#[tokio::test] async fn recusas() {
    let t = montar("b").await; let (b, q) = t.inicio("google", "").await; let code = format!("ana~{}", q["code_challenge"]);
    assert_eq!(t.volta("google", &b, &code, "outro").await.status(), 400); assert_eq!(t.volta("google", "", &code, &q["state"]).await.status(), 400); assert_eq!(t.volta("discord", &b, &code, &q["state"]).await.status(), 400); assert_eq!(t.volta("google", &b, "ana~errado", &q["state"]).await.status(), 400);
    assert_eq!(t.h.get(format!("{}/auth/outro/entrar", t.e)).send().await.unwrap().status(), 404);
    let s = t.entra("google", "ana").await;
    for o in [None, Some("https://mau.exemplo")] { let mut r = t.h.put(format!("{}/api/plantel", t.e)).header("cookie", format!("ql={s}")).json(&corpo(0, "x")); if let Some(o) = o { r = r.header("origin", o) } assert_eq!(r.send().await.unwrap().status(), 403); }
    for c in [json!({ "rev": 0, "dados": {} }), json!({ "rev": 0, "dados": 1 }), json!({ "rev": -1, "dados": { "ro": [], "re": [] } })] { assert_eq!(t.p(Method::PUT, "/api/plantel", &s).json(&c).send().await.unwrap().status(), 400); }
    assert_eq!(t.p(Method::PUT, "/api/plantel", &s).json(&corpo(0, &"x".repeat(1_100_000))).send().await.unwrap().status(), 413);
    let r = t.h.get(&t.e).send().await.unwrap(); assert_eq!(r.status(), 200); assert!(r.headers()["content-security-policy"].to_str().unwrap().contains("script-src 'self';"));
    assert_eq!(r.headers()["cache-control"], "no-cache");
    let html = r.text().await.unwrap(); assert_eq!(html, t.h.get(format!("{}/index.html", t.e)).send().await.unwrap().text().await.unwrap());
    for f in ["app.css", "dados.js", "linguas.js", "app.js", "captura.js"] {
        let v = html.split(&format!("\"{f}?v=")).nth(1).unwrap().split('"').next().unwrap(); assert_eq!(v.len(), 12);
        let r = t.h.get(format!("{}/{f}?v={v}", t.e)).send().await.unwrap(); assert_eq!(r.status(), 200); assert_eq!(r.text().await.unwrap(), std::fs::read_to_string(format!("../web/{f}")).unwrap());
    }
    let r = t.h.get(format!("{}/fotos/lista.json", t.e)).send().await.unwrap(); assert_eq!((r.status().as_u16(), r.headers()["cache-control"].to_str().unwrap()), (200, "no-cache"));
    assert_eq!(t.h.get(format!("{}/fotos/nada.png?v=1", t.e)).send().await.unwrap().headers()["cache-control"], "no-store");
    for c in ["/fotos/nada.png", "/fotos/..%2f..%2fservidor/Cargo.toml", "/..%2fservidor/Cargo.toml"] { assert_eq!(t.h.get(format!("{}{c}", t.e)).send().await.unwrap().status(), 404, "{c}"); }
}
#[tokio::test] async fn computador() {
    let t = montar("c").await; let v = "verificador-do-computador"; let d = B64.encode(Sha256::digest(v));
    let codigo = |t: &T| { let x = format!("?porta=5000&desafio={d}"); let t = T { e: t.e.clone(), h: t.h.clone() }; async move { let (b, q) = t.inicio("discord", &x).await; let r = t.volta("discord", &b, &format!("ana~{}", q["code_challenge"]), &q["state"]).await; assert!(bolacha(&r, "ql").is_none()); r.headers()["location"].to_str().unwrap().strip_prefix("http://127.0.0.1:5000/?codigo=").unwrap().to_owned() } };
    let troca = |c: String, v: &str| t.h.post(format!("{}/api/trocar", t.e)).json(&json!({ "codigo": c, "verificador": v })).send();
    let c = codigo(&t).await; assert_eq!(troca(c.clone(), "errado").await.unwrap().status(), 401); assert_eq!(troca(c, v).await.unwrap().status(), 401);
    let c = codigo(&t).await; let r: Value = troca(c.clone(), v).await.unwrap().json().await.unwrap(); assert_eq!(troca(c, v).await.unwrap().status(), 401);
    let r = t.h.put(format!("{}/api/plantel", t.e)).bearer_auth(r["token"].as_str().unwrap()).json(&corpo(0, "Loki")).send().await.unwrap(); assert_eq!(r.status(), 200);
    assert_eq!(t.h.get(format!("{}/auth/google/entrar?porta=80&desafio={d}", t.e)).send().await.unwrap().status(), 400);
}

#[test] fn retratos() {
    use crate::fotos::*; use std::fs;
    let d = std::env::temp_dir().join(format!("ql-fotos-{}", std::process::id())); let _ = fs::remove_dir_all(&d); let (de, para) = (d.join("de"), d.join("para")); fs::create_dir_all(&de).unwrap();
    let js = std::path::Path::new("../web/dados.js"); let png: &[u8] = b"\x89PNG...."; let jpg: &[u8] = b"\xff\xd8\xff....";
    for (n, b) in [("Doctor_Doom_portrait.png", png), ("Storm (Pyramid X).PNG", png), ("loki.jpeg", jpg), ("The Cosmic Egg.png", png), ("Thor.png", b"<html>"), ("Fulano.png", png), ("LEIA-ME.md", b"x")] { fs::write(de.join(n), b).unwrap(); }
    fs::write(de.join("Hulk.png"), vec![0u8; 1024 * 1024 + 1]).unwrap();
    let (n, sem) = importar(js, &de, &para).unwrap(); assert_eq!(n, 4); assert_eq!(sem, ["Fulano.png (nome que não conheço)", "Hulk.png (tem mais de 1 MB)", "Thor.png (não é uma imagem)"]);
    let ler = || serde_json::from_slice::<HashMap<String, String>>(&fs::read(para.join("lista.json")).unwrap()).unwrap().into_iter().map(|(a, b)| { let (f, v) = b.split_once("?v=").unwrap(); assert!(v.parse::<u64>().unwrap() > 1_000_000_000); (a, f.to_owned()) }).collect::<HashMap<_, _>>();
    assert_eq!(ler(), HashMap::from([("doctor-doom", "doctor-doom.png"), ("storm-pyramid-x", "storm-pyramid-x.png"), ("loki", "loki.jpg"), ("the-cosmic-egg", "the-cosmic-egg.png")].map(|(a, b)| (a.into(), b.into()))));
    assert_eq!(importar(js, &de, &para).unwrap().0, 0);
    // trocar a imagem por outra, noutro formato
    std::thread::sleep(std::time::Duration::from_millis(20)); fs::remove_file(de.join("loki.jpeg")).unwrap(); fs::write(de.join("Loki.png"), png).unwrap();
    assert_eq!(importar(js, &de, &para).unwrap().0, 1); assert_eq!(ler()["loki"], "loki.png"); assert!(!para.join("loki.jpg").exists());
    assert_eq!(importar(js, &d.join("nada"), &para).unwrap().0, 0); fs::remove_dir_all(d).unwrap();
}
#[test] fn nomes_dos_ficheiros() { for n in crate::fotos::nomes(&std::fs::read_to_string("../web/dados.js").unwrap()).unwrap() { println!("SLUG\t{n}\t{}", crate::fotos::slug(&n)); } }

//! Retratos dos campeões: traz os que faltam da Marvel Contest of Champions Wiki para `DADOS/fotos`.
//! Imagens postas à mão na pasta (doctor-doom.png, storm-pyramid-x.webp) nunca são substituídas.
use serde_json::Value;
use std::{collections::{BTreeMap, HashMap}, fs, path::Path, time::Duration};

type R<T> = Result<T, String>;
pub struct Origem { pub wiki: String, pub anfitriao: String, pub pausa: Duration }
impl Origem {
    pub fn wiki() -> Self { Origem { wiki: "https://marvel-contestofchampions.fandom.com".into(), anfitriao: "static.wikia.nocookie.net".into(), pausa: Duration::from_millis(150) } }
}
const MAX: usize = 1024 * 1024;

/// Tem de dar o mesmo que `slug` em web/app.js.
pub fn slug(n: &str) -> String {
    let mut s = String::new();
    for c in n.to_lowercase().chars() {
        let c = match c { 'á' | 'à' | 'â' | 'ã' | 'ä' => 'a', 'é' | 'è' | 'ê' | 'ë' => 'e', 'í' | 'ì' | 'î' | 'ï' => 'i', 'ó' | 'ò' | 'ô' | 'õ' | 'ö' => 'o', 'ú' | 'ù' | 'û' | 'ü' => 'u', 'ç' => 'c', 'ñ' => 'n', '\'' | '’' => continue, c => c };
        if c.is_ascii_alphanumeric() { s.push(c) } else if !s.is_empty() && !s.ends_with('-') { s.push('-') }
    }
    s.trim_end_matches('-').to_owned()
}
/// Campeões e bosses, tal como estão em web/dados.js.
pub fn nomes(dados: &str) -> R<Vec<String>> {
    let erro = || "Não percebi o ficheiro dados.js.".to_string();
    let raw = dados.split_once("const RAW = `").and_then(|(_, r)| r.split_once('`')).ok_or_else(erro)?.0;
    let boss = dados.lines().find_map(|l| l.strip_prefix("const BOSS = ")).ok_or_else(erro)?;
    let boss: HashMap<String, String> = serde_json::from_str(boss.trim_end().trim_end_matches(';')).map_err(|_| erro())?;
    let mut v: Vec<String> = raw.lines().filter_map(|l| l.split('|').next()).map(|s| s.trim().to_owned()).chain(boss.into_keys()).filter(|s| !s.is_empty()).collect();
    v.sort(); v.dedup();
    Ok(v)
}
fn tipo(b: &[u8]) -> Option<&'static str> {
    if b.starts_with(b"\x89PNG") { Some("png") } else if b.starts_with(b"\xff\xd8\xff") { Some("jpg") } else if b.starts_with(b"RIFF") && b.get(8..12) == Some(b"WEBP") { Some("webp") } else { None }
}
fn na_pasta(d: &Path) -> R<BTreeMap<String, String>> {
    Ok(fs::read_dir(d).map_err(|e| e.to_string())?.flatten().filter_map(|f| {
        let f = f.file_name().into_string().ok()?; let (n, x) = f.split_once('.')?;
        (matches!(x, "png" | "jpg" | "webp") && slug(n) == n).then(|| (n.to_owned(), f.clone()))
    }).collect())
}
fn gravar(p: &Path, b: &[u8]) -> R<()> { let t = p.with_extension("tmp"); fs::write(&t, b).and_then(|_| fs::rename(&t, p)).map_err(|e| e.to_string()) }
/// A lista que a aplicação lê. Devolve quantas imagens há.
pub fn lista(d: &Path) -> R<usize> {
    fs::create_dir_all(d).map_err(|e| e.to_string())?;
    let l = na_pasta(d)?; gravar(&d.join("lista.json"), &serde_json::to_vec(&l).unwrap())?; Ok(l.len())
}
async fn pedir(h: &reqwest::Client, u: url::Url, max: usize) -> R<Vec<u8>> {
    for i in 1.. {
        let e = match h.get(u.clone()).send().await {
            Ok(mut r) if r.status().is_success() => {
                let mut b = Vec::new();
                loop { match r.chunk().await { Ok(Some(c)) => { b.extend_from_slice(&c); if b.len() > max { return Err("ficheiro grande demais".into()) } } Ok(None) => return Ok(b), Err(_) => break "ligação interrompida".to_string() } }
            }
            Ok(r) if r.status().is_server_error() || r.status() == 429 => format!("HTTP {}", r.status().as_u16()),
            Ok(r) => return Err(format!("HTTP {}", r.status().as_u16())),
            Err(_) => "sem ligação".into(),
        };
        if i == 3 { return Err(e) }
        tokio::time::sleep(Duration::from_secs(2 * i)).await;
    }
    unreachable!()
}
/// Devolve quantos retratos trouxe e os que não conseguiu, com o motivo.
pub async fn trazer(o: &Origem, dados_js: &Path, d: &Path) -> R<(usize, Vec<String>)> {
    lista(d)?;
    let ja = na_pasta(d)?;
    let falta: Vec<String> = nomes(&fs::read_to_string(dados_js).map_err(|e| e.to_string())?)?.into_iter().filter(|n| !ja.contains_key(&slug(n))).collect();
    let h = reqwest::Client::builder().timeout(Duration::from_secs(30)).redirect(reqwest::redirect::Policy::none())
        .user_agent("MCOCCompanionApp/0.4 (https://github.com/Alexandre0911/mcoc-companion)").build().map_err(|e| e.to_string())?;
    let (mut ok, mut sem) = (0, vec![]);
    for lote in falta.chunks(40) {
        let titulo = |n: &str| format!("File:{n} portrait.png");
        let u = url::Url::parse_with_params(&format!("{}/api.php", o.wiki), [("format", "json"), ("formatversion", "2"), ("action", "query"), ("redirects", "1"), ("prop", "imageinfo"), ("iiprop", "url"), ("iiurlwidth", "200"), ("titles", &lote.iter().map(|n| titulo(n)).collect::<Vec<_>>().join("|"))]).map_err(|e| e.to_string())?;
        let j: Value = serde_json::from_slice(&pedir(&h, u, 4 * MAX).await?).map_err(|_| "a wiki respondeu outra coisa".to_string())?;
        let q = &j["query"]; let it = |k: &str| q[k].as_array().cloned().unwrap_or_default();
        let vai: HashMap<String, String> = it("normalized").iter().chain(&it("redirects")).filter_map(|x| Some((x["from"].as_str()?.into(), x["to"].as_str()?.into()))).collect();
        let urls: HashMap<String, String> = it("pages").iter().filter_map(|p| { let i = &p["imageinfo"][0]; Some((p["title"].as_str()?.into(), i["thumburl"].as_str().or(i["url"].as_str())?.into())) }).collect();
        for n in lote {
            let mut t = titulo(n); for _ in 0..3 { if let Some(x) = vai.get(&t) { t = x.clone() } }
            let r = async {
                let u = url::Url::parse(urls.get(&t).ok_or("não existe na wiki")?).map_err(|_| "endereço inválido")?;
                if u.host_str() != Some(&o.anfitriao) || !(u.scheme() == "https" || o.wiki.starts_with("http://127.0.0.1")) { return Err("endereço inesperado".to_string()) }
                let b = pedir(&h, u, MAX).await?; let x = tipo(&b).ok_or("não é uma imagem")?;
                gravar(&d.join(format!("{}.{x}", slug(n))), &b)
            }.await;
            match r { Ok(()) => ok += 1, Err(e) => sem.push(format!("{n} ({e})")) }
            tokio::time::sleep(o.pausa).await;
        }
        lista(d)?;
    }
    Ok((ok, sem))
}
/// Em segundo plano: ao arrancar e uma vez por dia.
pub async fn manter(dados_js: std::path::PathBuf, d: std::path::PathBuf) {
    let o = Origem::wiki(); let mut antes = vec![];
    loop {
        let espera = match trazer(&o, &dados_js, &d).await {
            Ok((n, sem)) => { if n > 0 { println!("Retratos: {n} novos.") } if !sem.is_empty() && sem != antes { println!("Sem retrato, ficam com o emblema: {}", sem.join(", ")) } antes = sem; 24 }
            Err(e) => { eprintln!("Retratos: {e}. Tento de novo daqui a uma hora."); 1 }
        };
        tokio::time::sleep(Duration::from_secs(espera * 3600)).await;
    }
}

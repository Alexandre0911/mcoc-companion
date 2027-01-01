//! Atualizações: vêm das releases do GitHub. A interface só pode pedir "procura" e "instala", nunca escolhe o endereço.
use serde::Serialize;
use sha2::{Digest, Sha256};
use std::{io::Read, time::Duration};
use tauri::{AppHandle, Manager};

type R<T> = Result<T, String>;
const LISTA: &str = "https://api.github.com/repos/Alexandre0911/mcoc-companion/releases?per_page=30";
const ORIGEM: &str = "https://github.com/Alexandre0911/mcoc-companion/releases/download/";
const FICHEIRO: &str = "MCOC-Companion-App-Setup.exe";
const MAX: u64 = 80 * 1024 * 1024;
const ATUAL: &str = env!("CARGO_PKG_VERSION");

#[derive(Serialize)]
pub struct Estado { atual: &'static str, nova: Option<String> }
#[derive(Debug, PartialEq)]
struct Nova { versao: String, url: String, sha256: String }

fn numeros(v: &str) -> Option<[u32; 3]> {
    let p: Vec<u32> = v.strip_prefix('v').unwrap_or(v).split('.').map(|x| x.parse().ok()).collect::<Option<_>>()?;
    p.try_into().ok()
}
/// `None` se não houver nada mais recente. Erro se a release estiver incompleta ou apontar para outro lado.
/// Conta a versão mais alta, seja pre-release ou não: enquanto a app estiver em testes, só há pre-releases.
fn escolher(json: &str, atual: &str) -> R<Option<Nova>> {
    let mau = || "A resposta do GitHub não faz sentido.".to_string();
    let j: serde_json::Value = serde_json::from_str(json).map_err(|_| mau())?;
    let Some((v, j)) = j.as_array().ok_or_else(mau)?.iter().filter(|r| r["draft"] != true).filter_map(|r| Some((numeros(r["tag_name"].as_str()?)?, r))).max_by_key(|(v, _)| *v) else { return Ok(None) };
    if v <= numeros(atual).ok_or_else(mau)? { return Ok(None); }
    let falta = || "A versão nova ainda não está pronta. Tenta mais tarde.".to_string();
    let a = j["assets"].as_array().and_then(|l| l.iter().find(|a| a["name"] == FICHEIRO)).ok_or_else(falta)?;
    let sha256 = a["digest"].as_str().and_then(|d| d.strip_prefix("sha256:")).filter(|d| d.len() == 64).ok_or_else(falta)?.to_lowercase();
    let url = a["browser_download_url"].as_str().filter(|u| u.starts_with(ORIGEM)).ok_or_else(mau)?.to_owned();
    Ok(Some(Nova { versao: format!("{}.{}.{}", v[0], v[1], v[2]), url, sha256 }))
}
fn ler(url: &str, max: u64, espera: u64, so_https: bool) -> R<(u16, Vec<u8>)> {
    let sem = |_| "Não consegui chegar ao GitHub. Vê a ligação à internet.".to_string();
    let ag: ureq::Agent = ureq::Agent::config_builder().timeout_global(Some(Duration::from_secs(espera))).http_status_as_error(false).https_only(so_https).build().into();
    let mut r = ag.get(url).header("user-agent", concat!("MCOCCompanionApp/", env!("CARGO_PKG_VERSION"))).call().map_err(sem)?;
    let mut b = Vec::new();
    r.body_mut().as_reader().take(max + 1).read_to_end(&mut b).map_err(|_| "A transferência foi interrompida.".to_string())?;
    if b.len() as u64 > max { return Err("O ficheiro é maior do que devia.".into()); }
    Ok((r.status().as_u16(), b))
}
fn descarregar(n: &Nova, so_https: bool) -> R<Vec<u8>> {
    let (e, b) = ler(&n.url, MAX, 600, so_https)?;
    if e != 200 { return Err("A transferência falhou. Tenta mais tarde.".into()); }
    let h: String = Sha256::digest(&b).iter().map(|x| format!("{x:02x}")).collect();
    if h != n.sha256 { return Err("O ficheiro chegou diferente do original e não foi instalado.".into()); }
    Ok(b)
}
fn ver() -> R<Option<Nova>> {
    match ler(LISTA, 2 * 1024 * 1024, 20, true)? {
        (200, b) => escolher(&String::from_utf8_lossy(&b), ATUAL),
        _ => Err("O GitHub não respondeu. Tenta mais tarde.".into()),
    }
}

#[tauri::command(async)]
pub fn procurar() -> R<Estado> { Ok(Estado { atual: ATUAL, nova: ver()?.map(|n| n.versao) }) }

/// Transfere, confere e abre o instalador em silêncio. Ele espera que a aplicação feche, substitui-a e volta a abri-la.
#[tauri::command(async)]
pub fn atualizar(app: AppHandle) -> R<()> {
    if !cfg!(windows) { return Err("As atualizações automáticas só funcionam no Windows.".into()); }
    let n = ver()?.ok_or("Já tens a versão mais recente.")?;
    let b = descarregar(&n, true)?;
    let p = app.path().app_local_data_dir().map_err(|e| e.to_string())?.join("atualizacao");
    std::fs::create_dir_all(&p).map_err(|e| e.to_string())?;
    let f = p.join(FICHEIRO);
    std::fs::write(&f, b).map_err(|e| e.to_string())?;
    std::process::Command::new(&f).args(["/S", "/ABRIR"]).spawn().map_err(|e| format!("Não consegui abrir o instalador: {e}"))?;
    app.exit(0);
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::{io::Write, net::TcpListener};
    fn rel(tag: &str, url: &str, dig: &str) -> String { serde_json::json!([{ "tag_name": tag, "prerelease": true, "draft": false, "assets": [{ "name": "outro.zip" }, { "name": FICHEIRO, "browser_download_url": url, "digest": dig }] }]).to_string() }
    #[test] fn escolha() {
        let u = format!("{ORIGEM}v0.10.0/{FICHEIRO}"); let d = format!("sha256:{}", "a".repeat(64));
        assert_eq!(escolher(&rel("v0.10.0", &u, &d), "0.9.3").unwrap().unwrap().versao, "0.10.0");
        for t in ["v0.9.3", "v0.9.2", "0.1.0"] { assert_eq!(escolher(&rel(t, &u, &d), "0.9.3").unwrap(), None, "{t}"); }
        assert!(escolher(&rel("v1.0.0", "https://mau.exemplo/x.exe", &d), "0.9.3").is_err());
        assert!(escolher(&rel("v1.0.0", &u, ""), "0.9.3").is_err());
        assert!(escolher(r#"[{"tag_name":"v1.0.0","assets":[]}]"#, "0.9.3").is_err());
        for m in ["", "{}", "1"] { assert!(escolher(m, "0.9.3").is_err(), "{m}"); }
        for m in ["[]", r#"[{"tag_name":"teste"}]"#, r#"[{"tag_name":"v2.0.0","draft":true}]"#, "[1]"] { assert_eq!(escolher(m, "0.9.3").unwrap(), None, "{m}"); }
        // a mais alta, e não a primeira da lista
        let duas = format!("[{},{}]", r#"{"tag_name":"v0.9.4","assets":[]}"#, rel("v0.10.0", &u, &d).trim_matches(['[', ']']));
        assert_eq!(escolher(&duas, "0.9.3").unwrap().unwrap().versao, "0.10.0");
    }
    #[test] fn confere_o_ficheiro() {
        let l = TcpListener::bind("127.0.0.1:0").unwrap(); let e = format!("http://{}", l.local_addr().unwrap());
        std::thread::spawn(move || for c in l.incoming() {
            let mut c = c.unwrap(); let mut b = [0u8; 2048]; let n = c.read(&mut b).unwrap(); let p = String::from_utf8_lossy(&b[..n]).into_owned();
            let _ = if p.starts_with("GET /salta") { write!(c, "HTTP/1.1 302 Found\r\nLocation: /ok\r\nContent-Length: 0\r\nConnection: close\r\n\r\n") }
                else if p.starts_with("GET /ok") { write!(c, "HTTP/1.1 200 OK\r\nContent-Length: 3\r\nConnection: close\r\n\r\nabc") }
                else if p.starts_with("GET /meio") { write!(c, "HTTP/1.1 200 OK\r\nContent-Length: 9\r\nConnection: close\r\n\r\nabc") }
                else { write!(c, "HTTP/1.1 500 X\r\nContent-Length: 0\r\nConnection: close\r\n\r\n") };
        });
        let n = |p: &str, s: &str| Nova { versao: "1.0.0".into(), url: format!("{e}/{p}"), sha256: s.into() };
        let abc = "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad";
        assert_eq!(descarregar(&n("salta", abc), false).unwrap(), b"abc");
        assert!(descarregar(&n("ok", &"0".repeat(64)), false).unwrap_err().contains("diferente"));
        for p in ["meio", "erro"] { assert!(descarregar(&n(p, abc), false).is_err(), "{p}"); }
        assert!(descarregar(&n("ok", abc), true).is_err(), "sem https não passa");
    }
}

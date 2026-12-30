//! Ligação ao servidor. A interface nunca vê o token: pede as coisas aqui e o Rust trata do resto.
use base64::{engine::general_purpose::URL_SAFE_NO_PAD as B64, Engine};
use serde::Serialize;
use sha2::{Digest, Sha256};
use std::{fs, io::{Read, Write}, net::TcpListener, path::PathBuf, sync::atomic::{AtomicU64, Ordering}, time::{Duration, Instant}};
use tauri::{AppHandle, Manager};

type R<T> = Result<T, String>;
static VEZ: AtomicU64 = AtomicU64::new(0);

#[derive(Serialize)]
pub struct Resposta { estado: u16, corpo: String }

fn pasta(a: &AppHandle) -> R<PathBuf> { a.path().app_data_dir().map_err(|e| e.to_string()) }

/// Só o protocolo e o domínio. Sem https, só para testes no próprio computador.
pub fn limpar_endereco(s: &str) -> R<String> {
    let s = s.trim().trim_end_matches('/');
    if s.is_empty() { return Ok(String::new()); }
    let u: tauri::Url = s.parse().map_err(|_| "Escreve o endereço completo, a começar por https://".to_string())?;
    let local = matches!(u.host_str(), Some("localhost" | "127.0.0.1"));
    if !(u.scheme() == "https" || u.scheme() == "http" && local) { return Err("O endereço tem de começar por https://".into()); }
    let o = u.origin().ascii_serialization();
    if o != s.to_lowercase() { return Err("Escreve só o domínio, sem pasta nem nome de utilizador.".into()); }
    Ok(o)
}
pub fn ler_endereco(a: &AppHandle) -> String {
    pasta(a).ok().and_then(|p| fs::read_to_string(p.join("servidor.txt")).ok()).and_then(|s| limpar_endereco(&s).ok()).unwrap_or_default()
}

/// No Windows fica no Gestor de Credenciais, preso ao endereço do servidor que o criou.
#[cfg(windows)]
mod token {
    use super::*;
    fn e(_: &AppHandle, srv: &str) -> R<keyring::Entry> { keyring::Entry::new("Quem levo", srv).map_err(|e| e.to_string()) }
    pub fn ler(a: &AppHandle, srv: &str) -> Option<String> { e(a, srv).ok()?.get_password().ok() }
    pub fn guardar(a: &AppHandle, srv: &str, t: &str) -> R<()> { e(a, srv)?.set_password(t).map_err(|e| e.to_string()) }
    pub fn apagar(a: &AppHandle, srv: &str) { if let Ok(e) = e(a, srv) { let _ = e.delete_credential(); } }
}
#[cfg(not(windows))]
mod token {
    use super::*;
    fn f(a: &AppHandle, srv: &str) -> R<PathBuf> { Ok(pasta(a)?.join(format!("token-{}", &B64.encode(Sha256::digest(srv))[..12]))) }
    pub fn ler(a: &AppHandle, srv: &str) -> Option<String> { fs::read_to_string(f(a, srv).ok()?).ok() }
    pub fn guardar(a: &AppHandle, srv: &str, t: &str) -> R<()> {
        let p = f(a, srv)?; fs::create_dir_all(pasta(a)?).map_err(|e| e.to_string())?;
        let mut o = fs::OpenOptions::new(); o.write(true).create(true).truncate(true);
        #[cfg(unix)] { use std::os::unix::fs::OpenOptionsExt; o.mode(0o600); }
        o.open(p).and_then(|mut x| x.write_all(t.as_bytes())).map_err(|e| e.to_string())
    }
    pub fn apagar(a: &AppHandle, srv: &str) { if let Ok(p) = f(a, srv) { let _ = fs::remove_file(p); } }
}

pub fn http(metodo: &str, url: &str, token: Option<&str>, corpo: Option<&str>) -> R<Resposta> {
    let ag: ureq::Agent = ureq::Agent::config_builder().timeout_global(Some(Duration::from_secs(15))).http_status_as_error(false).max_redirects(0).build().into();
    let mut b = ureq::http::Request::builder().method(metodo).uri(url).header("content-type", "application/json");
    if let Some(t) = token { b = b.header("authorization", format!("Bearer {t}")); }
    let req = b.body(corpo.unwrap_or_default().to_owned()).map_err(|e| e.to_string())?;
    let mut r = ag.run(req).map_err(|_| "O servidor não respondeu.".to_string())?;
    let estado = r.status().as_u16();
    let corpo = r.body_mut().with_config().limit(8 * 1024 * 1024).read_to_string().map_err(|_| "O servidor não respondeu.".to_string())?;
    Ok(Resposta { estado, corpo })
}

#[tauri::command(async)]
pub fn servidor(app: AppHandle, endereco: String) -> R<String> {
    let s = limpar_endereco(&endereco)?; let p = pasta(&app)?;
    fs::create_dir_all(&p).and_then(|_| fs::write(p.join("servidor.txt"), &s)).map_err(|e| e.to_string())?;
    Ok(s)
}

#[tauri::command(async)]
pub fn pedir(app: AppHandle, metodo: String, caminho: String, corpo: Option<String>) -> R<Resposta> {
    if !matches!((metodo.as_str(), caminho.as_str()), ("GET", "/api/eu" | "/api/plantel" | "/fotos/lista.json") | ("PUT", "/api/plantel") | ("POST", "/api/sair") | ("DELETE", "/api/conta")) { return Err("Pedido desconhecido.".into()); }
    let s = ler_endereco(&app); if s.is_empty() { return Err("Falta o endereço do servidor.".into()); }
    let t = token::ler(&app, &s).filter(|_| caminho.starts_with("/api/"));
    let r = http(&metodo, &format!("{s}{caminho}"), t.as_deref(), corpo.as_deref())?;
    if r.estado == 200 && matches!(caminho.as_str(), "/api/sair" | "/api/conta") { token::apagar(&app, &s); }
    Ok(r)
}

/// Abre o login no browser e espera pela resposta numa porta só deste computador.
#[tauri::command(async)]
pub fn entrar(app: AppHandle, servico: String) -> R<()> {
    if !matches!(servico.as_str(), "google" | "discord") { return Err("Login desconhecido.".into()); }
    let s = ler_endereco(&app); if s.is_empty() { return Err("Falta o endereço do servidor.".into()); }
    let minha = VEZ.fetch_add(1, Ordering::SeqCst) + 1; // um novo pedido cancela o anterior
    let mut b = [0u8; 32]; getrandom::fill(&mut b).map_err(|e| e.to_string())?;
    let ver = B64.encode(b);
    let l = TcpListener::bind("127.0.0.1:0").map_err(|e| e.to_string())?; l.set_nonblocking(true).map_err(|e| e.to_string())?;
    let porta = l.local_addr().map_err(|e| e.to_string())?.port();
    tauri_plugin_opener::open_url(format!("{s}/auth/{servico}/entrar?porta={porta}&desafio={}", B64.encode(Sha256::digest(&ver))), None::<&str>).map_err(|e| e.to_string())?;
    let codigo = esperar(&l, Duration::from_secs(300), || VEZ.load(Ordering::SeqCst) == minha)?;
    let r = http("POST", &format!("{s}/api/trocar"), None, Some(&serde_json::json!({ "codigo": codigo, "verificador": ver }).to_string()))?;
    let t = serde_json::from_str::<serde_json::Value>(&r.corpo).ok().and_then(|v| v["token"].as_str().map(str::to_owned)).filter(|_| r.estado == 200).ok_or("O login expirou. Tenta outra vez.")?;
    token::guardar(&app, &s, &t)?;
    if let Some(w) = app.get_webview_window("main") { let _ = w.unminimize(); let _ = w.set_focus(); }
    Ok(())
}
fn esperar(l: &TcpListener, max: Duration, vale: impl Fn() -> bool) -> R<String> {
    let fim = Instant::now() + max;
    while Instant::now() < fim && vale() {
        let Ok((mut c, _)) = l.accept() else { std::thread::sleep(Duration::from_millis(150)); continue };
        let _ = c.set_nonblocking(false); let _ = c.set_read_timeout(Some(Duration::from_secs(2)));
        let mut b = [0u8; 2048]; let n = c.read(&mut b).unwrap_or(0);
        let cod = String::from_utf8_lossy(&b[..n]).strip_prefix("GET /?codigo=").and_then(|x| x.split_whitespace().next().map(str::to_owned)).filter(|x| x.len() == 43 && x.bytes().all(|b| b.is_ascii_alphanumeric() || b == b'-' || b == b'_'));
        let (st, m) = if cod.is_some() { ("200 OK", "Já entraste. Podes fechar esta página e voltar à aplicação.") } else { ("404 Not Found", "Página desconhecida.") };
        let h = format!("<!DOCTYPE html><html lang=pt><meta charset=utf-8><title>Quem levo</title><body style='background:#2b0b1a;color:#fff4ef;font:20px system-ui;padding:40px'>{m}");
        let _ = write!(c, "HTTP/1.1 {st}\r\nContent-Type: text/html; charset=utf-8\r\nContent-Length: {}\r\nReferrer-Policy: no-referrer\r\nConnection: close\r\n\r\n{h}", h.len());
        if let Some(c) = cod { return Ok(c); }
    }
    Err("O login foi cancelado ou demorou demasiado.".into())
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test] fn enderecos() {
        assert_eq!(limpar_endereco(" https://mcoc.exemplo.pt/ ").unwrap(), "https://mcoc.exemplo.pt"); assert_eq!(limpar_endereco("").unwrap(), ""); assert_eq!(limpar_endereco("http://localhost:8080").unwrap(), "http://localhost:8080");
        for m in ["http://mcoc.exemplo.pt", "mcoc.exemplo.pt", "https://a.pt/x", "https://u:p@a.pt", "file:///x"] { assert!(limpar_endereco(m).is_err(), "{m}"); }
    }
    #[test] fn volta_do_browser() {
        let l = TcpListener::bind("127.0.0.1:0").unwrap(); l.set_nonblocking(true).unwrap(); let e = format!("http://{}", l.local_addr().unwrap()); let k = "a".repeat(43); let u = format!("{e}/?codigo={k}");
        let h = std::thread::spawn(move || { assert_eq!(http("GET", &format!("{e}/favicon.ico"), None, None).unwrap().estado, 404); http("GET", &u, None, None).unwrap().estado });
        assert_eq!(esperar(&l, Duration::from_secs(5), || true).unwrap(), k); assert_eq!(h.join().unwrap(), 200);
        assert!(esperar(&l, Duration::from_secs(5), || false).is_err());
    }
}

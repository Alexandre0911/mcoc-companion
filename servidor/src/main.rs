#![forbid(unsafe_code)]
mod app;
mod db;
mod fotos;
#[cfg(test)] mod testes;
use app::{App, Cfg, Servico};
use std::{env, path::PathBuf, process::exit};

fn var(n: &str) -> Option<String> { env::var(n).ok().map(|v| v.trim().to_owned()).filter(|v| !v.is_empty()) }
fn falha(m: impl std::fmt::Display) -> ! { eprintln!("{m}"); exit(1) }

#[tokio::main]
async fn main() {
    let porta = var("PORTA").unwrap_or("8080".into());
    let base = PathBuf::from(var("DADOS").unwrap_or("dados".into()));
    let web = PathBuf::from(var("WEB").unwrap_or("../web".into())); let pasta_fotos = base.join("fotos");
    let ficheiro = base.join("quemlevo.sqlite");
    let args: Vec<String> = env::args().skip(1).collect();
    match args.iter().map(String::as_str).collect::<Vec<_>>().as_slice() {
        [] => {}
        ["saude"] => { let ok = reqwest::get(format!("http://127.0.0.1:{porta}/saude")).await.is_ok_and(|r| r.status().is_success()); exit(if ok { 0 } else { 1 }) }
        ["copia", para] => { let c = rusqlite::Connection::open(&ficheiro).unwrap_or_else(|e| falha(e)); c.execute("VACUUM INTO ?1", [para]).unwrap_or_else(|e| falha(e)); println!("Cópia guardada em {para}"); return }
        ["fotos"] => { let (n, sem) = fotos::trazer(&fotos::Origem::wiki(), &web.join("dados.js"), &pasta_fotos).await.unwrap_or_else(|e| falha(e)); println!("{n} retratos novos."); if !sem.is_empty() { println!("Sem retrato, ficam com o emblema: {}", sem.join(", ")) } return }
        _ => falha("Uso: quem-levo-servidor [saude | copia <ficheiro> | fotos]"),
    }
    let publico = var("ENDERECO").unwrap_or_else(|| falha("Falta ENDERECO, por exemplo https://mcoc.exemplo.pt"));
    let publico = publico.trim_end_matches('/').to_owned();
    let u = url::Url::parse(&publico).unwrap_or_else(|_| falha("ENDERECO não é um endereço válido."));
    if u.origin().ascii_serialization() != publico { falha("ENDERECO só pode ter o protocolo e o domínio, sem pasta.") }
    if u.scheme() != "https" && !matches!(u.host_str(), Some("localhost" | "127.0.0.1")) { falha("ENDERECO tem de começar por https://, exceto em localhost.") }
    let mut servicos = vec![];
    if let (Some(i), Some(s)) = (var("GOOGLE_ID"), var("GOOGLE_SEGREDO")) { servicos.push(Servico::google(i, s)) }
    if let (Some(i), Some(s)) = (var("DISCORD_ID"), var("DISCORD_SEGREDO")) { servicos.push(Servico::discord(i, s)) }
    if servicos.is_empty() { eprintln!("Aviso: nenhum login configurado. A aplicação abre, mas sem contas.") }
    std::fs::create_dir_all(&base).unwrap_or_else(|e| falha(e));
    let db = db::Db::abrir(&ficheiro).unwrap_or_else(|e| falha(format!("Não consegui abrir {}: {e}", ficheiro.display())));
    let app = App::novo(Cfg { publico: publico.clone(), web: web.clone(), fotos: pasta_fotos.clone(), servicos }, db);
    let l = tokio::net::TcpListener::bind(format!("{}:{porta}", var("ESCUTAR").unwrap_or("127.0.0.1".into()))).await.unwrap_or_else(|e| falha(e));
    println!("MCOC Companion App em {publico}, a escutar em {}", l.local_addr().unwrap());
    if var("FOTOS").as_deref() != Some("nao") { tokio::spawn(fotos::manter(web.join("dados.js"), pasta_fotos)); }
    axum::serve(l, app::rotas(app)).with_graceful_shutdown(fim()).await.unwrap_or_else(|e| falha(e));
}
async fn fim() {
    #[cfg(unix)]
    { let mut t = tokio::signal::unix::signal(tokio::signal::unix::SignalKind::terminate()).expect("sinal"); tokio::select! { _ = t.recv() => {}, _ = tokio::signal::ctrl_c() => {} } }
    #[cfg(not(unix))]
    { let _ = tokio::signal::ctrl_c().await; }
}

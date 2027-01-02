//! Retratos dos campeões: copia os que estão em `RETRATOS` para `DADOS/fotos`, com o nome que a aplicação espera.
use std::{collections::{BTreeMap, BTreeSet, HashMap}, fs, path::{Path, PathBuf}, time::Duration};

type R<T> = Result<T, String>;
const MAX: u64 = 1024 * 1024;

/// Tem de dar o mesmo que `slug` em web/app.js.
pub fn slug(n: &str) -> String {
    let mut s = String::new();
    for c in n.to_lowercase().chars() {
        let c = match c { 'á' | 'à' | 'â' | 'ã' | 'ä' => 'a', 'é' | 'è' | 'ê' | 'ë' => 'e', 'í' | 'ì' | 'î' | 'ï' => 'i', 'ó' | 'ò' | 'ô' | 'õ' | 'ö' => 'o', 'ú' | 'ù' | 'û' | 'ü' => 'u', 'ç' => 'c', 'ñ' => 'n', '\'' | '’' => continue, c => c };
        if c.is_ascii_alphanumeric() { s.push(c) } else if !s.is_empty() && !s.ends_with('-') { s.push('-') }
    }
    s.trim_end_matches('-').to_owned()
}
/// Campeões, bosses e estátuas de relíquias, tal como estão em web/dados.js.
pub fn nomes(dados: &str) -> R<Vec<String>> {
    let erro = || "Não percebi o ficheiro dados.js.".to_string();
    let raw = dados.split_once("const RAW = `").and_then(|(_, r)| r.split_once('`')).ok_or_else(erro)?.0;
    let boss = dados.lines().find_map(|l| l.strip_prefix("const BOSS = ")).ok_or_else(erro)?;
    let boss: HashMap<String, String> = serde_json::from_str(boss.trim_end().trim_end_matches(';')).map_err(|_| erro())?;
    let battle = dados.split_once("const BATTLE = `").and_then(|(_, r)| r.split_once('`')).ok_or_else(erro)?.0;
    let mut v: Vec<String> = raw.lines().chain(battle.split(';')).filter_map(|l| l.split('|').next()).map(|s| s.trim().to_owned()).chain(boss.into_keys()).filter(|s| !s.is_empty()).collect();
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
    // ?v= muda quando a imagem muda, para ninguém ficar com a antiga guardada
    let l: BTreeMap<String, String> = na_pasta(d)?.into_iter().map(|(n, f)| {
        let v = fs::metadata(d.join(&f)).and_then(|m| m.modified()).ok().and_then(|t| t.duration_since(std::time::UNIX_EPOCH).ok()).map_or(0, |t| t.as_secs());
        (n, format!("{f}?v={v}"))
    }).collect();
    gravar(&d.join("lista.json"), &serde_json::to_vec(&l).unwrap())?; Ok(l.len())
}
/// Copia as imagens novas ou alteradas. Devolve quantas copiou e as que não serviram, com o motivo.
pub fn importar(dados_js: &Path, de: &Path, para: &Path) -> R<(usize, Vec<String>)> {
    lista(para)?;
    let Ok(pasta) = fs::read_dir(de) else { return Ok((0, vec![])) };
    let campeoes: BTreeSet<String> = nomes(&fs::read_to_string(dados_js).map_err(|e| e.to_string())?)?.iter().map(|n| slug(n)).collect();
    let (mut n, mut sem) = (0, vec![]);
    for f in pasta.flatten() {
        let nome = f.file_name().to_string_lossy().into_owned();
        let Some((antes, ext)) = nome.rsplit_once('.') else { continue };
        if !matches!(ext.to_ascii_lowercase().as_str(), "png" | "jpg" | "jpeg" | "webp") { continue }
        let s = slug(antes); let s = s.strip_suffix("-portrait").unwrap_or(&s);
        let r = (|| {
            if !campeoes.contains(s) { return Err("nome que não conheço".to_string()) }
            let m = fs::metadata(f.path()).map_err(|e| e.to_string())?;
            if m.len() > MAX { return Err("tem mais de 1 MB".into()) }
            let destinos = ["png", "jpg", "webp"].map(|x| para.join(format!("{s}.{x}")));
            let quando = |p: &PathBuf| fs::metadata(p).and_then(|m| m.modified()).ok();
            if destinos.iter().filter_map(quando).max() >= Some(m.modified().map_err(|e| e.to_string())?) { return Ok(false) }
            let b = fs::read(f.path()).map_err(|e| e.to_string())?; let x = tipo(&b).ok_or("não é uma imagem")?;
            for d in &destinos { let _ = fs::remove_file(d); }
            gravar(&para.join(format!("{s}.{x}")), &b)?; Ok(true)
        })();
        match r { Ok(novo) => n += novo as usize, Err(e) => sem.push(format!("{nome} ({e})")) }
    }
    sem.sort();
    if n > 0 { lista(para)?; }
    Ok((n, sem))
}
/// Em segundo plano: vê a pasta de minuto a minuto.
pub async fn manter(dados_js: PathBuf, de: PathBuf, para: PathBuf) {
    let mut antes = vec![];
    loop {
        let (a, b, c) = (dados_js.clone(), de.clone(), para.clone());
        match tokio::task::spawn_blocking(move || importar(&a, &b, &c)).await {
            Ok(Ok((n, sem))) => { if n > 0 { println!("Retratos: {n} novos.") } if !sem.is_empty() && sem != antes { println!("Imagens que não usei: {}", sem.join(", ")) } antes = sem }
            Ok(Err(e)) => eprintln!("Retratos: {e}"),
            Err(e) => eprintln!("Retratos: {e}"),
        }
        tokio::time::sleep(Duration::from_secs(60)).await;
    }
}

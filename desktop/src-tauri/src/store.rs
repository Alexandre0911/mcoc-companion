//! Gravação do plantel em ficheiro. Nada fica em memória entre chamadas.
use std::{fs, io::{self, Write}, path::{Path, PathBuf}};

/// Limite largo: um plantel completo ocupa menos de 200 KB.
pub const MAX: u64 = 8 * 1024 * 1024;

fn bak(p: &Path) -> PathBuf { p.with_extension("bak") }

fn read(p: &Path) -> Option<String> {
    if fs::metadata(p).ok()?.len() > MAX { return None; }
    let s = fs::read_to_string(p).ok()?;
    let v: serde_json::Value = serde_json::from_str(&s).ok()?;
    v.get("ro")?.is_array().then_some(s)
}

/// Lê o plantel. Se o ficheiro estiver estragado, usa a cópia anterior.
pub fn load(p: &Path) -> Option<String> { read(p).or_else(|| read(&bak(p))) }

/// Grava primeiro num ficheiro temporário e só depois troca, para uma falha de luz não estragar o plantel.
pub fn save(p: &Path, json: &str) -> io::Result<()> {
    let bad = |m: &str| io::Error::new(io::ErrorKind::InvalidData, m.to_owned());
    if json.len() as u64 > MAX { return Err(bad("demasiado grande")); }
    let v: serde_json::Value = serde_json::from_str(json).map_err(|_| bad("JSON inválido"))?;
    if !v.get("ro").is_some_and(|r| r.is_array()) { return Err(bad("sem plantel")); }
    if let Some(d) = p.parent() { fs::create_dir_all(d)?; }
    let tmp = p.with_extension("tmp");
    { let mut f = fs::File::create(&tmp)?; f.write_all(json.as_bytes())?; f.sync_all()?; }
    if read(p).is_some() { fs::rename(p, bak(p))?; }
    fs::rename(&tmp, p)
}

#[cfg(test)]
mod tests {
    use super::*;
    fn dir(n: &str) -> PathBuf { let d = std::env::temp_dir().join(format!("ql-{n}-{}", std::process::id())); let _ = fs::remove_dir_all(&d); d.join("plantel.json") }
    #[test] fn ida_e_volta() { let p = dir("a"); assert!(load(&p).is_none()); save(&p, r#"{"ro":[1]}"#).unwrap(); save(&p, r#"{"ro":[2]}"#).unwrap(); assert_eq!(load(&p).unwrap(), r#"{"ro":[2]}"#); }
    #[test] fn recupera_da_copia() { let p = dir("b"); save(&p, r#"{"ro":[1]}"#).unwrap(); save(&p, r#"{"ro":[2]}"#).unwrap(); fs::write(&p, "{estragado").unwrap(); assert_eq!(load(&p).unwrap(), r#"{"ro":[1]}"#); save(&p, r#"{"ro":[3]}"#).unwrap(); fs::write(&p, "x").unwrap(); assert_eq!(load(&p).unwrap(), r#"{"ro":[1]}"#); }
    #[test] fn recusa_lixo() { let p = dir("c"); assert!(save(&p, "x").is_err()); assert!(save(&p, r#"{"a":1}"#).is_err()); assert!(!p.exists()); }
    /// Memória: 20 000 gravações e leituras não podem fazer crescer o processo.
    #[cfg(target_os = "linux")]
    #[test] fn sem_fugas() {
        let rss = || fs::read_to_string("/proc/self/statm").unwrap().split(' ').nth(1).unwrap().parse::<u64>().unwrap() * 4;
        let p = dir("d"); let e = r#"{"n":"Baron Zemo","s":7,"r":2,"a":0,"w":1,"g":20}"#; let j = format!(r#"{{"ro":[{}]}}"#, vec![e; 900].join(","));
        let run = |n| for _ in 0..n { save(&p, &j).unwrap(); assert!(load(&p).is_some()); };
        run(500); let a = rss(); run(20_000); let b = rss();
        println!("memória: {a} KB antes, {b} KB depois"); assert!(b < a + 2048, "{a} -> {b}");
    }
}

//! Tudo o que é gravado: contas (só o número que o Google ou o Discord dá), sessões e plantéis.
use rusqlite::{params, Connection, OptionalExtension};
use serde_json::Value;
use std::{path::Path, sync::{Arc, Mutex}, time::{SystemTime, UNIX_EPOCH}};

pub type Res<T> = Result<T, rusqlite::Error>;
#[derive(Clone)]
pub struct Db(Arc<Mutex<Connection>>);
pub struct Plantel { pub rev: i64, pub dados: String }
pub enum Gravado { Ok(i64), Conflito(Plantel) }

pub const SESSAO: i64 = 180 * 86400;
pub fn agora() -> i64 { SystemTime::now().duration_since(UNIX_EPOCH).map(|d| d.as_secs() as i64).unwrap_or(0) }

impl Db {
    pub fn abrir(p: &Path) -> Res<Self> {
        let c = Connection::open(p)?;
        c.execute_batch("PRAGMA journal_mode=WAL; PRAGMA synchronous=FULL; PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000;
            CREATE TABLE IF NOT EXISTS contas(id INTEGER PRIMARY KEY, servico TEXT NOT NULL, externo TEXT NOT NULL, criada INTEGER NOT NULL, UNIQUE(servico, externo));
            CREATE TABLE IF NOT EXISTS sessoes(chave BLOB PRIMARY KEY, conta INTEGER NOT NULL REFERENCES contas(id) ON DELETE CASCADE, expira INTEGER NOT NULL) WITHOUT ROWID;
            CREATE INDEX IF NOT EXISTS sessoes_conta ON sessoes(conta);
            CREATE TABLE IF NOT EXISTS plantel(conta INTEGER PRIMARY KEY REFERENCES contas(id) ON DELETE CASCADE, rev INTEGER NOT NULL, dados TEXT NOT NULL, quando INTEGER NOT NULL);
            CREATE TABLE IF NOT EXISTS codigos(chave BLOB PRIMARY KEY, conta INTEGER NOT NULL REFERENCES contas(id) ON DELETE CASCADE, desafio TEXT NOT NULL, expira INTEGER NOT NULL) WITHOUT ROWID;")?;
        Ok(Db(Arc::new(Mutex::new(c))))
    }
    /// Corre fora das tarefas de rede, porque o cartão SD de um Raspberry pode demorar a gravar.
    pub async fn com<T: Send + 'static>(&self, f: impl FnOnce(&mut Connection) -> Res<T> + Send + 'static) -> Res<T> {
        let c = self.0.clone();
        tokio::task::spawn_blocking(move || f(&mut c.lock().unwrap_or_else(|e| e.into_inner()))).await.map_err(|_| rusqlite::Error::InvalidQuery)?
    }
}
pub fn conta(c: &mut Connection, servico: &str, externo: &str) -> Res<i64> {
    c.execute("DELETE FROM sessoes WHERE expira < ?1", [agora()])?;
    c.execute("DELETE FROM codigos WHERE expira < ?1", [agora()])?;
    c.execute("INSERT INTO contas(servico, externo, criada) VALUES(?1, ?2, ?3) ON CONFLICT DO NOTHING", params![servico, externo, agora()])?;
    c.query_row("SELECT id FROM contas WHERE servico = ?1 AND externo = ?2", [servico, externo], |r| r.get(0))
}
pub fn nova_sessao(c: &mut Connection, conta: i64, chave: [u8; 32]) -> Res<()> {
    c.execute("INSERT INTO sessoes(chave, conta, expira) VALUES(?1, ?2, ?3)", params![chave, conta, agora() + SESSAO])?;
    c.execute("DELETE FROM sessoes WHERE conta = ?1 AND chave NOT IN (SELECT chave FROM sessoes WHERE conta = ?1 ORDER BY expira DESC, chave LIMIT 20)", [conta])?;
    Ok(())
}
pub fn quem(c: &mut Connection, chave: [u8; 32]) -> Res<Option<(i64, String)>> {
    c.query_row("SELECT c.id, c.servico FROM sessoes s JOIN contas c ON c.id = s.conta WHERE s.chave = ?1 AND s.expira > ?2", params![chave, agora()], |r| Ok((r.get(0)?, r.get(1)?))).optional()
}
pub fn sair(c: &mut Connection, chave: [u8; 32]) -> Res<usize> { c.execute("DELETE FROM sessoes WHERE chave = ?1", [chave]) }
pub fn apagar(c: &mut Connection, conta: i64) -> Res<usize> { c.execute("DELETE FROM contas WHERE id = ?1", [conta]) }
pub fn ler(c: &mut Connection, conta: i64) -> Res<Option<Plantel>> {
    c.query_row("SELECT rev, dados FROM plantel WHERE conta = ?1", [conta], |r| Ok(Plantel { rev: r.get(0)?, dados: r.get(1)? })).optional()
}
/// Só grava se o aparelho partiu da versão mais recente. Caso contrário devolve-a, para ele juntar as duas.
pub fn gravar(c: &mut Connection, conta: i64, rev: i64, mut dados: Value) -> Res<Gravado> {
    let t = c.transaction_with_behavior(rusqlite::TransactionBehavior::Immediate)?;
    let atual = t.query_row("SELECT rev, dados FROM plantel WHERE conta = ?1", [conta], |r| Ok(Plantel { rev: r.get(0)?, dados: r.get(1)? })).optional()?;
    if let Some(a) = atual {
        if a.rev != rev { return Ok(Gravado::Conflito(a)); }
        // A aplicação até à 0.4.1 só conhece um plantel: o que ela não envia fica como estava.
        if let (Ok(Value::Object(antes)), Some(d)) = (serde_json::from_str(&a.dados), dados.as_object_mut()) {
            for k in ["mais", "nomes"] { if let (false, Some(x)) = (d.contains_key(k), antes.get(k)) { d.insert(k.into(), x.clone()); } }
        }
    }
    let nova = rev + 1;
    t.execute("INSERT INTO plantel VALUES(?1, ?2, ?3, ?4) ON CONFLICT(conta) DO UPDATE SET rev = ?2, dados = ?3, quando = ?4", params![conta, nova, dados.to_string(), agora()])?;
    t.commit()?;
    Ok(Gravado::Ok(nova))
}
pub fn guardar_codigo(c: &mut Connection, chave: [u8; 32], conta: i64, desafio: &str) -> Res<usize> {
    c.execute("INSERT INTO codigos VALUES(?1, ?2, ?3, ?4)", params![chave, conta, desafio, agora() + 120])
}
/// O código serve uma única vez, mesmo que o verificador esteja errado.
pub fn usar_codigo(c: &mut Connection, chave: [u8; 32], desafio: &str) -> Res<Option<i64>> {
    let r: Option<(i64, String, i64)> = c.query_row("DELETE FROM codigos WHERE chave = ?1 RETURNING conta, desafio, expira", [chave], |r| Ok((r.get(0)?, r.get(1)?, r.get(2)?))).optional()?;
    Ok(r.filter(|(_, d, e)| d == desafio && *e > agora()).map(|(c, _, _)| c))
}

//! Lembra onde estava a janela: posição, tamanho, monitor e se estava maximizada.
use serde::{Deserialize, Serialize};
use std::{fs, path::{Path, PathBuf}, sync::Mutex, time::{Duration, Instant}};
use tauri::{Manager, PhysicalPosition, PhysicalSize, Runtime, WebviewWindow, Window, WindowEvent};

/// Em píxeis do ecrã. A posição é a do canto da janela e o tamanho é o de dentro.
#[derive(Clone, Copy, Debug, PartialEq, Serialize, Deserialize)]
pub struct Ret { x: i32, y: i32, w: u32, h: u32 }
impl Ret {
    fn centro(&self) -> (i64, i64) { (self.x as i64 + self.w as i64 / 2, self.y as i64 + self.h as i64 / 2) }
    fn tem(&self, (x, y): (i64, i64)) -> bool { x >= self.x as i64 && y >= self.y as i64 && x < self.x as i64 + self.w as i64 && y < self.y as i64 + self.h as i64 }
    /// Quanto da barra de título se vê neste monitor: o bastante para a agarrar com o rato?
    fn agarra(&self, m: &Ret) -> bool {
        let l = (self.x as i64 + self.w as i64).min(m.x as i64 + m.w as i64) - self.x.max(m.x) as i64;
        let a = (self.y as i64 + 40).min(m.y as i64 + m.h as i64) - self.y.max(m.y) as i64;
        l >= 120 && a >= 20
    }
    fn ao_meio(&self, m: &Ret) -> Ret {
        let (w, h) = (self.w.min(m.w), self.h.min(m.h));
        Ret { x: m.x + ((m.w - w) / 2) as i32, y: m.y + ((m.h - h) / 2) as i32, w, h }
    }
}
/// `normal` é o sítio da janela quando não está maximizada. `max` é o que ocupa, se estiver maximizada.
#[derive(Clone, Copy, Debug, Default, PartialEq, Serialize, Deserialize)]
pub struct Sitio { normal: Option<Ret>, max: Option<Ret> }

#[derive(Clone, Copy)]
enum Modo { Normal, Maximizada, Minimizada }
/// O Windows diz que a janela se moveu antes de dizer que foi maximizada ou minimizada.
/// Por isso, um sítio novo só conta quando a janela lá fica.
const ASSENTA: Duration = Duration::from_millis(500);
#[derive(Default)]
struct Seguidor { s: Sitio, novo: Option<(Ret, Instant)> }
impl Seguidor {
    fn ve(&mut self, r: Ret, m: Modo, t: Instant) {
        if let Some((n, _)) = self.novo.filter(|(_, d)| t.duration_since(*d) >= ASSENTA) { self.s.normal = Some(n); self.novo = None }
        match m {
            Modo::Normal => { self.novo = Some((r, t)); self.s.max = None }
            Modo::Maximizada => { self.novo = None; self.s.max = Some(r) }
            Modo::Minimizada => self.novo = None,
        }
    }
    fn fim(&self) -> Sitio { Sitio { normal: self.novo.map(|(n, _)| n).or(self.s.normal), ..self.s } }
}

/// Onde pôr a janela, com os monitores que há agora. O primeiro é o principal.
fn encaixa(s: &Sitio, mons: &[Ret]) -> Option<Ret> {
    let n = s.normal.or(s.max.map(|m| Ret { w: m.w * 3 / 4, h: m.h * 3 / 4, ..m }))?;
    if let Some(m) = s.max.and_then(|x| mons.iter().find(|m| m.tem(x.centro()))) {
        return Some(if m.tem(n.centro()) { n } else { n.ao_meio(m) });
    }
    // o monitor onde estava pode já não estar ligado
    if mons.iter().any(|m| n.agarra(m)) { Some(n) } else { mons.first().map(|m| n.ao_meio(m)) }
}

struct Guarda { f: PathBuf, seg: Mutex<Seguidor>, gravado: Mutex<Option<Sitio>> }
fn le(f: &Path) -> Option<Sitio> { serde_json::from_slice(&fs::read(f).ok()?).ok() }

/// Repõe a janela, criada escondida, e mostra-a já no sítio certo.
pub fn repoe<R: Runtime>(w: &WebviewWindow<R>, f: PathBuf) {
    let s = le(&f);
    if let Some(s) = s {
        let r = |m: &tauri::Monitor| Ret { x: m.position().x, y: m.position().y, w: m.size().width, h: m.size().height };
        let mut mons: Vec<Ret> = w.primary_monitor().ok().flatten().iter().map(r).collect();
        mons.extend(w.available_monitors().unwrap_or_default().iter().map(r));
        if let Some(n) = encaixa(&s, &mons) {
            let p = PhysicalPosition::new(n.x, n.y);
            // primeiro muda de monitor, porque a escala de cada um pode alterar o tamanho
            let _ = w.set_position(p); let _ = w.set_size(PhysicalSize::new(n.w, n.h)); let _ = w.set_position(p);
        }
        if s.max.is_some() { let _ = w.maximize(); }
    }
    w.app_handle().manage(Guarda { f, seg: Mutex::new(Seguidor { s: s.unwrap_or_default(), novo: None }), gravado: Mutex::new(s) });
    let _ = w.show(); let _ = w.set_focus();
}

pub fn evento<R: Runtime>(w: &Window<R>, e: &WindowEvent) {
    match e {
        WindowEvent::Moved(_) | WindowEvent::Resized(_) => {
            let Some(g) = w.try_state::<Guarda>() else { return };
            let (Ok(p), Ok(t)) = (w.outer_position(), w.inner_size()) else { return };
            let m = if w.is_minimized().unwrap_or(false) { Modo::Minimizada } else if w.is_maximized().unwrap_or(false) { Modo::Maximizada } else { Modo::Normal };
            if t.width > 0 && t.height > 0 { if let Ok(mut s) = g.seg.lock() { s.ve(Ret { x: p.x, y: p.y, w: t.width, h: t.height }, m, Instant::now()) } }
        }
        // ao mudar de janela também se grava, para não perder o sítio se o computador se desligar
        WindowEvent::Focused(false) | WindowEvent::CloseRequested { .. } => grava(w),
        _ => {}
    }
}

pub fn grava<R: Runtime>(m: &impl Manager<R>) {
    let Some(g) = m.try_state::<Guarda>() else { return };
    let (Ok(seg), Ok(mut antes)) = (g.seg.lock(), g.gravado.lock()) else { return };
    let s = seg.fim();
    if *antes == Some(s) || s.normal.is_none() && s.max.is_none() { return }
    let tmp = g.f.with_extension("tmp");
    let ok = g.f.parent().is_some_and(|d| fs::create_dir_all(d).is_ok()) && serde_json::to_vec(&s).is_ok_and(|j| fs::write(&tmp, j).is_ok()) && fs::rename(&tmp, &g.f).is_ok();
    if ok { *antes = Some(s) }
}

#[cfg(test)]
mod tests {
    use super::*;
    const A: Ret = Ret { x: 0, y: 0, w: 1920, h: 1080 };
    const B: Ret = Ret { x: 1920, y: 0, w: 2560, h: 1440 };
    const ESQ: Ret = Ret { x: -1920, y: 0, w: 1920, h: 1080 };
    const DIR: Ret = Ret { x: 953, y: 0, w: 960, h: 1040 };
    fn r(x: i32, y: i32) -> Ret { Ret { x, y, w: 1120, h: 820 } }
    fn ms(a: Instant, n: u64) -> Instant { a + Duration::from_millis(n) }
    #[test] fn metade_direita_e_segundo_monitor() {
        for (n, m) in [(DIR, vec![A]), (r(2300, 200), vec![A, B]), (r(-1500, 100), vec![A, ESQ]), (r(-7, 0), vec![A])] { assert_eq!(encaixa(&Sitio { normal: Some(n), max: None }, &m), Some(n)); }
    }
    #[test] fn monitor_desligado() {
        for max in [None, Some(B)] { assert_eq!(encaixa(&Sitio { normal: Some(r(2300, 200)), max }, &[A]), Some(r(400, 130))); }
        let g = encaixa(&Sitio { normal: Some(Ret { x: 2000, y: 0, w: 2500, h: 1400 }), max: None }, &[A]).unwrap(); assert_eq!(g, A);
        assert_eq!(encaixa(&Sitio { normal: Some(r(0, -32000)), max: None }, &[A]), Some(r(400, 130)));
    }
    #[test] fn maximizada_noutro_monitor() {
        let n = encaixa(&Sitio { normal: Some(r(100, 100)), max: Some(Ret { x: 1912, y: -8, w: 2576, h: 1408 }) }, &[A, B]).unwrap(); assert!(B.tem(n.centro())); assert_eq!((n.w, n.h), (1120, 820));
    }
    #[test] fn maximizar_nao_estraga_o_sitio() {
        let t = Instant::now(); let mut s = Seguidor::default(); let cheia = Ret { x: -8, y: -8, w: 1920, h: 1017 };
        s.ve(r(300, 200), Modo::Normal, t);
        s.ve(cheia, Modo::Normal, ms(t, 2000)); s.ve(cheia, Modo::Maximizada, ms(t, 2001));
        assert_eq!(s.fim(), Sitio { normal: Some(r(300, 200)), max: Some(cheia) });
        s.ve(r(-32000, -32000), Modo::Maximizada, ms(t, 9000)); s.ve(r(-32000, -32000), Modo::Minimizada, ms(t, 9001));
        assert_eq!(s.fim().normal, Some(r(300, 200)));
    }
    #[test] fn minimizar_e_arrastar() {
        let t = Instant::now(); let mut s = Seguidor::default();
        for i in 0..50 { s.ve(r(i, 0), Modo::Normal, ms(t, i as u64 * 10)); }
        assert_eq!(s.fim(), Sitio { normal: Some(r(49, 0)), max: None });
        s.ve(r(-32000, -32000), Modo::Normal, ms(t, 5000)); s.ve(r(-32000, -32000), Modo::Minimizada, ms(t, 5001));
        assert_eq!(s.fim(), Sitio { normal: Some(r(49, 0)), max: None });
    }
}

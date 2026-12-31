//! Copia a interface de `web/` para `desktop/ui/`. Só se edita em `web/`.
use std::{fs, path::Path};

fn copiar(de: &Path, para: &Path) {
    fs::create_dir_all(para).unwrap();
    for f in fs::read_dir(de).expect("falta a pasta web") {
        let f = f.unwrap();
        if f.file_name() == "fotos" { continue; } // vêm do servidor, para o instalador ficar pequeno
        let alvo = para.join(f.file_name());
        if f.file_type().unwrap().is_dir() { copiar(&f.path(), &alvo) } else { fs::copy(f.path(), alvo).unwrap(); }
    }
}
fn main() {
    println!("cargo:rerun-if-changed=../../web");
    let ui = Path::new("../ui");
    let _ = fs::remove_dir_all(ui);
    copiar(Path::new("../../web"), ui);
    tauri_build::build()
}

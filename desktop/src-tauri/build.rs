//! Copia a interface de `web/` para `desktop/ui/`, trocando as fontes da internet pelas incluídas.
use std::fs;

fn main() {
    println!("cargo:rerun-if-changed=../../web");
    let html = fs::read_to_string("../../web/index.html").expect("falta web/index.html");
    let start = html.find("<link rel=\"stylesheet\" href=\"https://fonts").expect("falta a ligação às fontes em web/index.html");
    let end = start + html[start..].find('>').unwrap() + 1;
    let faces: String = [("Saira", "saira", 400), ("Saira", "saira", 600), ("Saira Condensed", "saira-condensed", 600), ("Saira Condensed", "saira-condensed", 800)]
        .iter()
        .map(|(name, file, w)| format!("@font-face{{font-family:'{name}';font-weight:{w};font-display:block;src:url(fonts/{file}-latin-{w}-normal.woff2) format('woff2')}}"))
        .collect();
    fs::write("../ui/index.html", format!("{}<style>{faces}</style>{}", &html[..start], &html[end..])).unwrap();
    fs::copy("../../web/dados.js", "../ui/dados.js").unwrap();
    tauri_build::build()
}

#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]
#![forbid(unsafe_code)]
mod atualizar;
mod conta;
mod janela;
mod store;
use tauri::{Manager, WebviewUrl, WebviewWindowBuilder};

// Síncrono de propósito: as gravações saem pela ordem em que foram pedidas.
#[tauri::command]
fn save_state(app: tauri::AppHandle, json: String) -> Result<(), String> {
    let p = app.path().app_data_dir().map_err(|e| e.to_string())?.join("plantel.json");
    store::save(&p, &json).map_err(|e| e.to_string())
}

fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_single_instance::init(|app, _, _| {
            if let Some(w) = app.get_webview_window("main") { let _ = w.unminimize(); let _ = w.set_focus(); }
        }))
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![save_state, conta::pedir, conta::entrar, atualizar::procurar, atualizar::atualizar])
        .on_window_event(janela::evento)
        .setup(|app| {
            let file = app.path().app_data_dir()?.join("plantel.json");
            // O ficheiro foi validado como JSON. "<" é escapado para nunca ser lido como HTML.
            let js = store::load(&file).map(|s| format!("window.__QL_FILE__={};", s.replace('<', "\\u003c"))).unwrap_or_default()
                + &format!("window.__QL_SERVER__={};", serde_json::json!(conta::servidor().unwrap_or_default()))
                + &format!("window.__QL_VERSAO__={};", serde_json::json!(env!("CARGO_PKG_VERSION")));
            let w = WebviewWindowBuilder::new(app, "main", WebviewUrl::default())
                .title("MCOC Companion App").inner_size(1120.0, 820.0).min_inner_size(380.0, 560.0).visible(false)
                // sem isto, o Windows não entrega à página as capturas arrastadas para a janela
                .disable_drag_drop_handler()
                .initialization_script(&js)
                .on_navigation(|u| {
                    let own = u.scheme() == "tauri" || u.host_str() == Some("tauri.localhost");
                    if !own && u.scheme() == "https" { let _ = tauri_plugin_opener::open_url(u.as_str(), None::<&str>); }
                    own
                })
                .build()?;
            janela::repoe(&w, app.path().app_data_dir()?.join("janela.json"));
            Ok(())
        })
        .build(tauri::generate_context!())
        .expect("não foi possível abrir a aplicação")
        // também passa por aqui quando fecha para se atualizar
        .run(|app, e| if let tauri::RunEvent::Exit = e { janela::grava(app) });
}

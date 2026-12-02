// Esconde a janela de console no Windows (release)
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
    tauri::Builder::default()
        // Lembra tamanho, posição e se estava maximizada
        .plugin(tauri_plugin_window_state::Builder::default().build())
        .run(tauri::generate_context!())
        .expect("erro ao iniciar a Folhinha");
}

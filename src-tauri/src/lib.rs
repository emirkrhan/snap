// Prevents additional console window on Windows in release, DO NOT REMOVE!!
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use tauri::{Emitter, Listener, Manager, WebviewWindow};
use tauri_plugin_global_shortcut::{Code, GlobalShortcutExt, Modifiers, Shortcut, ShortcutState};

#[tauri::command]
fn start_drag(window: WebviewWindow) {
    let _ = window.start_dragging();
}

#[tauri::command]
fn focus_and_expand(window: WebviewWindow) {
    let _ = window.set_focus();
}

#[tauri::command]
fn resize_window(window: WebviewWindow, width: f64, height: f64) {
    let _ = window.set_size(tauri::Size::Logical(tauri::LogicalSize { width, height }));
}

#[tauri::command]
fn snap_to_corner(window: WebviewWindow, corner: &str) {
    if let Ok(monitor) = window.current_monitor() {
        if let Some(monitor) = monitor {
            let screen = monitor.size();
            let scale = monitor.scale_factor();
            let sw = screen.width as f64 / scale;
            let sh = screen.height as f64 / scale;

            if let Ok(outer) = window.outer_size() {
                let ww = outer.width as f64 / scale;
                let wh = outer.height as f64 / scale;
                let margin = 16.0;

                let (x, y) = match corner {
                    "top-left" => (margin, margin),
                    "top-right" => (sw - ww - margin, margin),
                    "bottom-left" => (margin, sh - wh - margin),
                    _ => (sw - ww, sh - wh - margin),
                };
                let _ = window.set_position(tauri::Position::Logical(tauri::LogicalPosition { x, y }));
            }
        }
    }
}

// Pencereyi ekranın tam sağ kenarına yapıştırır
#[tauri::command]
fn snap_to_right_edge(window: WebviewWindow, window_width: f64, window_height: f64) {
    if let Ok(monitor) = window.current_monitor() {
        if let Some(monitor) = monitor {
            let screen = monitor.size();
            let scale = monitor.scale_factor();
            let sw = screen.width as f64 / scale;
            let sh = screen.height as f64 / scale;
            let x = sw - window_width;
            let y = (sh - window_height) * 0.65;
            let _ = window.set_size(tauri::Size::Logical(tauri::LogicalSize {
                width: window_width,
                height: window_height,
            }));
            let _ = window.set_position(tauri::Position::Logical(tauri::LogicalPosition { x, y }));
        }
    }
}

#[tauri::command]
fn get_y_position(window: WebviewWindow) -> f64 {
    if let Ok(pos) = window.outer_position() {
        if let Ok(monitor) = window.current_monitor() {
            if let Some(monitor) = monitor {
                let scale = monitor.scale_factor();
                return pos.y as f64 / scale;
            }
        }
    }
    0.0
}

#[tauri::command]
fn set_ignore_cursor_events(window: WebviewWindow, ignore: bool) {
    let _ = window.set_ignore_cursor_events(ignore);
}

// Küçültür, X'i sağa yapıştırır, Y'yi mevcut üst kenarla hizalar
#[tauri::command]
fn collapse_to_pill(window: WebviewWindow, pill_width: f64, pill_height: f64) {
    if let Ok(monitor) = window.current_monitor() {
        if let Some(monitor) = monitor {
            let screen = monitor.size();
            let scale = monitor.scale_factor();
            let sw = screen.width as f64 / scale;
            let sh = screen.height as f64 / scale;
            // Mevcut Y üst kenarını koru
            let current_y = if let Ok(pos) = window.outer_position() {
                let raw_y = pos.y as f64 / scale;
                raw_y.max(0.0).min(sh - pill_height)
            } else {
                (sh - pill_height) * 0.65
            };
            let x = sw - pill_width;
            let _ = window.set_size(tauri::Size::Logical(tauri::LogicalSize {
                width: pill_width,
                height: pill_height,
            }));
            let _ = window.set_position(tauri::Position::Logical(tauri::LogicalPosition { x, y: current_y }));
        }
    }
}

// Boyutu değiştirir, X'i sağa yapıştırır, Y'yi olduğu yerde tutar
#[tauri::command]
fn expand_to_right_edge(window: WebviewWindow, window_width: f64, window_height: f64) {
    if let Ok(monitor) = window.current_monitor() {
        if let Some(monitor) = monitor {
            let screen = monitor.size();
            let scale = monitor.scale_factor();
            let sw = screen.width as f64 / scale;
            let sh = screen.height as f64 / scale;
            // Mevcut Y'yi al
            let current_y = if let Ok(pos) = window.outer_position() {
                let raw_y = pos.y as f64 / scale;
                raw_y.max(0.0).min(sh - window_height)
            } else {
                (sh - window_height) * 0.65
            };
            let x = sw - window_width;
            let _ = window.set_size(tauri::Size::Logical(tauri::LogicalSize {
                width: window_width,
                height: window_height,
            }));
            let _ = window.set_position(tauri::Position::Logical(tauri::LogicalPosition { x, y: current_y }));
        }
    }
}

// Sadece Y koordinatını günceller, X'i sağ kenarda sabit tutar
#[tauri::command]
fn set_y_position(window: WebviewWindow, y: f64, window_width: f64) {
    if let Ok(monitor) = window.current_monitor() {
        if let Some(monitor) = monitor {
            let screen = monitor.size();
            let scale = monitor.scale_factor();
            let sw = screen.width as f64 / scale;
            let sh = screen.height as f64 / scale;
            let x = sw - window_width;
            let clamped_y = y.max(0.0).min(sh - 52.0);
            let _ = window.set_position(tauri::Position::Logical(tauri::LogicalPosition { x, y: clamped_y }));
        }
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_notification::init())
        .plugin(tauri_plugin_window_state::Builder::default().build())
        .plugin(tauri_plugin_autostart::init(
            tauri_plugin_autostart::MacosLauncher::LaunchAgent,
            Some(vec![]),
        ))
        .plugin(tauri_plugin_global_shortcut::Builder::new().build())
        .plugin(tauri_plugin_deep_link::init())
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_dialog::init())
        .invoke_handler(tauri::generate_handler![start_drag, focus_and_expand, resize_window, snap_to_corner, snap_to_right_edge, expand_to_right_edge, collapse_to_pill, set_y_position, get_y_position, set_ignore_cursor_events])
        .setup(|app| {
            #[cfg(target_os = "macos")]
            app.set_activation_policy(tauri::ActivationPolicy::Regular);

            let window = app.get_webview_window("main").unwrap();


            // Deep link handler — catches snap://... URLs (magic link callback)
            let window_dl = window.clone();
            app.listen("deep-link://new-url", move |event| {
                if let Ok(urls) = serde_json::from_str::<Vec<String>>(event.payload()) {
                    if let Some(url) = urls.first() {
                        let _ = window_dl.emit("deep-link-url", url.clone());
                    }
                }
            });

            // Global shortcut Cmd/Ctrl+Shift+P
            #[cfg(target_os = "macos")]
            let shortcut = Shortcut::new(Some(Modifiers::META | Modifiers::SHIFT), Code::KeyP);
            #[cfg(not(target_os = "macos"))]
            let shortcut = Shortcut::new(Some(Modifiers::CONTROL | Modifiers::SHIFT), Code::KeyP);

            let window_s = window.clone();
            app.global_shortcut().on_shortcut(shortcut, move |_app, _shortcut, event| {
                if event.state == ShortcutState::Pressed {
                    let _ = window_s.emit("toggle-widget", ());
                }
            })?;

            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}

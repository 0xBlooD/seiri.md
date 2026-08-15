use std::fs;
use std::path::PathBuf;
use glob::Pattern;
use serde::{Serialize, Deserialize};

// Learn more about Tauri commands at https://tauri.app/develop/calling-rust/

#[derive(Serialize, Deserialize)]
struct DirEntry {
    name: String,
    entry_type: String, // "file" | "directory"
    path: String,
}

#[tauri::command]
fn read_ignore(vault_path: String) -> String {
    let path = PathBuf::from(&vault_path).join("ignore.md");
    fs::read_to_string(path).unwrap_or_else(|_| String::new())
}

#[tauri::command]
fn write_ignore(vault_path: String, content: String) -> Result<(), String> {
    let path = PathBuf::from(&vault_path).join("ignore.md");
    fs::write(path, content).map_err(|e| e.to_string())
}

#[tauri::command]
fn list_directory(vault_path: String, relative_path: String) -> Result<Vec<DirEntry>, String> {
    let root_path = PathBuf::from(&vault_path);
    let target_dir = if relative_path.is_empty() {
        root_path.clone()
    } else {
        root_path.join(&relative_path)
    };

    let ignore_content = fs::read_to_string(root_path.join("ignore.md")).unwrap_or_default();
    let ignore_patterns: Vec<Pattern> = ignore_content
        .lines()
        .filter(|line| !line.trim().is_empty())
        .filter_map(|line| Pattern::new(line.trim()).ok())
        .collect();

    let mut entries = Vec::new();

    let read_dir = fs::read_dir(&target_dir).map_err(|e| e.to_string())?;

    for entry in read_dir {
        if let Ok(entry) = entry {
            let file_name = entry.file_name().to_string_lossy().to_string();

            // Hardcode ignore .seiri
            if file_name == ".seiri" {
                continue;
            }

            let mut is_ignored = false;
            for pattern in &ignore_patterns {
                if pattern.matches(&file_name) {
                    is_ignored = true;
                    break;
                }
            }

            if is_ignored {
                continue;
            }

            let file_type = entry.file_type().map_err(|e| e.to_string())?;
            let entry_type = if file_type.is_dir() {
                "directory".to_string()
            } else {
                "file".to_string()
            };

            let relative_to_root = entry.path().strip_prefix(&root_path)
                .unwrap_or(&entry.path())
                .to_string_lossy()
                .to_string();

            entries.push(DirEntry {
                name: file_name,
                entry_type,
                path: relative_to_root.replace("\\", "/"),
            });
        }
    }

    // Sort: directories first, then alphabetically
    entries.sort_by(|a, b| {
        if a.entry_type == b.entry_type {
            a.name.to_lowercase().cmp(&b.name.to_lowercase())
        } else if a.entry_type == "directory" {
            std::cmp::Ordering::Less
        } else {
            std::cmp::Ordering::Greater
        }
    });

    Ok(entries)
}

#[tauri::command]
fn read_theme(vault_path: String) -> String {
    let path = PathBuf::from(&vault_path).join(".seiri").join("theme.css");
    fs::read_to_string(path).unwrap_or_else(|_| String::new())
}

#[tauri::command]
fn write_theme(vault_path: String, css: String) -> Result<(), String> {
    let seiri_dir = PathBuf::from(&vault_path).join(".seiri");
    if !seiri_dir.exists() {
        fs::create_dir_all(&seiri_dir).map_err(|e| e.to_string())?;
    }
    let theme_file = seiri_dir.join("theme.css");
    fs::write(theme_file, css).map_err(|e| e.to_string())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![read_theme, write_theme, read_ignore, write_ignore, list_directory])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}

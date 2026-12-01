# T-001 · Repositorio Git y estructura raíz

- **CU:** — (infraestructura) · **Iteración:** 1 · **Depende de:** —
- **Clase:** Pequeña · **Riesgo:** 🟢 bajo
- **Rama:** `main` (commit inicial) · **Pronóstico:** ~80 líneas
- **Skills:** `odd-workflow`
- **Estado:** ✅ Hecha

## Objetivo
Poner el proyecto bajo control de versiones con la estructura raíz de AGENTS.md §3, sin subir secretos ni archivos temporales de ArcMap.

## Specs
- **S1** — "Control de versiones con Git: el código, los scripts SQL y la configuración de Docker se guardan en un repositorio Git, con ramas separadas para desarrollo y producción" (PUDS §4.1.4).
  - Aceptación: existe `main`; `.gitignore` excluye `node_modules/`, `dist/`, `.env`, `*.local`, `*.log`, los bloqueos de ArcMap (`*.lock`) y respaldos (`*_viejo_*`).
  - Verificación: `git status` limpio tras el primer commit; `git check-ignore .env` responde.
- **S2** — Los datos fuente de ArcMap (`Proyecto SIG/`) se versionan porque son la base de T-005 y de las pruebas de T-070. Si pesan más de 50 MB se usa Git LFS para `*.gdb/**`.
  - Verificación: tamaño medido y decisión anotados en el Log.

## Tasks
- [x] **1.1** (S1) `git init -b main`, `.gitignore`, `.editorconfig` (UTF-8, LF, 2 espacios), `.gitattributes` (`* text=auto eol=lf`; archivos de la gdb como `binary`) · evidencia: `git check-ignore -v .env` → `.gitignore:4:.env` · commit: `0fd8177`
- [x] **1.2** (S1) `README.md`: qué es, cómo levantarlo (enlaza AGENTS.md §5) e integrantes (los completa el equipo) · evidencia: README.md creado · commit: `0fd8177`
- [x] **1.3** (S2) Medir `Proyecto SIG/` y decidir si hace falta LFS · evidencia: `du -sh "Proyecto SIG"` = 16 MB < 50 MB → sin LFS · commit: `0fd8177`
- [x] **1.4** (S1) Crear la rama `develop`; `main` solo recibe merges estables · evidencia: `git branch develop` · commit: `0fd8177`

## Log
- **L1** — Definida en planificación (2026-11-30). Pedido del equipo: "necesito que las definas [las tasks]".
- **L2** — Cerrada (2026-11-30). 16 MB: se versiona todo sin LFS; `.gitignore` excluye `*.lock` (bloqueos de la gdb) y `*_viejo_*`.

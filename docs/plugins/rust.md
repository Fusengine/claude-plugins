# fuse-rust

Expert safe, idiomatic Rust — libraries, CLI tools, async services, and web backends on current stable Rust (1.100.1, 2024 edition, always within the project's MSRV) with an ownership-first mindset and clippy-clean code.

## Agents

| Agent | Description |
|-------|-------------|
| `rust-expert` | Rust development (stable 1.100.x, 2024 edition, tokio / axum); runs the gate eLicit, Verify, sniper, challenger |

## Skills

| Skill | Description |
|-------|-------------|
| `rust-core-language` | Ownership, borrowing, lifetimes, traits, generics, let chains, Rust 1.100 (never type, custom allocators, Cargo lints and cooldown) with the MSRV caveat |
| `rust-error-handling` | `Result`/`Option`, `?`, `thiserror` / `anyhow`, fallible boundaries |
| `rust-async-concurrency` | `async`/`.await`, tokio, channels, `Send`/`Sync`, cancellation |
| `rust-web-backend` | axum, tower middleware, extractors, state |
| `rust-testing-quality` | Unit/integration tests, doctests, clippy gates, benches |
| `rust-tooling-cicd` | cargo, workspaces, features, `rustfmt`, release profiles, CI, cargo-deny 0.22 |
| `rust-ecosystem-crates` | Crate selection, `serde`, dependency boundaries, RustSec minimum safe versions |

SOLID principles are provided by the shared `fuse-solid:solid-rust` skill.

## MCP Servers

- Context7 (documentation)
- Exa (web search)
- Sequential Thinking

## SOLID Rules

- Files within `FUSE_SOLID_MAX_LINES`
- Traits separated per module
- Modular architecture (one contract per module)
- Never hand-edit `Cargo.lock`

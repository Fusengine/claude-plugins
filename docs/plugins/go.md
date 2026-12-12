# fuse-go

Expert simple, idiomatic Go — CLI tools, libraries, concurrent systems, and backend services on Go 1.27+ with a small-interfaces mindset and golangci-lint-clean code.

## Agents

| Agent | Description |
|-------|-------------|
| `go-expert` | Go development (Go 1.27+, concurrency, golangci-lint v2 / govulncheck) |

## Skills

| Skill | Description |
|-------|-------------|
| `go-core-idioms` | Error handling (`errors.Is`/`As`/`AsType`), generics (generic methods in 1.27), slices/maps, `defer`, `go fix` modernizers |
| `go-concurrency` | Goroutines, channels, `select`, `context`, `errgroup`, goroutine leaks (`goroutineleak` profile, GA in 1.27) |
| `go-architecture` | Package/module architecture, `internal/`, backend services (stdlib `ServeMux`, chi, sqlc + pgx) |
| `go-testing-quality` | Table-driven tests, `go test -race`, fuzzing, benchmarks |
| `go-tooling-security` | `go vet`, `golangci-lint` v2, `govulncheck`, `go mod`, patched toolchains (`toolchain` directive) |

SOLID principles are provided by the shared `fuse-solid:solid-go` skill.

## Toolchain

Build with a patched Go release: 1.27.5 or 1.26.12 and newer (security fixes of 2026-12-08, https://go.dev/doc/devel/release), declared with `go get toolchain@go1.27.5` and installed explicitly in CI. Details and current tool releases (golangci-lint v2.16.0, govulncheck / `golang.org/x/vuln` v1.11.0) live in the `go-tooling-security` skill.

## MCP Servers

- Context7 (documentation)
- Exa (web search)
- Sequential Thinking
- fuse-browser (fast-path fetch of raw docs, no browser launch)

## SOLID Rules

- Files within `FUSE_SOLID_MAX_LINES` (hook-enforced)
- Small interfaces, one concern per package
- Modular architecture (`internal/` boundaries)
- Never hand-edit `go.sum`

# fuse-go

Expert **simple, idiomatic Go** development — CLI tools, libraries, concurrent systems, and backend services. Targets Go 1.27+, with a small-interfaces mindset, `golangci-lint`-clean code, and SOLID principles.

## Agent

| Agent | Description |
|-------|-------------|
| **go-expert** | Expert Go developer (Go 1.27+, concurrency, backend services, golangci-lint v2 / govulncheck) |

## Skills

| Skill | Description |
|-------|-------------|
| go-core-idioms | Idioms, error handling (`errors.Is`/`As`/`AsType`), generics, slices/maps, zero values, `defer`, Go 1.26–1.27 features (generic methods) |
| go-concurrency | Goroutines, channels, `select`, `sync`, `context` cancellation, `errgroup`, structured concurrency |
| go-architecture | Package/module architecture, `internal/`, dependency boundaries, backend services (net/http, routing, middleware) |
| go-testing-quality | Table-driven tests, `testing`, `go test -race`, fuzzing, benchmarks, coverage |
| go-tooling-security | `go vet`, `golangci-lint` v2, `govulncheck`, `go mod`, build/release, supply-chain hygiene |

SOLID principles are provided by the shared **`fuse-solid:solid-go`** skill (files within `FUSE_SOLID_MAX_LINES`, interfaces separated, modular architecture) — no local duplicate.

## Toolchain

Build with a patched Go release: **1.27.5** or **1.26.12** and newer. The 2026-12-08 releases fix `net/http`, `mime` and `mime/multipart` on both lines and `encoding/json` on 1.27 only; earlier 1.27.x releases fixed `crypto/tls` and `crypto/x509`. Declare the minimum with `go get toolchain@go1.27.5` (CI must also install that version, see `go-tooling-security`). Source: https://go.dev/doc/devel/release. Details and current tool releases (golangci-lint v2.16.0, `golang.org/x/vuln` v1.11.0) are in the `go-tooling-security` skill.

## Architecture

```
cmd/<binary>/main.go     # program entrypoints
internal/                # private packages (not importable externally)
├── <domain>/            # feature packages (one concern per package)
└── ...
pkg/                     # not an official convention: only when another module imports it
go.mod                   # module path + Go version directive
go.sum                   # toolchain-managed — never hand-edit
```

## Installation

```bash
/plugin install fuse-go
```

## Usage

The agent activates for **Go** projects — a `go.mod` is present at the module or workspace root.

For pure TypeScript use `typescript-expert`, for Rust use `rust-expert`, for frontend apps use the respective framework experts.

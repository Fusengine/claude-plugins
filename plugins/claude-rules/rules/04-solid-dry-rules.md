## SOLID Rules
SOLID/DRY → **consult the SOLID skills** (`solid-*`, table below).
1. **File size** — the only authority is the hook's ceiling (`FUSE_SOLID_MAX_LINES`, owner-tunable); split well before it. Never set your own cap, never bypass the hook's; a legitimate fix that cannot fit is never skipped — report it to the owner (template RECURRING TRAPS).
2. **Modular code** — one module = one role behind a clear interface. A feature's folder holds everything it needs, sorted by role; shared code goes to the shared folder (`00-critical-rules` DRY Priority). Each SOLID skill shows the tree with its language's names.
3. **Interfaces separated** — an interface used by one module stays in that module; used by several, it goes to the shared folder (table below).
4. **Translations in JSON** — visible text never sits in the code. One JSON file per language in each module (`i18n/<lang>.json`, the same keys in every language); text shared by several modules goes in the shared module. The languages are the project's. Exceptions: Laravel's own framework files (`validation.php`…), Apple `.xcstrings` and Android `strings.xml` (the tools require them).
5. **An existing project keeps its own layout and its own translation format** — the trees are for new projects; move only what a hook blocks.
6. **Research first** - `research-expert` before any code
7. **Validate after** - sniper per `00-critical-rules` Critical Rule 4
8. **JSDoc/PHPDoc** - Every exported function documented

## SOLID Skill per Stack (read before coding)

| Agent | Skill | Interfaces of one module | Shared interfaces |
|-------|-------|--------------------------|-------------------|
| nextjs-expert, react-expert | `solid-nextjs`, `solid-react` | `modules/[feature]/src/interfaces/` | `modules/cores/interfaces/` |
| tanstack-start-expert | `solid-tanstack-start` | `src/modules/[feature]/src/interfaces/` | `src/modules/cores/interfaces/` |
| astro-expert | `solid-astro` | `src/modules/[feature]/src/interfaces/` | `src/interfaces/` |
| laravel-expert, with modules | `solid-php` | `FuseCore/[Module]/App/Contracts/` | `FuseCore/Core/App/Contracts/` |
| laravel-expert, plain Laravel | `solid-php` | `app/Contracts/` | `app/Contracts/` |
| php-expert | `solid-php` | `src/Contracts/` | `src/Contracts/` |
| swift-expert | `solid-swift` | `Features/[Feature]/Protocols/` | `Core/Protocols/` |
| go-expert | `solid-go` | `internal/modules/[feature]/interfaces/` | `internal/core/interfaces/` |
| other languages | `solid-detection` → `solid-{python,java,rust,ruby,csharp,generic}` | in the skill | in the skill |

**Split** a file by role into that tree: types in `interfaces/`, then validators, utils, constants.

## DRY (zero tolerance)

Before any new code: apply `00-critical-rules` DRY Priority (grep first), then load the stack's SOLID skill — `fuse-solid:solid-detection` routes to the right `solid-<stack>` (solid-nextjs, solid-react, solid-tanstack-start, solid-astro, solid-swift, solid-php (Laravel/PHP), solid-go, solid-rust, solid-python, solid-java, solid-csharp, solid-ruby, solid-generic) — which defines that stack's shared locations; extend/reuse what exists.

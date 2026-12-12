# fuse-commit-pro

Smart conventional commits with auto-detection and security validation.

## Agents

| Agent | Description |
|-------|-------------|
| `commit-detector` | Analyzes changes and selects optimal commit type |

## Commands

| Command | Description |
|---------|-------------|
| `/commit` | Smart conventional commit |
| `/wip` | Work in progress |
| `/fix` | Quick bugfix |
| `/feat` | New feature |
| `/refactor` | Refactoring |
| `/chore` | Maintenance |
| `/docs` | Documentation |
| `/test` | Tests |
| `/undo` | Undo last commit |
| `/amend` | Amend last commit |

## Skills

- `commit` - Smart commit with auto-detection
- `commit-detection` - Commit type detection
- `wip` - Work in progress
- `fix` - Bugfix
- `feat` - Feature
- `refactor` - Refactoring
- `chore` - Maintenance
- `docs` - Documentation
- `test` - Tests
- `undo` - Undo commit
- `amend` - Amend commit

## Features

- Auto-detects commit type from changes
- Semantic versioning (CHANGELOG.md)
- Security validation (no secrets)
- Conventional commit format
- Never commits on a protected branch (`main`, `master`, `develop`, `production`), with no exception: a repo without a remote and the version bump commit also go on the working branch, which reaches `main` only through a merge
- Never merges a pull request before its CI checks are resolved, nor while a check that ran has failed, required or not: the PR stays open and the failing check is reported
- Merges with a real merge commit, never a squash, so the release tag stays on `main`'s history

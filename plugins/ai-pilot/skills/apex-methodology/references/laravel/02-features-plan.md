---
name: 02-features-plan
description: Plan Laravel feature implementation
prev_step: references/laravel/01-analyze-code.md
next_step: references/laravel/07-add-test.md
---

# 02 - Features Plan (Laravel)

**Plan Laravel feature implementation (APEX Phase P).**

## When to Use

- After analysis phase complete
- Before writing any code
- For complex features requiring multiple files

---

## Laravel Feature Components

### Typical Feature Structure

```text
Feature: User Profile API
├── Migration          # Database changes
├── Model              # Eloquent model + relations
├── DTO                # Data transfer object
├── Service            # Business logic
├── Controller         # HTTP layer (thin)
├── FormRequest        # Validation rules
├── Resource           # API transformation
├── Policy             # Authorization
└── Test               # Feature + Unit tests
```

---

## TaskCreate Breakdown

### Task Template

```markdown
## Feature: [Name]

### Tests first (RED)
- [ ] Feature test for API endpoints
- [ ] Unit test for Service

### Database Layer
- [ ] Create migration for [table]
- [ ] Update Model with relations/casts

### Business Logic
- [ ] Create [Feature]DTO
- [ ] Create [Feature]Service
- [ ] Register in AppServiceProvider

### HTTP Layer
- [ ] Create [Feature]Controller
- [ ] Create [Feature]Request (validation)
- [ ] Create [Feature]Resource (API)

### Authorization
- [ ] Create [Feature]Policy
- [ ] Register in AuthServiceProvider
```

---

## File Size Estimation

### Target: every file within `FUSE_SOLID_MAX_LINES`

| Component | Responsibility |
| --- | --- |
| Controller | HTTP in/out only, delegates to a service |
| Model | Relations, casts, scopes |
| Service | One business capability |
| FormRequest | Validation rules for one request |
| Resource | One response shape |
| Migration | One schema change |
| Policy | Authorization for one model |

### If Exceeds Limit

```text
Controller over the ceiling -> Split by resource
Service over the ceiling    -> Extract sub-services
Model over the ceiling      -> Extract traits
```

---

## Artisan Generation Commands

### Create All Components

```bash
# Migration
php artisan make:migration create_posts_table

# Model with all options
php artisan make:model Post -mfsc
# -m migration, -f factory, -s seeder, -c controller

# Controller types
php artisan make:controller PostController --api
php artisan make:controller PostController --invokable

# Request & Resource
php artisan make:request StorePostRequest
php artisan make:resource PostResource

# Policy
php artisan make:policy PostPolicy --model=Post

# Service (manual or custom command)
# app/Services/PostService.php
```

---

## Planning Checklist

### Database Design

```text
[ ] Table schema defined
[ ] Foreign keys planned
[ ] Indexes identified
[ ] Soft deletes needed?
[ ] Timestamps needed?
```

### API Design

```text
[ ] Endpoints defined (RESTful)
[ ] Request validation rules
[ ] Response structure (Resource)
[ ] Status codes mapped
[ ] Error responses planned
```

### Authorization

```text
[ ] Who can create?
[ ] Who can read?
[ ] Who can update?
[ ] Who can delete?
[ ] Special permissions?
```

---

## Example Plan

### Feature: Blog Posts API

```markdown
### Phase 1: Tests first (RED)
- [ ] PostControllerTest (CRUD operations)
- [ ] PostServiceTest (business logic)

### Phase 2: Database
- [ ] Migration: posts table
  - id, user_id, title, slug, content, status, published_at
- [ ] Model: Post with User relation

### Phase 3: Business Logic
- [ ] CreatePostDTO (title, content, status)
- [ ] PostService (create, update, publish)

### Phase 4: HTTP Layer
- [ ] PostController (index, store, show, update, destroy)
- [ ] StorePostRequest (title required, content required)
- [ ] UpdatePostRequest (title optional, content optional)
- [ ] PostResource (id, title, author, created_at)

### Phase 5: Authorization
- [ ] PostPolicy (create, update, delete)

Estimated files: 10
Estimated lines: ~400 total
```

---

## SOLID Considerations

### Single Responsibility

```text
Controller: HTTP only
Service: Business logic only
Repository: Data access only
DTO: Data transfer only
```

### Interface Segregation

```text
Split large interfaces:
- UserReadRepositoryInterface
- UserWriteRepositoryInterface
```

---

## Validation Checklist

```text
[ ] All components identified
[ ] File sizes estimated within `FUSE_SOLID_MAX_LINES`
[ ] Artisan commands listed
[ ] Dependencies mapped
[ ] Test coverage planned
[ ] SOLID principles considered
```

---

## Task Phase (harness-managed)

Phase: `features-plan`. `.claude/apex/task.json` is read-only for agents and the lead: the harness maintains it (TaskCreate/TaskUpdate PostToolUse sync) and protects `.claude/apex/`, so never create or write anything there. When task tools are loaded, move the task with `TaskUpdate`; otherwise state the phase in your REPORT and keep tracking in the agents' REPORTs and `docs/decisions/`.

---

## Next Phase

Proceed to `07-add-test.md` (write the failing test, RED)

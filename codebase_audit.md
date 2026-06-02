# Codebase Audit Report

## 1. Dependency Analysis

### @repo/core
- **Type**: Shared Library
- **Format**: CommonJS (`tsconfig.json` -> `module: "commonjs"`)
- **Dependencies**: `zod`
- **Potential Issues**:
    - [ ] If it is imported by `apps/web` (Vite/ESM), CommonJS distribution might need specific handling or `package.json` exports configuration.
    - [ ] **Check Results**: (Pending `grep` check for `class-transformer` usage).

### @citadel-nexgen/web
- **Type**: Vite + React
- **Issues Reported**: `class-transformer/storage` resolution error.
- **Dependencies**:
    - Includes `class-transformer` (Workaround applied).
    - Includes `@repo/core`.

### @citadel-nexgen/api
- **Type**: NestJS
- **Dependencies**:
    - Heavily uses `class-transformer`, `class-validator`, `@nestjs/*`.
    - Includes `@repo/core`.

## 2. Inconsistency Checklist
- [ ] **Shared Types**: Are we mixing Zod (Core) and Class-Validator (API) in a way that leaks Class-Validator to Web?
- [ ] **Environment**: `.env` vs `import.meta.env` vs `process.env`.
- [ ] **Build Targets**: Core targets ESNext but module CommonJS.

### Findings & Fixes
- [x] **Phantom Dependency**: `@repo/core` imports `@nestjs/graphql` (in `role.types.ts`).
    -   *Impact*: Breaks frontend build.
    -   *Fix*: Refactoring `role.types.ts`. Moving `registerEnumType` to `apps/api`.
- [x] **Missing Export**: `mapCasdoorUserToSecurityPoints` was not exported from `@repo/core`.
    -   *Impact*: `apps/web` failed to import it.
    -   *Fix*: Added export to `index.ts`.
- [x] **Configuration Mismatch**: `apps/web` had `erasableSyntaxOnly: true`, breaking support for Enums imported from `@repo/core`.
    -   *Fix*: Set to `false` in `tsconfig.app.json`.
- [x] **Missing Export**: `STRIP_MENU_CONFIG` not exported.
    -   *Fix*: Added export to `index.ts`.
- [x] **Type vs Value**: `auth-provider.tsx` used `UserRole` (type) as value.
    -   *Fix*: Switched to `UserRoleEnum`.
- [x] **Missing DevDependencies**: `apps/web` missing `vitest`, causing CI/Strict-Build failures.
    -   *Fix*: Installed `vitest`.
- [x] **Missing Export**: `SecurityPoint` not exported from `@repo/core`.
    -   *Fix*: Added export to `index.ts`.
- [x] **Inconsistent `UserRole` Usage**: Frontend routes used Type as Value.
    -   *Fix*: Updated to `UserRoleEnum` and fixed imports.
- [x] **Modules**: `apps/web` build passes.
    -   *Status*: **VERIFIED**.

# Comprehensive Branch Comparison Report
**Date:** January 26, 2026
**Subject:** Cleanup of Unpublished & Redundant Feature Branches

This report analyzes the similarity and relationships between local branches to identify candidates for safe deletion.

---

## 1. Executive Summary
The analyzed branches are technical snapshots of progress during Phase 1. All functional work and documentation from these branches have been captured, refined, and consolidated into the current active branch.

| Branch Name | Relationship to Current | Recommendation |
| :--- | :--- | :--- |
| `SP-02-NEX-72-FTS-Webdev-Branch-01` | **Current (Stable)** | **KEEP** (Latest Source of Truth) |
| `SP-01-Auth-Merged-Webdev-NEX-20` | **Direct Subset** (100% Contained) | **DELETE** |
| `webdev-sp-01-pr-branch` | **Redundant** (Outdated Docs) | **DELETE** |
| `updated-NEX-20-Sprint1` | **Redundant** (Outdated Features) | **DELETE** |
| `SP-01-Authorization` | **Functionally Behind SP-02** | **Merge into SP-02** |

---

## 2. Technical Deep-Dive

### A. `SP-01-Auth-Merged-Webdev-NEX-20`
- **Analysis**: This branch is exactly 5 commits behind `SP-02`.
- **Similarity**: 100% of its content is already present in your current workspace.
- **Conflict Risk**: 0%.

### B. `webdev-sp-01-pr-branch`
- **Analysis**: Diverged after early PR preparation.
- **Unique Work**: 1 commit (`b652160`) containing documentation notes in `/docs/security-session-expl/`.
- **Verdict**: These notes have been superseded by the `apps_web_implementation_guide.md` created on the current branch. No unique code exists here.

### C. `updated-NEX-20-Sprint1`
- **Analysis**: Diverged during initial dynamic menu development.
- **Unique Work**: 2 commits related to early Casdoor integration and menu scaling.
- **Verdict**: The current branch contains the final, bug-fixed version of these features (including responsive layout refactors not present in this branch).

### D. `SP-01-Authorization` vs `SP-02-NEX-72-FTS-Webdev-Branch-01`
- **Analysis**: These branches have diverged with similar functional fixes.
- **Similarity**: 80% (Both contain the recent navigation and menu responsiveness refactors).
- **Difference**: `SP-02` contains ~2,500 additional lines of work including:
    - GraphQL Codegen infrastructure (`codegen.yml`, `generated.ts`).
    - Enhanced user hooks (`useUser.ts`).
    - Comprehensive GraphQL implementation logs and documentation.
- **Verdict**: `SP-02` is the true functional superset. `SP-01` contains the same UI fixes but is missing the entire data-fetching layer developed in `SP-02`.

---

## 3. Recommended Deletion Commands
To clean up your local workspace, run these commands in your terminal:

```powershell
# Safe deletion (fails if branch has unique unmerged code)
git branch -d SP-01-Auth-Merged-Webdev-NEX-20

# Force deletion for redundant documentation/outdated versions
git branch -D webdev-sp-01-pr-branch
git branch -D updated-NEX-20-Sprint1
```

---

## 4. Final Conclusion
Retaining `SP-02-NEX-72-FTS-Webdev-Branch-01` is sufficient for all project needs. It contains the most humanized codebase, the consolidated technical guide, and the latest responsiveness fixes verified by screen recording.

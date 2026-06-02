# Branch Comparison Report: `Current` vs `dev`

This report analyzes the technical differences, merge feasibility, and quality of the changes between your current branch (`NEX-PR-PO-26-Webdev`) and the base `dev` branch.

## 1. Merge Conflict Risk: **LOW (0 Conflicts)**
The good news is that **`dev` has not moved** since your current branch was created. 
- **Commits ahead**: `Current` is exactly **119 commits** ahead of `dev`.
- **Commits behind**: `Current` is **0 commits** behind `dev`.
> [!NOTE]
> Since `dev` is an exact ancestor of your current branch, a merge into `dev` will be a "Fast-Forward" merge. There are **zero** physical merge conflicts to resolve.

## 2. API Differences (`apps/api`)
The API differences are targeted and functional. Here are the key areas:

| Component | Changes in Current Branch |
| :--- | :--- |
| **Auth** | Added `UserGraphQl` support and exposed the `users` query to allow filtering by "Who" in the frontend. |
| **PO Service** | Fixed critical relational update bugs where Manager/Supplier/Program IDs were being ignored during updates. |
| **Order Lines** | Added schema and DTO support for manual line item ID management (required for sequential saving). |
| **Parts** | Restored the `price` and `totalPrice` fields to the GQL schema to support financial calculations. |

## 3. Comparison of Branches

### `dev` Branch (The Base)
- **Pros**: Clean, Minimal, Stable structure.
- **Cons**: The PO module is essentially broken in this branch—it lacks the sequential save logic, cannot update relational fields correctly, and has no UI locking.
- **Quality**: Industry standard "starter" state, but not "production ready."

### `NEX-PR-PO-26-Webdev` (The Current)
- **Pros**: **Feature Complete**. It includes the robust sequential saving logic, fixed UUID handle, UI-wide locking for issued orders, and the enhanced search logic.
- **Cons**: Contains a lot of "Untracked" or "Temporary" files (research logs, PDF analysis, etc.) that should be cleaned up before a final merge.
- **Quality**: High logic complexity. It reflects real-world business requirements (locking orders, syncing nested relations).

## 4. Summary Verdict
Merging now is the best time because there are no conflicts. The "quality" of your current branch is significantly higher in terms of **business value** because it actually works for a full Purchase Order lifecycle (Create -> Maintain -> Issue).

**Recommendation**: 
1. Delete the `tmp/` and research files manually before the PR.
2. Merge `Current` into `dev` to establish a new, functional baseline.

# Discovered Issues: Replenishment & PO

Following the recent fixes and user feedback, here is the updated list of work:

## Work in Progress

### Purchase Order List / Maintenance Cleanup
- [x] **Remove Placeholders**: Deleted "Duplicate", "Print", "Delete" (from menu), and "Export" actions as they were console-log placeholders.
- [x] **Consolidate Issuing**: Issue PO and Email PO are the same process in this MVP (Issuing sends the email). Removed redundant "Email PO" placeholder.

### Extended Search
- [x] **Extended Search**: The search currently covers Order#, Supplier, Branch, Status, and Who. Added `PO Ref` and `Product Codes` from the order lines.

## Future MVP Enhancements (Postponed)
- [ ] **Date Range Filtering**: Adding a Date Range filter for the `Created Date`.
- [ ] **PDF/Excel Export**: Integration with document generation utilities.

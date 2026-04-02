# Project Context

## Project Goal

This repo is an asset management frontend based on Umi Max and Ant Design Pro.
The current target is a clean, professional interface that supports:

- Asset management
- Borrow request workflow
- Repair request workflow
- Role-based login and permissions

## Current Role Design

Two login modes are expected and already planned in the current implementation direction:

### Admin

- Full access to asset management
- Full access to borrow approval workflow
- Full access to repair handling workflow
- Access to department management
- Access to charts/statistics
- Access to system management pages

### Normal User

- Can log in as a regular user
- Can submit borrow requests
- Can submit repair requests
- Can view only their own related records
- Cannot approve borrow requests
- Cannot mark returns
- Cannot resolve repair orders
- Cannot access admin/system pages

## Demo Login Accounts

- Admin: `admin / admin123`
- User: `user / user123`

## Important Route Expectations

- `/welcome`: role-based dashboard
- `/base/asset`: admin-only asset workspace
- `/base/borrow`: admin sees all and can approve; user sees own requests only
- `/base/repair`: admin sees all and can process; user sees own requests only
- `/base/charts`: admin-only statistics page
- `/system/*`: admin-only

## Key Files

- `src/services/api/authentication.ts`
  Handles role login, demo accounts, and local auth persistence.

- `src/access.ts`
  Central route permission gate.

- `src/app.tsx`
  App shell and login redirect integration.

- `config/routes.ts`
  Route-level access control and page entry binding.

- `src/components/AppShell/RoleAppShell.tsx`
  Layout shell that should react to current user role.

## Data Layer Direction

The frontend currently uses local storage for demo data persistence.
Relevant storage keys:

- `fixed_asset_management_assets`
- `fixed_asset_management_borrows`
- `fixed_asset_management_repairs`
- `asset_management_current_user`

## UI Direction

Visual target:

- Simple
- Clean
- Spacious
- Enterprise-like
- Avoid cluttered dashboard styling

## Current Risks / Notes

- The repo contains some old files with encoding/garbled text issues.
- There are overlapping old/new page files in parts of the project.
- Full `tsc` is currently blocked by an existing dependency typing issue in `@ant-design/pro-form`, not just by business code.
- When continuing work, prefer the newer role-based flow and newer shell/pages over older placeholder implementations.

## Recommended Next-Step Priority

1. Keep role-based login and access control as the source of truth.
2. Continue cleaning old placeholder pages or route targets if they conflict.
3. Consolidate duplicated asset/borrow/repair implementations.
4. If needed, fix dependency/type compatibility separately from business feature work.

# Task 001: Architecture and Product Spec

## Identity
**Fast Connection** is an instant identity module.
- **Goal**: Reduce friction (2.22s to 3.33s entry).
- **Security**: Device-bound, privacy-first, server-authoritative for rights.
- **Evolution**: Identity starts as pseudonymous, then upgrades to Google.

## Architecture
- `src/core/`: Interfaces, contracts, identity generation, crypto helpers.
- `src/server/`: Express BFF, session management, identity verification, database adapters.
- `src/client/`: Web SDK to interact with the server.
- `src/ui/`: React components and hooks for the fast-connection flow.

## Core Data Models
- Identity (Pseudonym, IDs)
- Device Binding (Keys, Fingerprints)
- Sessions (BFF, Cookies)
- Space/Membership (Roles, Permissions)

## Status
- [x] Metadata updated
- [x] Core contracts defined
- [x] Database schema (minimal)
- [x] Identity generator logic
- [x] Device binding logic
- [x] BFF session adapter
- [x] Google Upgrade Provider (V1)
- [x] Device Challenge & Reconnect

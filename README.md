# ERP App (Flutter + Node.js + MongoDB + Firebase)

Standalone ERP platform with core cycles:
- P2P (Procure to Pay)
- O2C (Order to Cash)
- Inventory Management
- Purchasing
- Order Management
- Manufacturing
- Live Search across ERP documents

## Tech Stack
- Frontend: Flutter
- Backend: Node.js + Express
- Database: MongoDB
- Cloud sync: Firebase Firestore mirroring
- DevOps: Docker, Docker Compose, GitHub Actions CI

## Monorepo Structure
- `backend/`: ERP API server
- `flutter_erp/`: Flutter client app shell
- `.github/workflows/ci.yml`: CI pipeline

## Quick Start
1. Copy env file:
   - `cp backend/.env.example backend/.env`
2. Start services:
   - `docker compose up --build`
3. Seed default ERP admin:
   - `cd backend && npm run seed:admin`
4. API base URL:
   - `http://localhost:7000/api`
5. Health check:
   - `http://localhost:7000/health`

## Main API Modules
- `/api/auth`
- `/api/master` (suppliers, customers, items, BOM)
- `/api/p2p` (PR/PO/GR/AP invoice)
- `/api/o2c` (sales order/delivery/AR invoice)
- `/api/inventory` (stock and movements)
- `/api/manufacturing` (work orders)
- `/api/search/live?q=...`

## Notes
- Firebase mirroring is optional and non-blocking. If Firebase is not configured, MongoDB remains source of truth.
- This scaffold is production-oriented architecture, with room for custom business rules and approvals.

## Default Admin Credentials
- Email: `admin@erp.com`
- Password: `Admin@123456`

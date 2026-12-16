# FoodFlow – Simple Food Ordering Application

FoodFlow is a simple full-stack food ordering demo. It uses React for the website, Node.js/Express for the backend, and a JSON file for persistent demo data.

## Simple technology stack

- Frontend: React + Vite
- Backend: Node.js + Express
- Storage: `backend/data/store.json`
- AI chatbot: Groq API (optional; menu suggestions still work without a key)

**No Docker, Oracle Database, SQL scripts, database setup, or database server is required.**

## Run on Windows
1. Install Node.js LTS.
2. Extract into a new folder and copy your old `backend\.env` into `backend`.
3. Double-click `start.bat` and open http://localhost:5173

## Logins
| Role | Page | Demo account (password `1234`) |
|---|---|---|
| Customer | /login/customer | customer@foodflow.demo |
| Restaurant | /login/restaurant | restaurant1@foodflow.demo to restaurant10@foodflow.demo |
| Delivery | /login/delivery | delivery@foodflow.demo |
| Admin | /login/admin | admin@foodflow.demo |

New restaurant and delivery accounts stay pending until the admin approves them.
Licence checks are format checks only; nothing is verified with a government service.

## Google sign-in (customers, optional)
1. In Google Cloud Console, create an OAuth Client ID of type "Web application".
2. Add `http://localhost` and `http://localhost:5173` as authorised JavaScript origins.
3. Put `GOOGLE_CLIENT_ID=your-id` in `backend\.env` and restart.

## Maps and data
MapLibre with OpenFreeMap tiles (no key). Road routes come from the public OSRM server.
Data is stored in `backend/data/store.json`. The bigger menu is added to it automatically once.
Bill rates are in `backend/src/lib/pricing.js`; check them with `npm test` in `backend`.
Payments and rider movement are simulated.

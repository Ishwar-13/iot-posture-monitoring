# Run Guide — IoT Posture Monitoring System

## 1. Required System Tools & Runtime
- **Node.js** (`>= 18.x`) and **npm**
  - Arch Linux: `sudo pacman -S nodejs npm`
  - Ubuntu/Debian: `sudo apt install nodejs npm`
- **MongoDB** *(Optional — the backend automatically falls back to in-memory storage if MongoDB is not running)*

## 2. Libraries & Packages Needed

### Backend (`backend/package.json`)
- `express` (`^4.19.2`) — REST API server
- `socket.io` (`^4.7.5`) — Real-time WebSocket communication
- `mongoose` (`^8.3.2`) — MongoDB ODM
- `cors` (`^2.8.5`) — Cross-origin support
- `dotenv` (`^16.4.5`) — Environment variables
- `jsonwebtoken` (`^9.0.2`) — Auth token signing
- `nodemon` (`^3.1.0`, dev) — Auto-reload during development

### Frontend (`frontend/package.json`)
- `react`, `react-dom` (`^18.2.0`)
- `socket.io-client` (`^4.7.5`)
- `three` (`^0.163.0`), `@react-three/fiber` (`^8.16.2`), `@react-three/drei` (`^9.105.6`) — 3D posture model
- `recharts` (`^2.12.6`) — Live score & angle charts
- `lucide-react` (`^0.373.0`) — UI icons
- `vite` (`^5.2.0`), `tailwindcss` (`^3.4.3`), `postcss`, `autoprefixer`

---

## 3. Commands to Install & Run

### Terminal 1 — Start the Backend
```bash
cd backend
cp .env.example .env   # Optional: edit MONGO_URI or JWT_SECRET
npm install
npm start              # Or: npm run dev
```
Backend runs at `http://localhost:5000` (health check: `http://localhost:5000/api/health`).

### Terminal 2 — Start the Frontend
```bash
cd frontend
npm install
npm run dev
```
Open the Vite URL shown in the terminal (usually `http://localhost:5173`).

### Terminal 3 — Simulate Sensor Data (Optional, without ESP32 hardware)
```bash
cd backend
node simulate.js
```

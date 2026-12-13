# IoT Posture Monitoring System

This project contains the backend and frontend code for the IoT Posture Monitoring System.

## Project Structure
- `/backend`: Node.js, Express, Socket.IO, MongoDB backend.
- `/frontend`: React, Vite, Tailwind CSS, Three.js, Recharts frontend.

## Setup Instructions

### Prerequisites
1. **Node.js & npm**: You must have Node.js installed to run this project. Download it from [nodejs.org](https://nodejs.org/).
2. **MongoDB**: Make sure you have a local MongoDB server running or provide a cloud connection string.

### 1. Backend Setup
1. Open a terminal and navigate to the `backend` folder:
   ```bash
   cd backend
   ```
2. Install the dependencies:
   ```bash
   npm install
   ```
3. Start the backend server:
   ```bash
   npm run dev
   ```
   *The backend will run on `http://localhost:5000`.*

### 2. Frontend Setup
1. Open a new terminal and navigate to the `frontend` folder:
   ```bash
   cd frontend
   ```
2. Install the dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
   *The frontend will typically run on `http://localhost:5173`. Open this URL in your browser.*

## Features Implemented
- **Backend**: Express API, MongoDB via Mongoose, Custom Moving Average Filter and posture logic, and real-time Socket.io endpoints.
- **Frontend**: Vite + React, Tailwind CSS styling, Glassmorphic UI design, 3D Posture Model visualization using Three.js, and Live history charts using Recharts.

import React, { useState, useEffect } from 'react';
import { io } from 'socket.io-client';
import Dashboard from './components/Dashboard';

// In a real app, this would point to your backend server URL
const SOCKET_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

function App() {
  const [socket, setSocket] = useState(null);
  const [postureData, setPostureData] = useState({
    pitch: 0,
    roll: 0,
    status: 'Unknown',
    score: 100,
    sensorData: { ax: 0, ay: 0, az: 0, flex1: 0, flex2: 0 }
  });
  const [history, setHistory] = useState([]);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    fetch(`${SOCKET_URL}/api/history`)
      .then(res => (res.ok ? res.json() : []))
      .then(items => {
        if (Array.isArray(items) && items.length > 0) {
          const formatted = [...items].reverse().map(item => ({
            sensorData: item.sensorData || {},
            pitch: 0,
            roll: 0,
            status: item.postureStatus || 'Unknown',
            score: item.score ?? 100,
            timestamp: item.timestamp
          }));
          setHistory(formatted);
        }
      })
      .catch(() => {});

    const newSocket = io(SOCKET_URL);
    setSocket(newSocket);

    newSocket.on('connect', () => setIsConnected(true));
    newSocket.on('disconnect', () => setIsConnected(false));

    newSocket.on('postureUpdate', (data) => {
      setPostureData(data);
      setHistory(prev => {
        const newHistory = [...prev, data];
        if (newHistory.length > 50) newHistory.shift(); // Keep last 50 data points
        return newHistory;
      });
    });

    return () => newSocket.close();
  }, []);

  return (
    <div className="min-h-screen w-full bg-[#0B0F19] text-white p-6">
      <header className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-emerald-400">
            IoT Posture System
          </h1>
          <p className="text-gray-400 mt-1">Real-time posture monitoring and analysis</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-4 py-2 rounded-full glass-panel">
            <div className={`w-3 h-3 rounded-full ${isConnected ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'}`}></div>
            <span className="text-sm font-medium">{isConnected ? 'System Live' : 'Disconnected'}</span>
          </div>
        </div>
      </header>

      <main>
        <Dashboard currentData={postureData} history={history} />
      </main>
    </div>
  );
}

export default App;

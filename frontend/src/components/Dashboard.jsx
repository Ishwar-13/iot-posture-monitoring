import React from 'react';
import { Activity, ShieldCheck, AlertTriangle } from 'lucide-react';
import PostureModel from './PostureModel';
import Charts from './Charts';

const Dashboard = ({ currentData, history }) => {
  const { status = 'Unknown', score = 100, pitch = 0, roll = 0 } = currentData || {};

  const getStatusColor = (status) => {
    switch (status) {
      case 'Good': return 'text-emerald-400';
      case 'Slouching': return 'text-yellow-400';
      case 'Leaning Forward': return 'text-orange-400';
      case 'Leaning Backward': return 'text-orange-400';
      case 'Leaning Sideways': return 'text-orange-400';
      default: return 'text-red-400';
    }
  };

  const StatusIcon = status === 'Good' ? ShieldCheck : AlertTriangle;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Left Column - Stats & Status */}
      <div className="flex flex-col gap-6 lg:col-span-1">
        
        {/* Posture Score Card */}
        <div className="glass-panel p-6 flex flex-col items-center justify-center relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
          <h2 className="text-lg text-gray-400 font-medium mb-2">Overall Score</h2>
          <div className="relative w-40 h-40 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="45" fill="none" stroke="#1E293B" strokeWidth="8" />
              <circle 
                cx="50" cy="50" r="45" fill="none" 
                stroke="url(#gradient)" strokeWidth="8"
                strokeDasharray={`${score * 2.83} 283`}
                strokeLinecap="round"
                className="transition-all duration-1000 ease-out"
              />
              <defs>
                <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#3B82F6" />
                  <stop offset="100%" stopColor="#10B981" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute flex flex-col items-center">
              <span className="text-4xl font-bold">{Math.round(score)}</span>
              <span className="text-xs text-gray-400">/ 100</span>
            </div>
          </div>
        </div>

        {/* Current Status Card */}
        <div className="glass-panel p-6">
          <div className="flex items-center gap-3 mb-4">
            <Activity className="w-5 h-5 text-blue-400" />
            <h2 className="text-lg font-medium">Current Status</h2>
          </div>
          <div className="flex items-center gap-4 mb-6">
            <div className={`p-4 rounded-xl bg-gray-800/50 border border-gray-700 ${getStatusColor(status)}`}>
              <StatusIcon className="w-8 h-8" />
            </div>
            <div>
              <p className="text-sm text-gray-400">Diagnosis</p>
              <p className={`text-xl font-bold ${getStatusColor(status)}`}>{status}</p>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-gray-800/30 rounded-lg p-3 border border-gray-700/50">
              <p className="text-xs text-gray-400 mb-1">Pitch Angle</p>
              <p className="text-lg font-semibold">{Number(pitch || 0).toFixed(1)}°</p>
            </div>
            <div className="bg-gray-800/30 rounded-lg p-3 border border-gray-700/50">
              <p className="text-xs text-gray-400 mb-1">Roll Angle</p>
              <p className="text-lg font-semibold">{Number(roll || 0).toFixed(1)}°</p>
            </div>
          </div>
        </div>

      </div>

      {/* Middle Column - 3D Model Visualization */}
      <div className="glass-panel lg:col-span-1 min-h-[400px] relative overflow-hidden flex flex-col">
        <div className="p-4 border-b border-white/5 z-10 bg-card/50 backdrop-blur-sm">
          <h2 className="text-lg font-medium flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></div>
            Live Posture 3D
          </h2>
        </div>
        <div className="flex-1 w-full relative">
          <PostureModel pitch={pitch} roll={roll} />
        </div>
      </div>

      {/* Right Column - Charts */}
      <div className="glass-panel lg:col-span-1 p-6 flex flex-col gap-4">
        <h2 className="text-lg font-medium mb-2">Trend Analysis</h2>
        <div className="flex-1 min-h-[300px]">
          <Charts data={history} />
        </div>
      </div>

    </div>
  );
};

export default Dashboard;

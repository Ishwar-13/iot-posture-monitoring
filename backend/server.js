const express = require('express');
const http = require('http');
const mongoose = require('mongoose');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const { Server } = require('socket.io');
require('dotenv').config();

const PostureData = require('./models/PostureData');
const { MovingAverageFilter, calculatePosture } = require('./utils/postureLogic');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

app.use(cors());
app.use(express.json());

// MongoDB Connection (with graceful in-memory fallback if MongoDB is not running)
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/iot-posture';
let isMongoConnected = false;
const inMemoryHistory = [];

mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 3000 })
  .then(() => {
    isMongoConnected = true;
    console.log('MongoDB Connected');
  })
  .catch(err => {
    isMongoConnected = false;
    console.warn('MongoDB not available, using in-memory history fallback:', err.message);
  });

mongoose.connection.on('disconnected', () => {
  isMongoConnected = false;
});

// Filters for each sensor axis
const filters = {
  ax: new MovingAverageFilter(5),
  ay: new MovingAverageFilter(5),
  az: new MovingAverageFilter(5),
  flex1: new MovingAverageFilter(3),
  flex2: new MovingAverageFilter(3)
};

async function processAndBroadcastSensorData(rawData) {
  if (!rawData || typeof rawData !== 'object') {
    throw new Error('Invalid sensor data payload');
  }

  const toNum = (val) => {
    const n = Number(val ?? 0);
    return Number.isFinite(n) ? n : 0;
  };

  // 1. Data Processing with Moving Average Filter
  const smoothedData = {
    ax: filters.ax.next(toNum(rawData.ax)),
    ay: filters.ay.next(toNum(rawData.ay)),
    az: filters.az.next(toNum(rawData.az)),
    gx: toNum(rawData.gx),
    gy: toNum(rawData.gy),
    gz: toNum(rawData.gz),
    flex1: filters.flex1.next(toNum(rawData.flex1)),
    flex2: filters.flex2.next(toNum(rawData.flex2))
  };

  // 2. Posture calculation and error detection
  const { pitch, roll, status, score } = calculatePosture(smoothedData);
  const timestamp = new Date();

  const entryPayload = {
    userId: rawData.userId || 'user_1',
    sensorData: smoothedData,
    postureStatus: status,
    score,
    timestamp
  };

  // 3. Save to MongoDB if connected, else keep in-memory history
  if (isMongoConnected) {
    const newEntry = new PostureData(entryPayload);
    await newEntry.save();
  } else {
    inMemoryHistory.unshift(entryPayload);
    if (inMemoryHistory.length > 50) {
      inMemoryHistory.pop();
    }
  }

  const updatePayload = {
    sensorData: smoothedData,
    pitch,
    roll,
    status,
    score,
    timestamp
  };

  // 4. Emit processed data to frontend client
  io.emit('postureUpdate', updatePayload);
  return updatePayload;
}

// Real-time Communication (Socket.IO)
io.on('connection', (socket) => {
  console.log('A user/device connected:', socket.id);

  // Expecting data from IoT device (ESP32/Arduino)
  socket.on('sensorData', async (data) => {
    try {
      await processAndBroadcastSensorData(data);
    } catch (error) {
      console.error('Error processing sensor data:', error);
      socket.emit('error', 'Failed to process data');
    }
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

// Basic API Routes
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    storage: isMongoConnected ? 'mongodb' : 'in-memory'
  });
});

app.post('/api/sensor', async (req, res) => {
  try {
    const result = await processAndBroadcastSensorData(req.body);
    res.status(200).json(result);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.get('/api/history', async (req, res) => {
  try {
    if (isMongoConnected) {
      const data = await PostureData.find().sort({ timestamp: -1 }).limit(50);
      return res.json(data);
    }
    return res.json(inMemoryHistory);
  } catch (error) {
    res.status(500).json({ error: 'Server error fetching history' });
  }
});

// JWT Authentication
app.post('/api/login', (req, res) => {
  const { username, password } = req.body || {};
  const expectedUser = process.env.DEMO_USER || 'admin';
  const expectedPass = process.env.DEMO_PASS || 'admin123';

  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required' });
  }
  if (username !== expectedUser || password !== expectedPass) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  const token = jwt.sign(
    { id: username },
    process.env.JWT_SECRET || 'dev_jwt_secret_change_me',
    { expiresIn: '1h' }
  );
  res.json({ token });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Backend server running on port ${PORT}`);
});

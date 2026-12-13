const express = require('express');
const http = require('http');
const mongoose = require('mongoose');
const cors = require('cors');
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

// MongoDB Connection
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/iot-posture';
mongoose.connect(MONGO_URI)
  .then(() => console.log('MongoDB Connected'))
  .catch(err => console.error('MongoDB connection error:', err));

// Filters for each sensor axis
const filters = {
  ax: new MovingAverageFilter(5),
  ay: new MovingAverageFilter(5),
  az: new MovingAverageFilter(5),
  flex1: new MovingAverageFilter(3),
  flex2: new MovingAverageFilter(3)
};

// Real-time Communication (Socket.IO)
io.on('connection', (socket) => {
  console.log('A user/device connected:', socket.id);

  // Expecting data from IoT device (ESP32/Arduino)
  socket.on('sensorData', async (data) => {
    try {
      // 1. Data Processing with Moving Average Filter
      const smoothedData = {
        ax: filters.ax.next(data.ax || 0),
        ay: filters.ay.next(data.ay || 0),
        az: filters.az.next(data.az || 0),
        gx: data.gx || 0,
        gy: data.gy || 0,
        gz: data.gz || 0,
        flex1: filters.flex1.next(data.flex1 || 0),
        flex2: filters.flex2.next(data.flex2 || 0)
      };

      // 2. Posture calculation and error detection
      const { pitch, roll, status, score } = calculatePosture(smoothedData);

      // 3. Save to database
      const newEntry = new PostureData({
        userId: 'user_1', // Can be dynamic with JWT
        sensorData: smoothedData,
        postureStatus: status,
        score: score
      });
      await newEntry.save();

      // 4. Emit processed data to frontend client
      io.emit('postureUpdate', {
        sensorData: smoothedData,
        pitch,
        roll,
        status,
        score,
        timestamp: newEntry.timestamp
      });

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
app.get('/api/history', async (req, res) => {
  try {
    const data = await PostureData.find().sort({ timestamp: -1 }).limit(50);
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'Server error fetching history' });
  }
});

// JWT Authentication placeholder
app.post('/api/login', (req, res) => {
  // Implement actual user validation here
  const token = require('jsonwebtoken').sign({ id: 'user_1' }, process.env.JWT_SECRET || 'secret_key', { expiresIn: '1h' });
  res.json({ token });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Backend server running on port ${PORT}`);
});

const mongoose = require('mongoose');

const postureDataSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
    default: 'user_1'
  },
  sensorData: {
    ax: Number,
    ay: Number,
    az: Number,
    gx: Number,
    gy: Number,
    gz: Number,
    flex1: Number,
    flex2: Number
  },
  postureStatus: {
    type: String,
    enum: ['Good', 'Slouching', 'Leaning Forward', 'Leaning Backward', 'Leaning Sideways', 'Unknown', 'Error'],
    default: 'Unknown'
  },
  score: {
    type: Number,
    default: 100
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('PostureData', postureDataSchema);

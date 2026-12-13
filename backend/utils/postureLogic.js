// Moving Average Filter Implementation
class MovingAverageFilter {
  constructor(windowSize) {
    this.windowSize = windowSize;
    this.buffer = [];
  }

  next(val) {
    this.buffer.push(val);
    if (this.buffer.length > this.windowSize) {
      this.buffer.shift();
    }
    const sum = this.buffer.reduce((a, b) => a + b, 0);
    return sum / this.buffer.length;
  }
}

// Calculate Posture based on sensor data
// This is custom logic based on accelerometer, gyroscope, and flex sensors
const calculatePosture = (sensorData) => {
  const { ax, ay, az, flex1, flex2 } = sensorData;
  
  // Calculate pitch and roll
  const pitch = Math.atan2(ay, Math.sqrt(ax * ax + az * az)) * 180 / Math.PI;
  const roll = Math.atan2(-ax, az) * 180 / Math.PI;

  let status = 'Good';
  let score = 100;

  // Basic thresholds for posture detection
  if (pitch > 30 || flex1 > 60) {
    status = 'Slouching';
    score -= 30;
  } else if (pitch < -20) {
    status = 'Leaning Backward';
    score -= 20;
  } else if (roll > 20 || roll < -20) {
    status = 'Leaning Sideways';
    score -= 20;
  }

  if (flex2 > 70) {
    score -= 10; // Neck strain
  }

  // Error detection
  if (isNaN(pitch) || isNaN(roll) || !sensorData) {
    status = 'Error';
    score = 0;
  }

  return {
    pitch,
    roll,
    status,
    score: Math.max(0, score) // Keep score between 0 and 100
  };
};

module.exports = {
  MovingAverageFilter,
  calculatePosture
};

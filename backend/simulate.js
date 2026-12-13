// Simulates an ESP32/Arduino posture sensor streaming data to the backend HTTP endpoint.
const API_URL = process.env.API_URL || 'http://127.0.0.1:5000/api/sensor';

let t = 0;
console.log(`Streaming simulated posture sensor data to ${API_URL} ...`);

setInterval(async () => {
  // Oscillate pitch/roll/flex to demonstrate Good, Slouching, and Leaning Sideways states
  const ay = Math.sin(t * 0.25) * 0.65;
  const ax = Math.cos(t * 0.18) * 0.35;
  const az = 0.9;
  const flex1 = 35 + Math.sin(t * 0.3) * 35;
  const flex2 = 40 + Math.cos(t * 0.2) * 35;

  try {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ax, ay, az, gx: 0, gy: 0, gz: 0, flex1, flex2 })
    });
    const out = await res.json();
    console.log(`[t=${t}] status=${out.status} score=${out.score} pitch=${out.pitch?.toFixed(1)} roll=${out.roll?.toFixed(1)}`);
  } catch (err) {
    console.error('Failed to send simulated sensor reading (is backend running?):', err.message);
  }
  t += 1;
}, 1500);

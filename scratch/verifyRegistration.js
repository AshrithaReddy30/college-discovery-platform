// Using global fetch from Node.js

const API = 'http://localhost:5001/api/auth/register';
const payload = {
  name: 'Test User',
  email: 'testuser@example.com',
  password: 'password123'
};

(async () => {
  try {
    const res = await fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    console.log('Status:', res.status);
    console.log('Response:', JSON.stringify(data, null, 2));
  } catch (e) {
    console.error('Error:', e);
  }
})();

const jwt = require('jsonwebtoken');
const http = require('http');

const SECRET = '4f9a2b8e1c6d3f5g7h2j9k0l1m3n5p7q9r1s3t5v7w9x0y2z4a6b8c'; // from backend/.env
const token = jwt.sign({ id: '65f012345678901234567890', role: 'ADMIN' }, SECRET, { expiresIn: '1h' });

const options = {
  hostname: 'localhost',
  port: 5000,
  path: '/api/orders/active',
  method: 'GET',
  headers: {
    'Authorization': `Bearer ${token}`
  }
};

const req = http.request(options, res => {
  let data = '';
  res.on('data', chunk => { data += chunk; });
  res.on('end', () => {
    console.log(`Status: ${res.statusCode}`);
    console.log(`Body: ${data}`);
  });
});

req.on('error', error => {
  console.error(error);
});

req.end();

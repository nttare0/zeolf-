const fetch = require('node-fetch').default;

async function testLogin() {
  const password = "zeolf12#8@3!6"; // Use one of the admin passwords
  const response = await fetch('http://localhost:3005/api/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ password }),
    credentials: 'include',
  });

  const data = await response.json();
  console.log('Response:', data);
}

testLogin();

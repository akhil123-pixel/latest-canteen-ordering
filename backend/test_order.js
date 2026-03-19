const axios = require('axios');
(async () => {
  try {
    // 1. register student
    let token = '';
    const regRes = await axios.post('http://localhost:5000/api/auth/register', {
      name: 'Test', rollNo: 'TEST_USER_' + Date.now(), password: 'password123'
    });
    token = regRes.data.data.token;
    
    // 2. get a menu item
    const menuRes = await axios.get('http://localhost:5000/api/menu');
    const item = menuRes.data.data.items[0];
    
    // 3. place order
    const orderRes = await axios.post('http://localhost:5000/api/orders', {
      items: [{ menuItemId: item._id, qty: 1 }],
      scheduledAt: null
    }, {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    console.log('SUCCESS:', orderRes.data);
  } catch (err) {
    if(err.response) {
       console.error('ERROR RESPONSE:', err.response.data);
    } else {
       console.error('ERROR:', err.message);
    }
  }
})();

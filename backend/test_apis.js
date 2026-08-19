const axios = require('axios');

const BASE_URL = 'http://localhost:5000/api';

async function testAPIs() {
  console.log('Testing APIs...');
  let passed = 0;
  let failed = 0;

  const expectError = async (method, url, status) => {
    try {
      if (method === 'get') await axios.get(url);
      else if (method === 'post') await axios.post(url, {});
      else if (method === 'put') await axios.put(url, {});
      else if (method === 'delete') await axios.delete(url);
      
      console.log(`❌ FAILED: ${method.toUpperCase()} ${url} should have returned ${status}`);
      failed++;
    } catch (error) {
      if (error.response && error.response.status === status) {
        console.log(`✅ PASSED: ${method.toUpperCase()} ${url} correctly returned ${status} (Protected)`);
        passed++;
      } else {
        console.log(`❌ FAILED: ${method.toUpperCase()} ${url} returned ${error.response?.status} instead of ${status}`);
        failed++;
      }
    }
  };

  const expectSuccess = async (method, url, expectedStatus = 200) => {
    try {
      let res;
      if (method === 'get') res = await axios.get(url);
      
      if (res.status === expectedStatus) {
        console.log(`✅ PASSED: ${method.toUpperCase()} ${url} returned ${res.status}`);
        passed++;
      } else {
        console.log(`❌ FAILED: ${method.toUpperCase()} ${url} returned ${res.status} instead of ${expectedStatus}`);
        failed++;
      }
    } catch (error) {
      console.log(`❌ FAILED: ${method.toUpperCase()} ${url} - Error: ${error.message}`);
      failed++;
    }
  };

  // Test Public routes
  await expectSuccess('get', `${BASE_URL}/products`);
  
  // Test Protected Routes (No token)
  await expectError('get', `${BASE_URL}/orders/myorders`, 401);
  await expectError('post', `${BASE_URL}/orders`, 401);
  await expectError('post', `${BASE_URL}/products`, 401);
  
  console.log(`\nResults: ${passed} Passed, ${failed} Failed`);
}

testAPIs();

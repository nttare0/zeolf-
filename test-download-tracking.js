// Test script for resource download tracking
const http = require('http');

// Configuration
const API_HOST = 'localhost';
const API_PORT = 3000;
const RESOURCE_ID = 1; // Change this to an existing resource ID in your database

// Function to make HTTP requests
function makeRequest(method, path) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: API_HOST,
      port: API_PORT,
      path,
      method
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch (e) {
          resolve(data);
        }
      });
    });

    req.on('error', (error) => {
      reject(error);
    });

    req.end();
  });
}

// Function to track a download
async function trackDownload(resourceId) {
  try {
    const result = await makeRequest('POST', `/api/resources/${resourceId}/download`);
    console.log('Track download result:', result);
    return result;
  } catch (error) {
    console.error('Error tracking download:', error);
  }
}

// Function to get download count
async function getDownloadCount(resourceId) {
  try {
    const result = await makeRequest('GET', `/api/resources/${resourceId}/downloads`);
    console.log('Download count:', result);
    return result;
  } catch (error) {
    console.error('Error getting download count:', error);
  }
}

// Run the test
async function runTest() {
  console.log(`Testing download tracking for resource ID: ${RESOURCE_ID}`);
  
  // Get initial download count
  console.log('Getting initial download count...');
  await getDownloadCount(RESOURCE_ID);
  
  // Track a download
  console.log('Tracking a download...');
  await trackDownload(RESOURCE_ID);
  
  // Get updated download count
  console.log('Getting updated download count...');
  await getDownloadCount(RESOURCE_ID);
}

// Execute the test
runTest().catch(console.error);
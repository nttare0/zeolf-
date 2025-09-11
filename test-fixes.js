/**
 * Test script to verify fixes for login persistence, hero images, and form submission
 */

const testLoginPersistence = async () => {
  console.log('Testing login persistence...');
  try {
    // Test login
    const loginResponse = await fetch('http://localhost:3000/api/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      credentials: 'include',
      body: JSON.stringify({ password: 'zeolf-secure-password-change-me' })
    });

    const loginData = await loginResponse.json();
    console.log('Login response:', loginData);

    if (!loginData.success) {
      console.error('❌ Login failed');
      return false;
    }

    console.log('✅ Login successful');

    // Test session persistence by checking auth status
    const authCheckResponse = await fetch('http://localhost:3000/api/auth/check', {
      credentials: 'include'
    });

    const authData = await authCheckResponse.json();
    console.log('Auth check response:', authData);

    if (!authData.user || authData.user.role !== 'admin') {
      console.error('❌ Session persistence failed');
      return false;
    }

    console.log('✅ Session persistence working');
    return true;
  } catch (error) {
    console.error('Error testing login persistence:', error);
    return false;
  }
};

const testHeroImages = async () => {
  console.log('\nTesting hero images...');
  try {
    // Test fetching hero images
    const response = await fetch('http://localhost:3000/api/hero-images');
    const images = await response.json();

    console.log(`Found ${images.length} hero images:`);
    images.forEach(img => {
      console.log(`- ${img.title}: ${img.imageUrl}`);
      
      // Test image URL construction
      const imgUrl = new URL(img.imageUrl.startsWith('http') 
        ? img.imageUrl 
        : `http://localhost:3000${img.imageUrl.startsWith('/') ? '' : '/'}${img.imageUrl}`);
      
      console.log(`  URL resolved to: ${imgUrl.href}`);
    });

    if (images.length === 0) {
      console.error('❌ No hero images found');
      return false;
    }

    console.log('✅ Hero images fetched successfully');
    return true;
  } catch (error) {
    console.error('Error testing hero images:', error);
    return false;
  }
};

const testFormSubmission = async () => {
  console.log('\nTesting form submission...');
  try {
    // Create test appointment data
    const scheduledDate = new Date();
    scheduledDate.setDate(scheduledDate.getDate() + 1);
    scheduledDate.setHours(10, 0, 0, 0);

    const testAppointment = {
      clientName: 'Test User',
      clientEmail: 'test@example.com',
      company: 'Test Company',
      appointmentType: 'consultation',
      date: scheduledDate.toISOString(),
      duration: 60,
      status: 'scheduled',
      notes: '[Test] Form submission test',
      assignedTo: null
    };

    // Submit test appointment
    const response = await fetch('http://localhost:3000/api/appointments', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify(testAppointment)
    });

    const data = await response.json();
    console.log('Form submission response:', data);

    if (!response.ok) {
      console.error('❌ Form submission failed');
      return false;
    }

    console.log('✅ Form submission successful');
    return true;
  } catch (error) {
    console.error('Error testing form submission:', error);
    return false;
  }
};

const testAuthEndpoint = async () => {
  console.log('\nTesting authentication API endpoint with dynamic base URL...');
  try {
    // Test auth check with dynamic base URL (simulating client-side behavior)
    const hostname = 'localhost';
    const apiBaseUrl = hostname === 'localhost' ? 'http://localhost:3000' : window.location.origin;
    
    console.log(`Using dynamic API base URL: ${apiBaseUrl}`);
    
    // First login to establish a session
    const loginResponse = await fetch(`${apiBaseUrl}/api/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      credentials: 'include',
      body: JSON.stringify({ password: 'zeolf-secure-password-change-me' })
    });

    const loginData = await loginResponse.json();
    if (!loginData.success) {
      console.error('❌ Login failed for auth endpoint test');
      return false;
    }
    
    // Test auth check with dynamic base URL
    const authCheckResponse = await fetch(`${apiBaseUrl}/api/auth/check`, {
      credentials: 'include',
      headers: {
        'Cache-Control': 'no-cache',
        'Pragma': 'no-cache',
        'Accept': 'application/json'
      },
      mode: 'cors'
    });

    const authData = await authCheckResponse.json();
    console.log('Auth check response with dynamic URL:', authData);

    if (!authData.user || authData.user.role !== 'admin') {
      console.error('❌ Auth endpoint test failed');
      return false;
    }

    console.log('✅ Auth endpoint with dynamic URL working');
    return true;
  } catch (error) {
    console.error('Error testing auth endpoint:', error);
    return false;
  }
};

const runAllTests = async () => {
  console.log('=== RUNNING TESTS FOR FIXED ISSUES ===');
  
  const loginResult = await testLoginPersistence();
  const authEndpointResult = await testAuthEndpoint();
  const heroResult = await testHeroImages();
  const formResult = await testFormSubmission();

  console.log('\n=== TEST RESULTS SUMMARY ===');
  console.log(`Login Persistence: ${loginResult ? '✅ PASSED' : '❌ FAILED'}`);
  console.log(`Auth Endpoint: ${authEndpointResult ? '✅ PASSED' : '❌ FAILED'}`);
  console.log(`Hero Images: ${heroResult ? '✅ PASSED' : '❌ FAILED'}`);
  console.log(`Form Submission: ${formResult ? '✅ PASSED' : '❌ FAILED'}`);
  
  const overallResult = loginResult && authEndpointResult && heroResult && formResult;
  console.log(`\nOverall Result: ${overallResult ? '✅ ALL TESTS PASSED' : '❌ SOME TESTS FAILED'}`);
  
  return overallResult;
};

// Run all tests when this script is executed directly
if (typeof require !== 'undefined' && require.main === module) {
  runAllTests();
}

module.exports = {
  testLoginPersistence,
  testHeroImages,
  testFormSubmission,
  runAllTests
};
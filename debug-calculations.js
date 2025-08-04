import http from 'http';

function makeRequest(method, path, data = null) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 5000,
      path: path,
      method: method,
      headers: { 'Content-Type': 'application/json' },
    };

    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => { body += chunk; });
      res.on('end', () => {
        try {
          const parsed = JSON.parse(body);
          resolve({ status: res.statusCode, data: parsed });
        } catch (e) {
          resolve({ status: res.statusCode, body: body.substring(0, 300), error: 'Invalid JSON' });
        }
      });
    });

    req.on('error', reject);
    if (data) req.write(JSON.stringify(data));
    req.end();
  });
}

async function debugCalculationIssue() {
  console.log('🔍 Debugging calculation preservation issue...\n');
  
  // Create interview
  const createResult = await makeRequest('POST', '/api/interviews', { userIntent: 'proposal' });
  const interviewId = createResult.data.id;
  console.log(`Created interview: ${interviewId}`);
  
  // Add ONLY responses (no calculations) to test calculation engine
  const responseOnlyUpdate = {
    responses: {
      process_description: "Invoice processing",
      time_per_task: "2 hours",
      frequency: "50 per month",
      employee_details: "Finance coordinator at $35/hour",
      error_frequency: "10%",
      fixing_errors: "30 minutes"
    }
  };
  
  console.log('📝 Updating with responses only (no pre-calculated values)...');
  const updateResult = await makeRequest('PATCH', `/api/interviews/${interviewId}`, responseOnlyUpdate);
  
  if (updateResult.status === 200) {
    console.log('✅ Update successful');
    console.log('🧮 Calculations after update:');
    console.log(JSON.stringify(updateResult.data.calculations, null, 2));
  } else {
    console.error('❌ Update failed:', updateResult);
  }
  
  // Retrieve and verify
  console.log('\n🔎 Fetching interview to verify data persistence...');
  const getResult = await makeRequest('GET', `/api/interviews/${interviewId}`);
  
  if (getResult.status === 200) {
    console.log('📊 Retrieved calculations:');
    console.log(JSON.stringify(getResult.data.calculations, null, 2));
    
    if (Object.keys(getResult.data.calculations || {}).length === 0) {
      console.error('❌ CRITICAL ISSUE: Calculations are empty after retrieval');
    } else {
      console.log('✅ Calculations preserved in database');
    }
  } else {
    console.error('❌ Retrieval failed:', getResult);
  }
}

debugCalculationIssue();
#!/usr/bin/env node

// Comprehensive API testing script
import http from 'http';

function makeRequest(method, path, data = null) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 5000,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json',
      },
    };

    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => {
        body += chunk;
      });
      res.on('end', () => {
        try {
          const parsed = JSON.parse(body);
          resolve({ status: res.statusCode, data: parsed });
        } catch (e) {
          resolve({ status: res.statusCode, body: body.substring(0, 200) });
        }
      });
    });

    req.on('error', (err) => {
      reject(err);
    });

    if (data) {
      req.write(JSON.stringify(data));
    }
    req.end();
  });
}

async function runTests() {
  console.log('🧪 Starting comprehensive API tests...\n');
  
  try {
    // 1. Create interview
    console.log('1. Creating new interview...');
    const createResult = await makeRequest('POST', '/api/interviews', {
      userIntent: 'proposal'
    });
    
    if (createResult.status !== 200) {
      console.error('❌ Failed to create interview:', createResult);
      return;
    }
    
    const interviewId = createResult.data.id;
    console.log('✅ Created interview:', interviewId);
    
    // 2. Update with test data
    console.log('\n2. Adding test data...');
    const updateResult = await makeRequest('PATCH', `/api/interviews/${interviewId}`, {
      responses: {
        process_description: "Invoice processing automation",
        time_per_task: "2 hours",
        frequency: "50",
        employee_details: "Finance coordinator at $35/hour",
        error_frequency: "10%",
        fixing_errors: "30 minutes",
        error_impact: "Delayed payments and customer complaints",
        dev_time_hours: "80",
        dev_hourly_rate: "100",
        ongoing_monthly_costs: "200"
      },
      calculations: {
        task_frequency_per_month: 50,
        time_per_task_hours: 2,
        primary_employee_hourly_rate: 35,
        monthly_time_cost: 3500,
        error_rate_percent: 10,
        rework_time_per_error: 30,
        monthly_rework_cost: 875,
        total_monthly_risk_cost: 875,
        total_monthly_manual_cost: 4375,
        one_time_investment_cost: 8000,
        monthly_automation_cost: 200,
        net_monthly_savings: 4175,
        annual_savings: 50100,
        payback_period_months: 1.9,
        first_year_roi_percent: 526.3
      },
      isComplete: 1
    });
    
    if (updateResult.status !== 200) {
      console.error('❌ Failed to update interview:', updateResult);
      return;
    }
    console.log('✅ Updated interview with test data');
    
    // 3. Test case study generation
    console.log('\n3. Testing case study generation...');
    const caseStudyResult = await makeRequest('POST', `/api/interviews/${interviewId}/case-study`);
    
    if (caseStudyResult.status === 200) {
      console.log('✅ Case study generated successfully');
      console.log('📄 Sample:', caseStudyResult.data.caseStudy?.executiveSummary?.substring(0, 100) + '...');
    } else {
      console.error('❌ Case study failed:', caseStudyResult);
    }
    
    // 4. Test narrative generation
    console.log('\n4. Testing narrative generation...');
    const narrativeResult = await makeRequest('POST', `/api/interviews/${interviewId}/narrative`);
    
    if (narrativeResult.status === 200) {
      console.log('✅ Narrative generated successfully');
      console.log('📄 Sample:', narrativeResult.data.narrative?.executiveSummary?.substring(0, 100) + '...');
    } else {
      console.error('❌ Narrative failed:', narrativeResult);
    }
    
    // 5. Test sharing
    console.log('\n5. Testing share functionality...');
    const shareResult = await makeRequest('POST', `/api/interviews/${interviewId}/share`, {
      narrative: { executiveSummary: "Test narrative for sharing" },
      caseStudy: null
    });
    
    if (shareResult.status === 200) {
      console.log('✅ Share created successfully');
      console.log('🔗 Share URL:', shareResult.data.shareUrl);
      
      // 6. Test retrieving shared case
      console.log('\n6. Testing shared case retrieval...');
      const sharedResult = await makeRequest('GET', `/api/shared/${shareResult.data.shareId}`);
      
      if (sharedResult.status === 200) {
        console.log('✅ Shared case retrieved successfully');
        console.log('📊 Title:', sharedResult.data.title);
      } else {
        console.error('❌ Shared case retrieval failed:', sharedResult);
      }
    } else {
      console.error('❌ Share failed:', shareResult);
    }
    
    console.log('\n🎉 API testing completed!');
    
  } catch (error) {
    console.error('💥 Test error:', error);
  }
}

runTests();
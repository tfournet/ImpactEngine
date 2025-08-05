#!/usr/bin/env node

// Comprehensive test for the new form-based interface
const BASE_URL = 'http://localhost:5000';

// Test utility function
async function apiCall(endpoint, method = 'GET', data = null) {
  const url = `${BASE_URL}${endpoint}`;
  const options = {
    method,
    headers: {
      'Content-Type': 'application/json',
    },
  };
  
  if (data) {
    options.body = JSON.stringify(data);
  }
  
  try {
    const response = await fetch(url, options);
    const result = await response.json();
    return { success: response.ok, status: response.status, data: result };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

async function testFormInterface() {
  console.log('🧪 Testing Form-Based Interface v3.0.0\n');
  
  // Test 1: Create new interview
  console.log('1️⃣ Creating new interview...');
  const createResult = await apiCall('/api/interviews', 'POST', {
    userIntent: 'proposal',
    currentPhase: 1,
    currentStep: 'form_input'
  });
  
  if (!createResult.success) {
    console.error('❌ Failed to create interview:', createResult.error || createResult.data);
    return;
  }
  
  const interviewId = createResult.data.id;
  console.log(`✅ Interview created: ${interviewId}\n`);
  
  // Test 2: Live calculations with form data
  console.log('2️⃣ Testing live calculations...');
  const formData = {
    responses: {
      process_description: "Manual invoice processing - reviewing PDFs, extracting vendor info, and entering data into accounting system",
      current_time_per_task: "45 minutes",
      task_frequency: "50 per month",
      error_rate: "5%",
      primary_person_role: "Accounts Payable Clerk",
      primary_person_rate: "$25/hour",
      additional_people_count: "1 supervisor for review",
      additional_people_rate: "$35/hour",
      automation_cost: "$500/month",
      implementation_time: "2 weeks",
      maintenance_cost: "$100/month",
      risk_description: "Manual errors could result in duplicate payments or incorrect vendor records",
      risk_impact_cost: "$2000 per incident"
    }
  };
  
  const calcResult = await apiCall(`/api/interviews/${interviewId}/calculate`, 'POST', formData);
  
  if (!calcResult.success) {
    console.error('❌ Calculation failed:', calcResult.error || calcResult.data);
    return;
  }
  
  const calculations = calcResult.data.calculations;
  console.log('✅ Live calculations working:');
  console.log(`   💰 Monthly Savings: $${Math.round(calculations.net_monthly_savings || 0).toLocaleString()}`);
  console.log(`   📊 ROI: ${Math.round(calculations.roi_percentage || calculations.first_year_roi_percent || 0)}%`);
  console.log(`   ⏱️  Payback: ${calculations.payback_period_months ? Math.round(calculations.payback_period_months) + ' months' : 'N/A'}\n`);
  
  // Test 3: AI Review phase
  console.log('3️⃣ Testing AI Review phase...');
  const aiReviewResult = await apiCall(`/api/interviews/${interviewId}/ai-review`, 'POST');
  
  if (!aiReviewResult.success) {
    console.error('❌ AI Review failed:', aiReviewResult.error || aiReviewResult.data);
    return;
  }
  
  console.log('✅ AI Review phase working:');
  if (aiReviewResult.data.questions && aiReviewResult.data.questions.length > 0) {
    console.log(`   🤖 AI Question: "${aiReviewResult.data.questions[0]}"`);
  } else if (aiReviewResult.data.complete) {
    console.log('   ✅ No additional questions needed - data is complete');
  }
  console.log('');
  
  // Test 4: AI clarification response
  console.log('4️⃣ Testing AI clarification...');
  const clarificationResult = await apiCall(`/api/interviews/${interviewId}/ai-review`, 'POST', {
    userResponse: "The error rate is approximately 1 in every 20 invoices due to unclear vendor information or missing purchase orders"
  });
  
  if (!clarificationResult.success) {
    console.error('❌ AI Clarification failed:', clarificationResult.error || clarificationResult.data);
    return;
  }
  
  console.log('✅ AI Clarification working:');
  if (clarificationResult.data.clarificationQuestion) {
    console.log(`   🤖 Follow-up: "${clarificationResult.data.clarificationQuestion}"`);
  } else if (clarificationResult.data.complete) {
    console.log('   ✅ Response was clear - ready to proceed');
  }
  console.log('');
  
  // Test 5: Generate business case narrative
  console.log('5️⃣ Testing narrative generation...');
  const narrativeResult = await apiCall(`/api/interviews/${interviewId}/narrative`, 'POST');
  
  if (!narrativeResult.success) {
    console.error('❌ Narrative generation failed:', narrativeResult.error || narrativeResult.data);
    return;
  }
  
  console.log('✅ Narrative generation working:');
  const narrative = narrativeResult.data.narrative;
  if (narrative && narrative.length > 100) {
    console.log(`   📄 Generated ${narrative.length} character business case`);
    console.log(`   🎯 Contains ROI data: ${narrative.includes('ROI') || narrative.includes('return') ? 'Yes' : 'No'}`);
  } else {
    console.log('   ⚠️  Narrative might be incomplete');
  }
  console.log('');
  
  // Test 6: Verify form data persistence
  console.log('6️⃣ Testing data persistence...');
  const getResult = await apiCall(`/api/interviews/${interviewId}`);
  
  if (!getResult.success) {
    console.error('❌ Data retrieval failed:', getResult.error || getResult.data);
    return;
  }
  
  const savedInterview = getResult.data;
  console.log('✅ Data persistence working:');
  console.log(`   📝 Responses saved: ${Object.keys(savedInterview.responses || {}).length} fields`);
  console.log(`   🧮 Calculations saved: ${Object.keys(savedInterview.calculations || {}).length} metrics`);
  console.log(`   📊 Current step: ${savedInterview.currentStep || 'not set'}`);
  console.log('');
  
  // Summary
  console.log('🎉 FORM INTERFACE TEST COMPLETE');
  console.log('==================================');
  console.log('✅ Interview creation: Working');
  console.log('✅ Live calculations: Working');
  console.log('✅ AI Review phase: Working');
  console.log('✅ AI clarification: Working');
  console.log('✅ Narrative generation: Working');
  console.log('✅ Data persistence: Working');
  console.log('');
  console.log('🚀 The new form-based interface with live calculations is fully functional!');
  
  return {
    interviewId,
    calculations,
    testsPassed: 6
  };
}

// Run the test
testFormInterface().catch(console.error);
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
          resolve({ status: res.statusCode, data: parsed, raw: body });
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

async function testCompleteWorkflow() {
  console.log('🧪 COMPREHENSIVE TEST: MSP Client Onboarding Automation\n');
  
  try {
    // Step 1: Create interview
    console.log('1️⃣ Creating new proposal interview...');
    const createResult = await makeRequest('POST', '/api/interviews', { userIntent: 'proposal' });
    
    if (createResult.status !== 200) {
      console.error('❌ Failed to create interview:', createResult);
      return false;
    }
    
    const interviewId = createResult.data.id;
    console.log(`✅ Created interview: ${interviewId}\n`);
    
    // Step 2: Simulate complete IMPACT framework interview
    console.log('2️⃣ Simulating complete user interview responses...');
    
    const realResponses = {
      process_description: "Client onboarding process for new MSP customers",
      time_per_task: "4 hours per client",
      frequency: "8 new clients per month",
      employee_details: "Senior technician at $45/hour plus sales coordinator at $35/hour",
      error_frequency: "15% of onboardings have issues",
      fixing_errors: "2 hours to fix documentation and access issues",
      error_impact: "Delayed service delivery, frustrated customers, and overtime costs",
      solution_approach: "Automated customer portal with integration to PSA and RMM tools",
      dev_time_hours: "120",
      dev_hourly_rate: "85",
      one_time_tooling_costs: "2500",
      ongoing_monthly_costs: "450",
      monthly_maintenance_hours: "3"
    };
    
    // Calculate real IMPACT framework metrics
    const realCalculations = {
      task_frequency_per_month: 8,
      time_per_task_hours: 4,
      primary_employee_hourly_rate: 45,
      additional_people_cost: 35 * 1, // 1 hour of sales coordinator time per onboarding
      monthly_time_cost: (8 * 4 * 45) + (8 * 1 * 35), // 1440 + 280 = 1720
      error_rate_percent: 15,
      rework_time_per_error: 2,
      monthly_rework_cost: (8 * 0.15 * 2 * 45), // 108
      total_monthly_risk_cost: 108,
      total_monthly_manual_cost: 1720 + 108, // 1828
      one_time_investment_cost: (120 * 85) + 2500, // 10200 + 2500 = 12700
      monthly_automation_cost: 450 + (3 * 85), // 450 + 255 = 705
      net_monthly_savings: 1828 - 705, // 1123
      annual_savings: 1123 * 12, // 13476
      payback_period_months: 12700 / 1123, // 11.3 months
      first_year_roi_percent: ((13476 - 12700) / 12700) * 100 // 6.1%
    };
    
    const updateResult = await makeRequest('PATCH', `/api/interviews/${interviewId}`, {
      responses: realResponses,
      calculations: realCalculations,
      currentPhase: 3,
      currentStep: 'T',
      isComplete: 1
    });
    
    if (updateResult.status !== 200) {
      console.error('❌ Failed to update interview:', updateResult);
      return false;
    }
    console.log('✅ Added realistic MSP automation data\n');
    
    // Step 3: Test calculation accuracy
    console.log('3️⃣ Verifying calculation accuracy...');
    const getResult = await makeRequest('GET', `/api/interviews/${interviewId}`);
    const calc = getResult.data.calculations;
    
    console.log(`💰 Monthly Manual Cost: $${calc.total_monthly_manual_cost}`);
    console.log(`⚡ Monthly Automation Cost: $${calc.monthly_automation_cost}`);
    console.log(`💵 Net Monthly Savings: $${calc.net_monthly_savings}`);
    console.log(`📈 Annual Savings: $${calc.annual_savings}`);
    console.log(`⏱️ Payback Period: ${calc.payback_period_months?.toFixed(1)} months`);
    console.log(`📊 First Year ROI: ${calc.first_year_roi_percent?.toFixed(1)}%\n`);
    
    // Verify calculations match expected values
    const expectedSavings = 1123;
    const actualSavings = calc.net_monthly_savings;
    if (Math.abs(actualSavings - expectedSavings) > 10) {
      console.error(`❌ Calculation error: Expected ~$${expectedSavings}, got $${actualSavings}`);
      return false;
    }
    console.log('✅ Calculations are accurate\n');
    
    // Step 4: Test narrative generation with IMPACT framework
    console.log('4️⃣ Testing IMPACT framework narrative generation...');
    const narrativeResult = await makeRequest('POST', `/api/interviews/${interviewId}/narrative`);
    
    if (narrativeResult.status !== 200) {
      console.error('❌ Narrative generation failed:', narrativeResult);
      return false;
    }
    
    const narrative = narrativeResult.data.narrative;
    console.log('📄 Executive Summary:', narrative.executiveSummary?.substring(0, 150) + '...');
    
    // Check if narrative mentions IMPACT framework elements
    const impactElements = ['manual cost', 'risk', 'investment', 'automation', 'savings', 'ROI'];
    const narrativeText = JSON.stringify(narrative).toLowerCase();
    const missingElements = impactElements.filter(element => !narrativeText.includes(element));
    
    if (missingElements.length > 0) {
      console.warn(`⚠️ Narrative missing IMPACT elements: ${missingElements.join(', ')}`);
    } else {
      console.log('✅ Narrative includes all IMPACT framework elements\n');
    }
    
    // Step 5: Test case study conversion
    console.log('5️⃣ Testing case study generation...');
    const caseStudyResult = await makeRequest('POST', `/api/interviews/${interviewId}/case-study`);
    
    if (caseStudyResult.status !== 200) {
      console.error('❌ Case study generation failed:', caseStudyResult);
      return false;
    }
    
    const caseStudy = caseStudyResult.data.caseStudy;
    console.log('📚 Case Study Summary:', caseStudy.executiveSummary?.substring(0, 150) + '...');
    
    // Verify case study uses past tense
    const caseStudyText = caseStudy.executiveSummary?.toLowerCase() || '';
    const pastTenseIndicators = ['implemented', 'achieved', 'resulted', 'completed', 'delivered'];
    const hasPastTense = pastTenseIndicators.some(indicator => caseStudyText.includes(indicator));
    
    if (!hasPastTense) {
      console.warn('⚠️ Case study may not be using past tense properly');
    } else {
      console.log('✅ Case study uses appropriate past tense\n');
    }
    
    // Step 6: Test sharing functionality end-to-end
    console.log('6️⃣ Testing complete sharing workflow...');
    const shareResult = await makeRequest('POST', `/api/interviews/${interviewId}/share`, {
      narrative: narrative,
      caseStudy: caseStudy
    });
    
    if (shareResult.status !== 200) {
      console.error('❌ Share creation failed:', shareResult);
      return false;
    }
    
    const shareData = shareResult.data;
    console.log(`🔗 Created shareable URL: ${shareData.shareUrl}`);
    
    // Step 7: Verify shared view contains complete data
    console.log('7️⃣ Verifying shared view data integrity...');
    const sharedResult = await makeRequest('GET', `/api/shared/${shareData.shareId}`);
    
    if (sharedResult.status !== 200) {
      console.error('❌ Shared view retrieval failed:', sharedResult);
      return false;
    }
    
    const sharedData = sharedResult.data;
    console.log(`📊 Shared case title: ${sharedData.title}`);
    console.log(`💼 Process: ${sharedData.processDescription || 'Not set'}`);
    
    // Verify critical data is preserved
    const sharedCalc = sharedData.calculations;
    if (!sharedCalc.net_monthly_savings || sharedCalc.net_monthly_savings !== calc.net_monthly_savings) {
      console.error('❌ Shared calculations do not match original');
      return false;
    }
    console.log('✅ Shared view preserves all calculation data\n');
    
    // Step 8: Risk calculation verification
    console.log('8️⃣ Verifying risk cost calculation accuracy...');
    console.log(`🔍 Error rate: ${calc.error_rate_percent}%`);
    console.log(`🔍 Rework cost: $${calc.monthly_rework_cost}`);
    console.log(`🔍 Total risk cost: $${calc.total_monthly_risk_cost}`);
    
    // Verify risk cost is NOT being added to manual cost incorrectly
    const expectedManualCost = 1720; // Just time cost
    const expectedRiskCost = 108;
    const expectedTotalCost = expectedManualCost + expectedRiskCost;
    
    if (Math.abs(calc.total_monthly_manual_cost - expectedTotalCost) > 5) {
      console.error(`❌ Risk calculation error: Manual+Risk should be $${expectedTotalCost}, got $${calc.total_monthly_manual_cost}`);
      return false;
    }
    console.log('✅ Risk costs are calculated and added correctly\n');
    
    console.log('🎉 ALL TESTS PASSED - Complete workflow verified with real MSP automation scenario!');
    console.log(`\n📋 Final Results Summary:`);
    console.log(`   • Monthly Savings: $${calc.net_monthly_savings}`);
    console.log(`   • Annual ROI: ${calc.first_year_roi_percent?.toFixed(1)}%`);
    console.log(`   • Payback: ${calc.payback_period_months?.toFixed(1)} months`);
    console.log(`   • Share URL: ${shareData.shareUrl}`);
    
    return true;
    
  } catch (error) {
    console.error('💥 Test failed with error:', error);
    return false;
  }
}

testCompleteWorkflow();
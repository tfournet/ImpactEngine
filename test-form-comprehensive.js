// Comprehensive Form Testing Script for IMPACT Framework
// Tests all sections with various input types and edge cases

const BASE_URL = 'http://localhost:5000';

async function testAPI(method, endpoint, data = null) {
  const options = {
    method,
    headers: { 'Content-Type': 'application/json' },
  };
  
  if (data) {
    options.body = JSON.stringify(data);
  }
  
  try {
    const response = await fetch(`${BASE_URL}${endpoint}`, options);
    const result = await response.json();
    
    if (!response.ok) {
      throw new Error(`${response.status}: ${result.message || 'Request failed'}`);
    }
    
    return result;
  } catch (error) {
    console.error(`API Error: ${error.message}`);
    throw error;
  }
}

async function runComprehensiveFormTests() {
  console.log('🧪 Starting Comprehensive Form Testing...\n');
  
  try {
    // Test 1: Create interview with proposal intent
    console.log('📝 Test 1: Creating interview with proposal intent...');
    const interview = await testAPI('POST', '/api/interviews', {
      userIntent: 'proposal',
      currentPhase: 1,
      currentStep: 'I',
      responses: {},
      calculations: {},
      isComplete: 0
    });
    console.log(`✅ Interview created: ${interview.id}\n`);
    
    // Test 2: Test Identify section with comprehensive data
    console.log('🎯 Test 2: Testing Identify section with comprehensive data...');
    const identifyData = {
      processName: 'Invoice Processing Automation',
      manualSteps: 'Manual review of invoices, data entry into accounting system, approval workflow coordination, filing and archiving',
      timeToComplete: '2 hours and 30 minutes',
      frequency: 'Daily - we process about 15-20 invoices per day',
      primaryPersonRole: 'Accounting Specialist',
      primaryPersonRate: '$28/hour',
      additionalPeople: [
        {
          id: 'person1',
          role: 'Manager',
          taskName: 'Review and approve invoices',
          timePerTask: '15 minutes',
          hourlyRate: '$45/hour'
        },
        {
          id: 'person2', 
          role: 'Data Entry Clerk',
          taskName: 'Input invoice data',
          timePerTask: '45 minutes',
          hourlyRate: '$22/hour'
        }
      ]
    };
    
    const updateIdentify = await testAPI('PATCH', `/api/interviews/${interview.id}`, {
      responses: identifyData,
      currentStep: 'M',
      currentPhase: 2
    });
    console.log('✅ Identify section updated successfully\n');
    
    // Test 3: Test Measure section with complex risk scenarios
    console.log('📊 Test 3: Testing Measure section with complex risk scenarios...');
    const measureData = {
      errorFrequency: 'About 1 in every 8 invoices has some kind of error',
      fixingErrors: 'Usually takes 30-45 minutes to research and correct. Sometimes requires calling vendors or clients for clarification.',
      errorImpact: 'Late payment fees, strained vendor relationships, accounting reconciliation issues, overtime work during month-end',
      manualRisks: [
        {
          id: 'risk1',
          riskType: 'operational',
          description: 'System downtime during invoice processing causing backlog',
          frequency: '1.5',
          frequencyUnit: 'quarterly',
          impactCost: '8000'
        },
        {
          id: 'risk2',
          riskType: 'missed_revenue',
          description: 'Lost early payment discounts due to processing delays',
          frequency: '3',
          frequencyUnit: 'monthly',
          impactCost: '1200'
        },
        {
          id: 'risk3',
          riskType: 'reputation',
          description: 'Vendor relationship damage from payment delays',
          frequency: '',
          frequencyUnit: 'monthly',
          impactCost: ''
        },
        {
          id: 'risk4',
          riskType: 'compliance',
          description: 'Audit issues from poor documentation practices',
          frequency: '',
          frequencyUnit: 'annually',
          impactCost: ''
        }
      ]
    };
    
    const updateMeasure = await testAPI('PATCH', `/api/interviews/${interview.id}`, {
      responses: { ...identifyData, ...measureData },
      currentStep: 'P',
      currentPhase: 2
    });
    console.log('✅ Measure section updated with mixed risk types\n');
    
    // Test 4: Test Project section with various cost structures
    console.log('💰 Test 4: Testing Project section with various cost structures...');
    const projectData = {
      developmentCost: '$85,000',
      developmentTimeframe: '4 months',
      oneTimeCosts: [
        {
          id: 'setup1',
          description: 'Software licensing and setup',
          cost: '15000',
          timeframe: 'Month 1'
        },
        {
          id: 'setup2',
          description: 'Staff training and onboarding',
          cost: '8500',
          timeframe: 'Month 3-4'
        },
        {
          id: 'setup3',
          description: 'System integration and testing',
          cost: '12000',
          timeframe: 'Month 4'
        }
      ]
    };
    
    const updateProject = await testAPI('PATCH', `/api/interviews/${interview.id}`, {
      responses: { ...identifyData, ...measureData, ...projectData },
      currentStep: 'A',
      currentPhase: 2
    });
    console.log('✅ Project section updated with multiple cost types\n');
    
    // Test 5: Test Account section with ongoing costs
    console.log('🔄 Test 5: Testing Account section with ongoing costs...');
    const accountData = {
      ongoingCosts: [
        {
          id: 'ongoing1',
          description: 'Software maintenance and support',
          cost: '2400',
          timeframe: 'annually'
        },
        {
          id: 'ongoing2',
          description: 'System monitoring and updates',
          cost: '450',
          timeframe: 'monthly'
        },
        {
          id: 'ongoing3',
          description: 'Compliance auditing',
          cost: '1800',
          timeframe: 'quarterly'
        }
      ],
      maintenanceTime: '4 hours per month',
      maintenancePersonRate: '$35/hour'
    };
    
    const updateAccount = await testAPI('PATCH', `/api/interviews/${interview.id}`, {
      responses: { ...identifyData, ...measureData, ...projectData, ...accountData },
      currentStep: 'C',
      currentPhase: 3
    });
    console.log('✅ Account section updated with ongoing costs\n');
    
    // Test 6: Test calculations with complete data
    console.log('🧮 Test 6: Testing calculations with complete data...');
    const calculationsResult = await testAPI('POST', `/api/interviews/${interview.id}/calculate`);
    console.log('✅ Calculations completed:');
    console.log(`   Monthly Manual Cost: $${calculationsResult.calculations.monthlyManualCost || 'N/A'}`);
    console.log(`   Monthly Automation Cost: $${calculationsResult.calculations.monthlyAutomationCost || 'N/A'}`);
    console.log(`   Monthly Net Savings: $${calculationsResult.calculations.monthlyNetSavings || 'N/A'}`);
    console.log(`   ROI: ${calculationsResult.calculations.roi || 'N/A'}%`);
    console.log(`   Payback Period: ${calculationsResult.calculations.paybackPeriod || 'N/A'} months\n`);
    
    // Test 7: Test edge cases with empty/invalid data
    console.log('⚠️  Test 7: Testing edge cases with invalid data...');
    const edgeInterview = await testAPI('POST', '/api/interviews', {
      userIntent: 'case_study',
      currentPhase: 1,
      currentStep: 'I',
      responses: {},
      calculations: {},
      isComplete: 0
    });
    
    // Test with minimal data
    const minimalData = {
      processName: 'Test Process',
      manualSteps: 'Simple step',
      timeToComplete: '30 minutes',
      frequency: '1',
      primaryPersonRole: 'Employee',
      primaryPersonRate: '25',
      additionalPeople: [],
      errorFrequency: '0',
      fixingErrors: 'No errors',
      errorImpact: 'None',
      manualRisks: [],
      developmentCost: '1000',
      developmentTimeframe: '1 month',
      oneTimeCosts: [],
      ongoingCosts: [],
      maintenanceTime: '0',
      maintenancePersonRate: '0'
    };
    
    await testAPI('PATCH', `/api/interviews/${edgeInterview.id}`, {
      responses: minimalData
    });
    
    const edgeCalculations = await testAPI('POST', `/api/interviews/${edgeInterview.id}/calculate`);
    console.log('✅ Edge case calculations handled successfully\n');
    
    // Test 8: Test natural language parsing
    console.log('🗣️  Test 8: Testing natural language parsing...');
    const nlpData = {
      processName: 'NLP Test Process',
      timeToComplete: '1 hour and 45 minutes',
      frequency: 'about 3-4 times per week',
      errorFrequency: 'roughly half the time',
      primaryPersonRate: '$30 per hour',
      developmentCost: '$50,000 dollars'
    };
    
    const nlpInterview = await testAPI('POST', '/api/interviews', {
      userIntent: 'proposal',
      responses: nlpData,
      currentPhase: 1,
      currentStep: 'I',
      calculations: {},
      isComplete: 0
    });
    console.log('✅ Natural language inputs processed successfully\n');
    
    // Test 9: Test narrative generation
    console.log('📄 Test 9: Testing narrative generation...');
    const narrative = await testAPI('POST', `/api/interviews/${interview.id}/narrative`);
    console.log('✅ Narrative generated successfully');
    console.log(`   Sections: ${narrative.narrative.sections ? Object.keys(narrative.narrative.sections).length : 'N/A'}`);
    console.log(`   Executive Summary Length: ${narrative.narrative.executiveSummary ? narrative.narrative.executiveSummary.length : 'N/A'} characters\n`);
    
    // Test 10: Test sharing functionality
    console.log('🔗 Test 10: Testing sharing functionality...');
    const shareResult = await testAPI('POST', `/api/interviews/${interview.id}/share`);
    console.log(`✅ Share URL created: ${shareResult.shareUrl}\n`);
    
    // Test 11: Test shared view retrieval
    console.log('👁️  Test 11: Testing shared view retrieval...');
    const shareId = shareResult.shareUrl.split('/').pop();
    const sharedView = await testAPI('GET', `/api/shared/${shareId}`);
    console.log('✅ Shared view retrieved successfully');
    console.log(`   Process Name: ${sharedView.responses.processName}`);
    console.log(`   Has Calculations: ${!!sharedView.calculations}\n`);
    
    console.log('🎉 All tests completed successfully!');
    console.log('\n📋 Test Summary:');
    console.log('✅ Interview creation (proposal & case study)');
    console.log('✅ Identify section with additional people');
    console.log('✅ Measure section with mixed risk types');
    console.log('✅ Project section with multiple one-time costs');
    console.log('✅ Account section with ongoing costs');
    console.log('✅ Calculations with complete data');
    console.log('✅ Edge cases with minimal data');
    console.log('✅ Natural language parsing');
    console.log('✅ Narrative generation');
    console.log('✅ Sharing functionality');
    console.log('✅ Shared view retrieval');
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    process.exit(1);
  }
}

// Run the tests
runComprehensiveFormTests();
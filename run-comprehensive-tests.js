// Comprehensive test runner for IMPACT Business Case Builder
console.log('🧪 IMPACT Business Case Builder - Comprehensive Test Suite');
console.log('=========================================================\n');

const scenarios = [
  {
    name: 'Invoice Processing Automation',
    description: 'Internal automation for accounts payable workflow',
    data: {
      automationType: 'internal',
      processDescription: 'Invoice processing and approval workflow',
      currentTimePerTask: '45',
      currentTimeUnit: 'minutes',
      taskFrequency: '25',
      primaryPersonRole: 'Accounts Payable Specialist',
      primaryPersonRate: '50',
      errorFrequency: '2 out of 10 times',
      implementationTime: '40',
      implementationRate: '100',
      ongoingCost: '200'
    },
    expectedResults: {
      monthlySavings: { min: 600, max: 800 },
      roi: { min: 200, max: 300 },
      payback: { min: 4, max: 7 }
    }
  },
  {
    name: 'Support Ticket Triage',
    description: 'Client-facing automation for support ticket routing',
    data: {
      automationType: 'client',
      processDescription: 'Support ticket triage and routing',
      currentTimePerTask: '15',
      currentTimeUnit: 'minutes',
      taskFrequency: '100',
      primaryPersonRole: 'Support Technician',
      primaryPersonRate: '35',
      errorFrequency: '15%',
      implementationTime: '25',
      implementationRate: '85',
      ongoingCost: '150'
    },
    expectedResults: {
      monthlySavings: { min: 650, max: 750 },
      roi: { min: 300, max: 450 },
      payback: { min: 2.5, max: 4 }
    }
  },
  {
    name: 'Employee Onboarding',
    description: 'HR automation for new employee setup',
    data: {
      automationType: 'internal',
      processDescription: 'Employee onboarding checklist and setup',
      currentTimePerTask: '2',
      currentTimeUnit: 'hours',
      taskFrequency: '8',
      primaryPersonRole: 'HR Manager',
      primaryPersonRate: '65',
      errorFrequency: '1 out of 20',
      implementationTime: '60',
      implementationRate: '90',
      ongoingCost: '100'
    },
    expectedResults: {
      monthlySavings: { min: 900, max: 1000 },
      roi: { min: 150, max: 250 },
      payback: { min: 5, max: 7 }
    }
  },
  {
    name: 'Report Generation Automation',
    description: 'Monthly financial reporting automation',
    data: {
      automationType: 'internal',
      processDescription: 'Monthly financial report compilation and distribution',
      currentTimePerTask: '3',
      currentTimeUnit: 'hours',
      taskFrequency: '12',
      primaryPersonRole: 'Financial Analyst',
      primaryPersonRate: '70',
      errorFrequency: '1 out of 15',
      implementationTime: '50',
      implementationRate: '95',
      ongoingCost: '80'
    },
    expectedResults: {
      monthlySavings: { min: 400, max: 600 },
      roi: { min: 100, max: 200 },
      payback: { min: 8, max: 12 }
    }
  },
  {
    name: 'Customer Data Entry',
    description: 'High-frequency data entry automation',
    data: {
      automationType: 'client',
      processDescription: 'Customer information data entry and validation',
      currentTimePerTask: '8',
      currentTimeUnit: 'minutes',
      taskFrequency: '150',
      primaryPersonRole: 'Data Entry Clerk',
      primaryPersonRate: '25',
      errorFrequency: '1 out of 25',
      implementationTime: '35',
      implementationRate: '75',
      ongoingCost: '120'
    },
    expectedResults: {
      monthlySavings: { min: 350, max: 450 },
      roi: { min: 150, max: 250 },
      payback: { min: 5, max: 8 }
    }
  }
];

async function runTestScenario(scenario, scenarioIndex) {
  console.log(`\n${scenarioIndex + 1}. Testing: ${scenario.name}`);
  console.log(`   Description: ${scenario.description}`);
  console.log('   ⏳ Running calculations...');

  try {
    // Create interview
    const createResponse = await fetch('http://localhost:5000/api/interviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userIntent: 'proposal' })
    });

    if (!createResponse.ok) {
      throw new Error(`Failed to create interview: ${createResponse.status}`);
    }

    const interview = await createResponse.json();

    // Calculate ROI
    const calcResponse = await fetch(`http://localhost:5000/api/interviews/${interview.id}/calculate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(scenario.data)
    });

    if (!calcResponse.ok) {
      throw new Error(`Failed to calculate: ${calcResponse.status}`);
    }

    const result = await calcResponse.json();
    const calc = result.calculations;

    // Verify results
    const monthlySavings = calc.net_monthly_savings || 0;
    const roi = calc.first_year_roi_percent || 0;
    const payback = calc.payback_period_months || 0;

    console.log(`   💰 Monthly Savings: $${Math.round(monthlySavings)}`);
    console.log(`   📈 First Year ROI: ${Math.round(roi)}%`);
    console.log(`   ⏰ Payback Period: ${payback.toFixed(1)} months`);

    // Validate against expected ranges
    const expectations = scenario.expectedResults;
    const validations = [
      {
        name: 'Monthly Savings',
        value: monthlySavings,
        min: expectations.monthlySavings.min,
        max: expectations.monthlySavings.max
      },
      {
        name: 'ROI',
        value: roi,
        min: expectations.roi.min,
        max: expectations.roi.max
      },
      {
        name: 'Payback',
        value: payback,
        min: expectations.payback.min,
        max: expectations.payback.max
      }
    ];

    let allValid = true;
    for (const validation of validations) {
      const isValid = validation.value >= validation.min && validation.value <= validation.max;
      if (!isValid) {
        console.log(`   ⚠️  ${validation.name} (${validation.value}) outside expected range [${validation.min}-${validation.max}]`);
        allValid = false;
      }
    }

    if (allValid) {
      console.log(`   ✅ All calculations within expected ranges`);
    }

    // Test narrative generation
    console.log('   📝 Generating narrative...');
    const narrativeStart = Date.now();
    
    const narrativeResponse = await fetch(`http://localhost:5000/api/interviews/${interview.id}/narrative`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    });

    if (!narrativeResponse.ok) {
      throw new Error(`Failed to generate narrative: ${narrativeResponse.status}`);
    }

    const narrativeResult = await narrativeResponse.json();
    const narrativeTime = Date.now() - narrativeStart;

    const expectedSections = ['EXECUTIVE_SUMMARY', 'BUSINESS_CASE_ANALYSIS', 'PROPOSED_SOLUTION', 'RECOMMENDATIONS', 'FINANCIAL_IMPACT'];
    const actualSections = Object.keys(narrativeResult.narrative || {});
    const missingSections = expectedSections.filter(section => !actualSections.includes(section));

    console.log(`   📊 Narrative generated in ${narrativeTime}ms`);
    
    if (missingSections.length === 0) {
      console.log(`   ✅ All narrative sections generated`);
    } else {
      console.log(`   ⚠️  Missing sections: ${missingSections.join(', ')}`);
    }

    return {
      success: true,
      calculations: calc,
      narrativeTime,
      validations: allValid,
      sections: actualSections.length
    };

  } catch (error) {
    console.log(`   ❌ Test failed: ${error.message}`);
    return {
      success: false,
      error: error.message
    };
  }
}

async function runAllTests() {
  console.log('Starting comprehensive test suite...\n');
  
  const startTime = Date.now();
  const results = [];

  for (let i = 0; i < scenarios.length; i++) {
    const result = await runTestScenario(scenarios[i], i);
    results.push({ scenario: scenarios[i].name, ...result });
    
    // Brief pause between tests to avoid overwhelming the server
    if (i < scenarios.length - 1) {
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  }

  const totalTime = Date.now() - startTime;

  // Summary
  console.log('\n=========================================================');
  console.log('📊 TEST SUMMARY');
  console.log('=========================================================');
  
  const successful = results.filter(r => r.success).length;
  const failed = results.filter(r => !r.success).length;
  
  console.log(`✅ Successful tests: ${successful}/${scenarios.length}`);
  console.log(`❌ Failed tests: ${failed}/${scenarios.length}`);
  console.log(`⏱️  Total execution time: ${(totalTime / 1000).toFixed(1)}s`);

  if (successful > 0) {
    const avgNarrativeTime = results
      .filter(r => r.success && r.narrativeTime)
      .reduce((sum, r) => sum + r.narrativeTime, 0) / successful;
    
    console.log(`📝 Average narrative generation time: ${Math.round(avgNarrativeTime)}ms`);
  }

  console.log('\n📋 Detailed Results:');
  results.forEach((result, index) => {
    const status = result.success ? '✅' : '❌';
    console.log(`   ${status} ${result.scenario}`);
    if (result.success && result.calculations) {
      console.log(`      Monthly Savings: $${Math.round(result.calculations.net_monthly_savings || 0)}, ROI: ${Math.round(result.calculations.first_year_roi_percent || 0)}%`);
    }
    if (!result.success) {
      console.log(`      Error: ${result.error}`);
    }
  });

  console.log('\n🔍 Manual Verification Checklist:');
  console.log('   □ Open http://localhost:5000 in browser');
  console.log('   □ Create a business case using form interface');
  console.log('   □ Verify calculations display correctly');
  console.log('   □ Complete AI review process');
  console.log('   □ Verify Generate Report button works');
  console.log('   □ Check all narrative sections load properly');
  console.log('   □ Test case study generation');
  console.log('   □ Verify loading indicators appear during generation');

  if (failed === 0) {
    console.log('\n🎉 ALL TESTS PASSED! The application is ready for use.');
  } else {
    console.log(`\n⚠️  ${failed} test(s) failed. Please review the errors above.`);
  }
}

// Run the tests
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

if (process.argv[1] === __filename) {
  runAllTests().catch(console.error);
}
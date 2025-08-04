#!/usr/bin/env node

/**
 * Test natural language processing and calculation engine
 * Tests the IMPACT framework with conversational inputs (no pre-calculated values)
 */

const API_BASE = 'http://localhost:5000/api';

async function apiRequest(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  const response = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options
  });
  
  if (!response.ok) {
    throw new Error(`${response.status}: ${response.statusText}`);
  }
  
  return response.json();
}

console.log('🧠 NATURAL LANGUAGE PROCESSING TEST: Live Calculation Engine\n');

async function testNaturalLanguageCalculations() {
  try {
    // Create interview for testing natural language processing
    console.log('1️⃣ Creating interview for natural language testing...');
    const interview = await apiRequest('/interviews', {
      method: 'POST',
      body: JSON.stringify({
        userIntent: 'proposal',
        currentPhase: 1,
        currentStep: 'I'
      })
    });
    console.log(`✅ Created interview: ${interview.id}\n`);

    // Test each phase incrementally to see live calculations
    console.log('2️⃣ Testing Phase 1: Manual costs with conversational inputs...');
    
    // Start with basic manual cost data
    let updateResponse = await apiRequest(`/interviews/${interview.id}`, {
      method: 'PATCH',
      body: JSON.stringify({
        response: {
          process_description: "Ticket triage and routing for help desk",
          manual_time_per_task: "15 minutes per ticket",
          task_frequency_per_month: "22 tickets per day", 
          primary_employee_hourly_rate: "42"
        }
      })
    });
    
    console.log('Phase 1A - Basic Manual Costs:');
    console.log(`💰 Manual time per task: ${updateResponse.calculations.manual_time_per_task} minutes`);
    console.log(`📊 Monthly frequency: ${updateResponse.calculations.task_frequency_per_month} tasks`);
    console.log(`💵 Monthly cost: $${updateResponse.calculations.monthly_time_cost?.toLocaleString()}`);
    console.log();

    // Add additional people
    console.log('3️⃣ Adding additional people costs...');
    updateResponse = await apiRequest(`/interviews/${interview.id}`, {
      method: 'PATCH',
      body: JSON.stringify({
        response: {
          other_people_involved: "Yes, senior tech reviews complex tickets",
          additional_people_time_per_task: "5 minutes", 
          additional_people_average_hourly_rate: "65"
        }
      })
    });
    
    console.log('Phase 1B - With Additional People:');
    console.log(`👥 Additional people cost: $${updateResponse.calculations.additional_people_cost?.toLocaleString()}`);
    console.log(`💰 Total monthly manual cost: $${updateResponse.calculations.total_monthly_manual_cost?.toLocaleString()}`);
    console.log();

    // Add error/risk costs with natural language
    console.log('4️⃣ Testing error rate natural language processing...');
    updateResponse = await apiRequest(`/interviews/${interview.id}`, {
      method: 'PATCH',
      body: JSON.stringify({
        response: {
          error_frequency: "about 1 in every 15 tickets has issues",
          fixing_errors: "takes about 20 minutes to research and fix"
        }
      })
    });
    
    console.log('Phase 1C - With Risk Costs:');
    console.log(`⚠️ Error rate: ${updateResponse.calculations.error_rate_percent}%`);
    console.log(`🔧 Rework time: ${updateResponse.calculations.rework_time_per_error} minutes`);
    console.log(`💸 Monthly rework cost: $${updateResponse.calculations.monthly_rework_cost?.toLocaleString()}`);
    console.log(`📈 Total manual + risk cost: $${updateResponse.calculations.total_monthly_manual_cost?.toLocaleString()}`);
    console.log();

    // Add investment costs
    console.log('5️⃣ Testing investment calculations...');
    updateResponse = await apiRequest(`/interviews/${interview.id}`, {
      method: 'PATCH',  
      body: JSON.stringify({
        response: {
          dev_time_hours: "140",
          dev_hourly_rate: "90",
          tooling_costs: "3500"
        }
      })
    });
    
    console.log('Phase 2A - Investment Costs:');
    console.log(`💻 Development cost: ${updateResponse.calculations.dev_time_hours} × $${updateResponse.calculations.dev_hourly_rate}`);
    console.log(`🛠️ One-time investment: $${updateResponse.calculations.one_time_investment_cost?.toLocaleString()}`);
    console.log();

    // Add ongoing automation costs
    console.log('6️⃣ Testing automation costs...');
    updateResponse = await apiRequest(`/interviews/${interview.id}`, {
      method: 'PATCH',
      body: JSON.stringify({
        response: {
          platform_costs: "285",
          maintenance_hours: "3.5",
          maintenance_hourly_rate: "90", 
          additional_monthly_costs: "125"
        }
      })
    });
    
    console.log('Phase 2B - Automation Costs:');
    console.log(`🔄 Monthly automation cost: $${updateResponse.calculations.monthly_automation_cost?.toLocaleString()}`);
    console.log();

    // Final calculations
    console.log('7️⃣ Final IMPACT calculations...');
    const finalData = await apiRequest(`/interviews/${interview.id}`);
    const calc = finalData.calculations;
    
    console.log('🎯 COMPLETE IMPACT FRAMEWORK RESULTS:');
    console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
    console.log(`📊 IDENTIFY Manual Costs: $${calc.monthly_time_cost?.toLocaleString()}/month`);
    console.log(`⚠️ MEASURE Risk Costs: $${calc.monthly_rework_cost?.toLocaleString()}/month`);
    console.log(`💰 PLAN Investment: $${calc.one_time_investment_cost?.toLocaleString()} upfront`);
    console.log(`🔄 ASSESS Automation: $${calc.monthly_automation_cost?.toLocaleString()}/month`);
    console.log(`💵 CALCULATE Net Savings: $${calc.net_monthly_savings?.toLocaleString()}/month`);
    console.log(`⏱️ TIMELINE Payback: ${calc.payback_period_months?.toFixed(1)} months`);
    console.log(`📈 First Year ROI: ${calc.first_year_roi_percent?.toFixed(0)}%`);
    console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
    
    // Test specific natural language conversions
    console.log('\n8️⃣ Testing specific natural language conversions...');
    
    // Test frequency conversion 
    console.log(`🔤 Frequency: "22 tickets per day" → ${calc.task_frequency_per_month} per month`);
    const expectedMonthly = 22 * 22; // 22 business days
    if (Math.abs(calc.task_frequency_per_month - expectedMonthly) < 50) {
      console.log('✅ Daily frequency conversion working');
    } else {
      console.log('⚠️ Frequency conversion needs attention');
    }
    
    // Test error rate conversion
    console.log(`🔤 Error rate: "1 in every 15 tickets" → ${calc.error_rate_percent}%`);
    const expectedErrorRate = (1/15) * 100; // ~6.67%
    if (Math.abs(calc.error_rate_percent - expectedErrorRate) < 1) {
      console.log('✅ Error rate conversion working');
    } else {
      console.log('⚠️ Error rate conversion needs attention');
    }
    
    // Test time parsing
    console.log(`🔤 Time: "15 minutes per ticket" → ${calc.manual_time_per_task} minutes`);
    if (calc.manual_time_per_task === 15) {
      console.log('✅ Time parsing working');
    } else {
      console.log('⚠️ Time parsing needs attention');
    }

    console.log('\n🎉 NATURAL LANGUAGE PROCESSING TEST COMPLETE!');
    console.log(`\n📋 Summary: Processed conversational inputs into ${calc.net_monthly_savings > 0 ? 'profitable' : 'non-profitable'} automation business case`);
    console.log(`   Monthly savings: $${calc.net_monthly_savings?.toLocaleString()}`);
    console.log(`   ROI: ${calc.first_year_roi_percent?.toFixed(0)}%`);
    console.log(`   Payback: ${calc.payback_period_months?.toFixed(1)} months`);

  } catch (error) {
    console.error('❌ Natural language test failed:', error.message);
    process.exit(1);
  }
}

// Run the test
testNaturalLanguageCalculations().catch(console.error);
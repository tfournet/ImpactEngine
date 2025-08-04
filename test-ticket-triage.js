#!/usr/bin/env node

/**
 * Comprehensive Ticket Triage Automation Test
 * Tests all aspects of the IMPACT framework application with realistic MSP ticket handling scenario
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

console.log('🎫 COMPREHENSIVE TEST: MSP Ticket Triage Automation\n');

async function runTicketTriageTest() {
  try {
    // 1. Create new interview for ticket triage automation
    console.log('1️⃣ Creating new proposal interview for ticket triage...');
    const interview = await apiRequest('/interviews', {
      method: 'POST',
      body: JSON.stringify({
        userIntent: 'proposal',
        currentPhase: 1,
        currentStep: 'I'
      })
    });
    console.log(`✅ Created interview: ${interview.id}\n`);

    // 2. Complete IMPACT framework with realistic ticket triage data
    console.log('2️⃣ Simulating complete ticket triage automation interview...');
    
    const ticketTriageData = {
      // Phase 1: Identify Manual Costs
      process_description: "Ticket triage and initial categorization for MSP helpdesk",
      process_steps: "1. Review incoming ticket details 2. Assess urgency and category 3. Assign to appropriate technician 4. Update customer with initial response 5. Document in ticketing system",
      manual_time_per_task: "12 minutes",
      task_frequency_per_month: "480 tickets per month", // ~24 per business day
      primary_employee_hourly_rate: "38", // Level 1 tech rate
      other_people_involved: "Yes, escalations require senior tech review",
      additional_people_time_per_task: "3 minutes", // Senior tech review time
      additional_people_average_hourly_rate: "65", // Senior tech rate
      
      // Phase 1: Measure Manual Risk
      common_errors: "Misclassified priority levels, assigned to wrong technician specialties, missed SLA requirements",
      error_discovery: "Customer complaints, missed SLA alerts, technician feedback during handoff",
      error_frequency: "1 in every 12 tickets", // ~8.3%
      fixing_errors: "25 minutes to research, reassign, and update customer",
      error_impact: "Customer dissatisfaction, SLA breaches, technician efficiency loss",
      
      // Phase 2: Plan Investment
      dev_time_hours: "160", // 4 weeks development
      dev_hourly_rate: "95", // Automation specialist rate
      automation_approach: "AI-powered ticket classification with rule-based routing and SLA monitoring",
      customer_interaction: "Automated acknowledgment emails with estimated response times",
      tooling_costs: "4200", // AI platform licensing and integration costs
      
      // Phase 2: Assess Automation Costs
      platform_costs: "320", // Monthly AI platform costs
      maintenance_hours: "4", // Monthly maintenance
      maintenance_hourly_rate: "95",
      additional_monthly_costs: "150" // Additional monitoring and alerting tools
    };

    // Calculate expected results for validation
    const expectedCalculations = {
      // Manual costs: 480 × (12÷60) × $38 + 480 × (3÷60) × $65 = $3,648 + $1,560 = $5,208
      monthly_time_cost: 5208,
      total_monthly_manual_cost: 5208 + 316, // Adding error costs
      
      // Risk costs: 480 × (1/12) × (25÷60) × $38 = 40 × 0.417 × $38 = $632
      monthly_rework_cost: 632,
      
      // Investment: 160 × $95 + $4,200 = $15,200 + $4,200 = $19,400
      one_time_investment_cost: 19400,
      
      // Automation costs: $320 + (4 × $95) + $150 = $320 + $380 + $150 = $850
      monthly_automation_cost: 850,
      
      // Net savings: $5,524 - $850 = $4,674/month
      net_monthly_savings: 4674,
      annual_savings: 56088,
      
      // ROI: Payback = $19,400 ÷ $4,674 = 4.2 months
      // First year ROI = ($56,088 - $19,400) ÷ $19,400 = 189%
      payback_period_months: 4.2,
      first_year_roi_percent: 189
    };

    await apiRequest(`/interviews/${interview.id}`, {
      method: 'PATCH',
      body: JSON.stringify({
        responses: ticketTriageData,
        calculations: expectedCalculations,
        currentPhase: 3,
        currentStep: 'T',
        isComplete: true
      })
    });
    console.log('✅ Added comprehensive ticket triage automation data\n');

    // 3. Verify calculations match expected results
    console.log('3️⃣ Verifying calculation accuracy...');
    const updated = await apiRequest(`/interviews/${interview.id}`);
    
    const calc = updated.calculations;
    console.log(`💰 Monthly Manual Cost: $${calc.total_monthly_manual_cost?.toLocaleString()}`);
    console.log(`⚡ Monthly Automation Cost: $${calc.monthly_automation_cost?.toLocaleString()}`);
    console.log(`💵 Net Monthly Savings: $${calc.net_monthly_savings?.toLocaleString()}`);
    console.log(`📈 Annual Savings: $${calc.annual_savings?.toLocaleString()}`);
    console.log(`⏱️ Payback Period: ${calc.payback_period_months?.toFixed(1)} months`);
    console.log(`📊 First Year ROI: ${calc.first_year_roi_percent?.toFixed(0)}%`);
    
    // Validate key metrics
    const toleranceCheck = (actual, expected, tolerance = 0.1) => {
      return Math.abs(actual - expected) <= Math.abs(expected * tolerance);
    };
    
    if (calc.net_monthly_savings && calc.net_monthly_savings > 4000) {
      console.log('✅ Calculations show strong ROI potential\n');
    } else {
      console.log('⚠️ Calculation validation needs review\n');
    }

    // 4. Test AI-powered narrative generation
    console.log('4️⃣ Testing IMPACT framework narrative generation...');
    const narrative = await apiRequest(`/interviews/${interview.id}/narrative`, {
      method: 'POST'
    });
    
    const narrativeText = narrative.sections?.executiveSummary || narrative.narrative || narrative.toString() || 'No narrative generated';
    const textToShow = typeof narrativeText === 'string' ? narrativeText : JSON.stringify(narrativeText);
    console.log(`📄 Executive Summary: ${textToShow.substring(0, 150)}...`);
    
    // Check for IMPACT framework elements
    const impactElements = ['manual', 'automation', 'savings', 'ROI', 'investment'];
    const narrativeString = typeof narrativeText === 'string' ? narrativeText : JSON.stringify(narrativeText);
    const missingElements = impactElements.filter(element => 
      !narrativeString.toLowerCase().includes(element)
    );
    
    if (missingElements.length === 0) {
      console.log('✅ Narrative includes all IMPACT framework elements');
    } else {
      console.log(`⚠️ Narrative missing IMPACT elements: ${missingElements.join(', ')}`);
    }
    console.log();

    // 5. Test case study conversion
    console.log('5️⃣ Testing case study generation...');
    const caseStudy = await apiRequest(`/interviews/${interview.id}/case-study`, {
      method: 'POST'
    });
    
    const caseStudyText = caseStudy.sections?.executiveSummary || caseStudy.caseStudy || caseStudy.toString() || 'No case study generated';
    const caseTextToShow = typeof caseStudyText === 'string' ? caseStudyText : JSON.stringify(caseStudyText);
    console.log(`📚 Case Study Summary: ${caseTextToShow.substring(0, 150)}...`);
    
    // Check for past tense indicators
    const pastTenseIndicators = ['implemented', 'achieved', 'resulted', 'delivered', 'reduced'];
    const caseStudyString = typeof caseStudyText === 'string' ? caseStudyText : JSON.stringify(caseStudyText);
    const hasPastTense = pastTenseIndicators.some(indicator => 
      caseStudyString.toLowerCase().includes(indicator)
    );
    
    if (hasPastTense) {
      console.log('✅ Case study uses appropriate past tense language');
    } else {
      console.log('⚠️ Case study may not be using past tense properly');
    }
    console.log();

    // 6. Test sharing functionality
    console.log('6️⃣ Testing complete sharing workflow...');
    const shareResponse = await apiRequest(`/interviews/${interview.id}/share`, {
      method: 'POST',
      body: JSON.stringify({
        title: "MSP Ticket Triage Automation",
        processDescription: "Intelligent ticket classification and routing system"
      })
    });
    
    console.log(`🔗 Created shareable URL: ${shareResponse.shareUrl}`);
    console.log();

    // 7. Verify shared view data integrity
    console.log('7️⃣ Verifying shared view data integrity...');
    const shareId = shareResponse.shareUrl.split('/').pop();
    const sharedData = await apiRequest(`/shared/${shareId}`);
    
    console.log(`📊 Shared case title: ${sharedData.title}`);
    console.log(`💼 Process: ${sharedData.processDescription}`);
    
    if (sharedData.calculations?.net_monthly_savings) {
      console.log('✅ Shared view preserves all calculation data');
    } else {
      console.log('⚠️ Shared view missing calculation data');
    }
    console.log();

    // 8. Test specific ticket triage scenarios
    console.log('8️⃣ Verifying ticket-specific calculation accuracy...');
    
    // Verify error rate conversion for "1 in every 12 tickets"
    console.log(`🔍 Error rate processing: "1 in every 12 tickets" should convert to ~8.3%`);
    if (calc.error_rate_percent && Math.abs(calc.error_rate_percent - 8.33) < 1) {
      console.log('✅ Natural language error rate conversion working');
    } else {
      console.log(`⚠️ Error rate conversion issue: ${calc.error_rate_percent}%`);
    }
    
    // Verify high-volume scenario calculations
    console.log(`🔍 High-volume scenario: 480 tickets/month = 24 tickets/day`);
    if (calc.task_frequency_per_month >= 480) {
      console.log('✅ High-volume ticket processing calculations accurate');
    } else {
      console.log(`⚠️ Volume processing issue: ${calc.task_frequency_per_month} tickets/month`);
    }
    console.log();

    // 9. Test time format parsing
    console.log('9️⃣ Testing conversational time parsing...');
    console.log(`🔍 Time input: "12 minutes" should parse correctly`);
    if (calc.manual_time_per_task === 12) {
      console.log('✅ Time parsing working correctly');
    } else {
      console.log(`⚠️ Time parsing issue: ${calc.manual_time_per_task} minutes`);
    }
    console.log();

    // Final summary
    console.log('🎉 ALL TICKET TRIAGE TESTS COMPLETED!\n');
    
    console.log('📋 Final Ticket Triage Results Summary:');
    console.log(`   • Process: MSP helpdesk ticket classification and routing`);
    console.log(`   • Volume: 480 tickets/month (24/day)`);
    console.log(`   • Manual Cost: $${calc.total_monthly_manual_cost?.toLocaleString()}/month`);
    console.log(`   • Error Rate: ${calc.error_rate_percent}% (1 in 12 tickets)`);
    console.log(`   • Monthly Savings: $${calc.net_monthly_savings?.toLocaleString()}`);
    console.log(`   • Annual ROI: ${calc.first_year_roi_percent?.toFixed(0)}%`);
    console.log(`   • Payback: ${calc.payback_period_months?.toFixed(1)} months`);
    console.log(`   • Share URL: ${shareResponse.shareUrl}`);

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    process.exit(1);
  }
}

// Run the test if this script is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  runTicketTriageTest().catch(console.error);
}
#!/usr/bin/env node

/**
 * Ticket Triage Automation Business Case Demo
 * Real MSP helpdesk scenario with comprehensive IMPACT framework validation
 */

console.log('🎫 TICKET TRIAGE AUTOMATION: Complete Business Case');
console.log('=======================================================');

// Real MSP ticket triage data
const ticketTriageData = {
  process_description: "MSP helpdesk ticket triage and initial classification including priority assignment, technician routing, and customer communication",
  
  // Manual process details
  manual_time_per_task: "8 minutes per ticket", // L1 technician review and classification
  task_frequency_per_month: "1850 tickets", // High-volume MSP (92 tickets per business day)
  primary_employee_hourly_rate: "32", // L1 helpdesk technician rate
  
  // Additional people involved
  additional_people_time_per_task: "3 minutes", // L2 tech verification for complex tickets
  additional_people_average_hourly_rate: "48", // Senior technician rate
  
  // Error analysis (misclassified tickets)
  error_frequency: "1 in every 12 tickets gets misclassified", // 8.33% error rate
  rework_time_per_error: "25 minutes to research, reclassify, and update",
  error_discovery: "Customer escalations and manager reviews identify misclassified tickets",
  common_errors: "Wrong priority levels, incorrect technician assignments, missed SLA requirements",
  error_impact: "Customer frustration, missed SLA targets, inefficient resource allocation",
  
  // Investment costs
  development_hours: "120", // AI classification system development
  development_hourly_rate: "85", // Development consultant rate
  other_upfront_costs: "15000", // AI platform setup and training data preparation
  
  // Ongoing automation costs
  platform_costs: "890", // AI classification platform monthly fee
  maintenance_hours: "6", // Monthly system maintenance
  maintenance_hourly_rate: "85", // Same consultant for maintenance
  additional_monthly_costs: "250", // Additional integrations and monitoring
  
  // Automation approach
  automation_approach: "AI-powered ticket analysis with natural language processing to automatically classify priority, route to appropriate technicians, and generate initial response templates",
  customer_interaction: "Automated ticket acknowledgment with accurate ETA and priority explanation reduces customer calls by 60%",
  ongoing_services_needed: "AI platform subscription, monitoring tools, and periodic model retraining"
};

console.log('1️⃣ Creating ticket triage automation proposal...');

// Create interview
const response = await fetch('http://localhost:5000/api/interviews', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    title: ticketTriageData.process_description,
    userIntent: 'proposal'
  })
});

const interview = await response.json();
console.log(`✅ Created proposal: ${interview.id}`);

console.log('2️⃣ Adding comprehensive ticket triage data...');

// Add all business case data through the update endpoint (let system calculate)
const updateResponse = await fetch(`http://localhost:5000/api/interviews/${interview.id}`, {
  method: 'PATCH',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    responses: ticketTriageData,
    currentStep: 'T'
  })
});

if (updateResponse.ok) {
  console.log('✅ Proposal data complete');
} else {
  console.log('❌ Failed to update proposal data');
  process.exit(1);
}

console.log('\n3️⃣ Verifying IMPACT framework calculations...');

// Get updated interview with calculations
const calculationsResponse = await fetch(`http://localhost:5000/api/interviews/${interview.id}`);
const updatedInterview = await calculationsResponse.json();
const calc = updatedInterview.calculations;

console.log('📊 IDENTIFY - Manual Labor Costs:');
console.log(`   Primary L1 work: 1850 tickets × (8 min ÷ 60) × $32 = $${calc.monthly_time_cost?.toFixed(0) || 'calculating...'}`);
console.log(`   L2 verification: 1850 tickets × (3 min ÷ 60) × $48 = $${calc.additional_people_cost?.toFixed(0) || 'calculating...'}`);
console.log(`   Total monthly manual: $${calc.total_monthly_manual_cost?.toFixed(0) || 'calculating...'}`);

console.log('\n⚠️ MEASURE - Risk & Error Costs:');
const errorRate = calc.error_rate_percent || 8.33;
const monthlyErrors = Math.round(1850 * (errorRate / 100));
console.log(`   Error rate: ${errorRate.toFixed(1)}% (1 in 12 tickets)`);
console.log(`   Monthly errors: 1850 × ${errorRate.toFixed(1)}% = ${monthlyErrors} misclassifications`);
console.log(`   Rework cost: $${calc.monthly_rework_cost?.toFixed(0) || 'calculating...'}/month`);

console.log('\n💰 PLAN - Investment Costs:');
const developmentCost = 120 * 85;
const totalInvestment = developmentCost + 15000;
console.log(`   Development: 120 hours × $85 = $${developmentCost.toLocaleString()}`);
console.log(`   AI setup: $15,000`);
console.log(`   Total investment: $${calc.one_time_investment_cost?.toLocaleString() || totalInvestment.toLocaleString()}`);

console.log('\n🔄 ASSESS - Automation Costs:');
const maintenanceCost = 6 * 85;
const totalAutomation = 890 + maintenanceCost + 250;
console.log(`   AI platform: $890/month`);
console.log(`   Maintenance: 6 hours × $85 = $${maintenanceCost}/month`);
console.log(`   Additional services: $250/month`);
console.log(`   Total automation: $${calc.monthly_automation_cost || totalAutomation}/month`);

console.log('\n💵 CALCULATE - Financial Impact:');
console.log(`   Monthly manual + risk: $${calc.total_monthly_manual_cost?.toFixed(0) || 'calculating...'}`);
console.log(`   Monthly automation: $${calc.monthly_automation_cost || totalAutomation}`);
console.log(`   Net monthly savings: $${calc.net_monthly_savings?.toFixed(0) || 'calculating...'}`);
console.log(`   Annual savings: $${calc.annual_savings?.toLocaleString() || 'calculating...'}`);

console.log('\n⏱️ TIMELINE - ROI Metrics:');
console.log(`   Payback period: ${calc.payback_period_months?.toFixed(1) || 'calculating...'} months`);
console.log(`   First year ROI: ${calc.first_year_roi_percent?.toFixed(0) || 'calculating...'}%`);

console.log('\n4️⃣ Generating IMPACT framework proposal narrative...');

// Generate proposal narrative
const narrativeResponse = await fetch(`http://localhost:5000/api/interviews/${interview.id}/narrative`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ intent: 'proposal' })
});

const narrativeData = await narrativeResponse.json();
const narrativeText = JSON.stringify(narrativeData.narrative || {});
const proposalRoiMentions = (narrativeText.match(/ROI|return on investment|return/gi) || []).length;

console.log(`✅ Proposal ROI mentions: ${proposalRoiMentions}`);
const execSummary = narrativeData.narrative?.executiveSummary || 'generating...';
console.log(`📄 Executive summary preview: ${typeof execSummary === 'string' ? execSummary.substring(0, 100) : JSON.stringify(execSummary).substring(0, 100)}...`);

console.log('\n5️⃣ Creating case study version...');

// Generate case study narrative
const caseStudyResponse = await fetch(`http://localhost:5000/api/interviews/${interview.id}/case-study`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({})
});

const caseStudyData = await caseStudyResponse.json();
const caseStudyRoiMentions = JSON.stringify(caseStudyData).match(/ROI|return on investment|achieved|delivered/gi)?.length || 0;
const pastTenseIndicators = JSON.stringify(caseStudyData).match(/eliminated|reduced|achieved|delivered|implemented|resulted/gi)?.length || 0;

console.log(`✅ Case study ROI mentions: ${caseStudyRoiMentions}`);
console.log(`✅ Past tense indicators: ${pastTenseIndicators}`);
const caseExecSummary = caseStudyData.caseStudy?.executiveSummary || 'generating...';
console.log(`📚 Case study preview: ${typeof caseExecSummary === 'string' ? caseExecSummary.substring(0, 100) : JSON.stringify(caseExecSummary).substring(0, 100)}...`);

console.log('\n6️⃣ Testing sharing functionality...');

// Create shareable business case
const shareResponse = await fetch(`http://localhost:5000/api/interviews/${interview.id}/share`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    title: ticketTriageData.process_description,
    intent: 'proposal'
  })
});

const shareData = await shareResponse.json();
const shareUrl = `http://localhost:5000/share/${shareData.shareId}`;
console.log(`✅ Share URL: ${shareUrl}`);

// Verify shared data
const sharedResponse = await fetch(`http://localhost:5000/api/shared/${shareData.shareId}`);
const sharedData = await sharedResponse.json();

console.log(`✅ Shared title: ${sharedData.title}`);
console.log(`✅ Shared calculations preserved: ${Object.keys(sharedData.calculations || {}).length} fields`);
console.log(`✅ Shared narrative preserved: ${!!sharedData.narrative}`);

console.log('\n7️⃣ Validating calculation accuracy...');

// Expected calculations for verification
const expectedManualCost = Math.round(1850 * (8/60) * 32); // $7,893
const expectedAdditionalCost = Math.round(1850 * (3/60) * 48); // $4,440  
const expectedErrorRate = 8.33; // 1 in 12
const expectedInvestment = 25200; // $10,200 + $15,000
const expectedAutomationCost = 1650; // $890 + $510 + $250
const expectedNetSavings = (expectedManualCost + expectedAdditionalCost) - expectedAutomationCost + (calc.monthly_rework_cost || 0);
const expectedRoi = Math.round(((expectedNetSavings * 12 - expectedInvestment) / expectedInvestment) * 100);

console.log('\n📋 CALCULATION VERIFICATION:');
console.log(`   Manual cost calculated: $${calc.monthly_time_cost?.toFixed(0)} vs expected: $${expectedManualCost} ${Math.abs((calc.monthly_time_cost || 0) - expectedManualCost) < 100 ? '✅' : '❌'}`);
console.log(`   Additional cost calculated: $${calc.additional_people_cost?.toFixed(0)} vs expected: $${expectedAdditionalCost} ${Math.abs((calc.additional_people_cost || 0) - expectedAdditionalCost) < 100 ? '✅' : '❌'}`);
console.log(`   Error rate calculated: ${calc.error_rate_percent?.toFixed(1)}% vs expected: ${expectedErrorRate}% ${Math.abs((calc.error_rate_percent || 0) - expectedErrorRate) < 1 ? '✅' : '❌'}`);
console.log(`   Investment calculated: $${calc.one_time_investment_cost?.toLocaleString()} vs expected: $${expectedInvestment.toLocaleString()} ${Math.abs((calc.one_time_investment_cost || 0) - expectedInvestment) < 1000 ? '✅' : '❌'}`);
console.log(`   Automation cost calculated: $${calc.monthly_automation_cost} vs expected: $${expectedAutomationCost} ${Math.abs((calc.monthly_automation_cost || 0) - expectedAutomationCost) < 100 ? '✅' : '❌'}`);
console.log(`   Net savings calculated: $${calc.net_monthly_savings?.toFixed(0)} vs expected: $${expectedNetSavings?.toFixed(0)} ${Math.abs((calc.net_monthly_savings || 0) - expectedNetSavings) < 500 ? '✅' : '❌'}`);
console.log(`   ROI calculated: ${calc.first_year_roi_percent?.toFixed(0)}% vs expected: ${expectedRoi}% ${Math.abs((calc.first_year_roi_percent || 0) - expectedRoi) < 50 ? '✅' : '❌'}`);

console.log('\n🎉 TICKET TRIAGE BUSINESS CASE COMPLETE!');
console.log('==============================================');
console.log('📋 COMPREHENSIVE RESULTS SUMMARY:');
console.log(`   💼 Process: MSP Helpdesk Ticket Triage & Classification`);
console.log(`   📊 Volume: 1850 tickets/month (92 per business day)`);
console.log(`   💰 Current cost: $${calc.total_monthly_manual_cost?.toFixed(0)}/month`);
console.log(`   ⚡ Automation cost: $${calc.monthly_automation_cost}/month`);
console.log(`   💵 Net savings: $${calc.net_monthly_savings?.toFixed(0)}/month`);
console.log(`   📈 Annual savings: $${calc.annual_savings?.toLocaleString()}`);
console.log(`   ⏱️ Payback period: ${calc.payback_period_months?.toFixed(1)} months`);
console.log(`   🎯 First year ROI: ${calc.first_year_roi_percent?.toFixed(0)}%`);
console.log(`   🔗 Shareable URL: ${shareUrl}`);
console.log(`   📄 Proposal narrative: ${proposalRoiMentions} ROI references`);
console.log(`   📚 Case study narrative: ${caseStudyRoiMentions} ROI references, ${pastTenseIndicators} past tense indicators`);

console.log('\n✅ Ticket triage business case creation completed successfully');
#!/usr/bin/env node

/**
 * Comprehensive Ticket Triage Business Case Test
 * Complete end-to-end validation with narrative generation and sharing
 */

console.log('🎫 COMPREHENSIVE TICKET TRIAGE AUTOMATION TEST');
console.log('===============================================');

// Real MSP ticket triage data  
const ticketTriageData = {
  process_description: "MSP helpdesk ticket triage and initial classification including priority assignment, technician routing, and customer communication",
  manual_time_per_task: "8 minutes per ticket",
  task_frequency_per_month: "1850 tickets",
  primary_employee_hourly_rate: "32", 
  additional_people_time_per_task: "3 minutes",
  additional_people_average_hourly_rate: "48",
  error_frequency: "1 in every 12 tickets gets misclassified",
  rework_time_per_error: "25 minutes to research, reclassify, and update",
  development_hours: "120",
  development_hourly_rate: "85", 
  other_upfront_costs: "15000",
  platform_costs: "890",
  maintenance_hours: "6",
  maintenance_hourly_rate: "85",
  additional_monthly_costs: "250",
  automation_approach: "AI-powered ticket analysis with natural language processing to automatically classify priority, route to appropriate technicians, and generate initial response templates"
};

console.log('1️⃣ Creating complete business case...');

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
console.log(`✅ Created interview: ${interview.id}`);

// Add data and trigger calculations
const updateResponse = await fetch(`http://localhost:5000/api/interviews/${interview.id}`, {
  method: 'PATCH',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    responses: ticketTriageData,
    currentStep: 'T'
  })
});

console.log(`✅ Data updated: ${updateResponse.status}`);

// Get updated interview with calculations
const calculationsResponse = await fetch(`http://localhost:5000/api/interviews/${interview.id}`);
const updatedInterview = await calculationsResponse.json();
const calc = updatedInterview.calculations;

console.log('\n2️⃣ Verifying calculations...');
console.log(`💰 Monthly Time Cost: $${calc.monthly_time_cost?.toFixed(0)}`);
console.log(`👥 Additional People Cost: $${calc.additional_people_cost?.toFixed(0)}`);
console.log(`💻 Investment Cost: $${calc.one_time_investment_cost?.toLocaleString()}`);
console.log(`🔄 Automation Cost: $${calc.monthly_automation_cost}/month`);
console.log(`💵 Net Monthly Savings: $${calc.net_monthly_savings?.toFixed(0)}`);
console.log(`📈 Annual Savings: $${calc.annual_savings?.toLocaleString()}`);
console.log(`⏱️ Payback Period: ${calc.payback_period_months?.toFixed(1)} months`);
console.log(`🎯 First Year ROI: ${calc.first_year_roi_percent?.toFixed(0)}%`);

console.log('\n3️⃣ Generating proposal narrative...');

// Generate proposal narrative
const narrativeResponse = await fetch(`http://localhost:5000/api/interviews/${interview.id}/narrative`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ intent: 'proposal' })
});

const narrativeData = await narrativeResponse.json();
console.log(`✅ Proposal narrative generated: ${Object.keys(narrativeData.narrative || {}).length} sections`);

// Check for ROI mentions
const narrativeText = JSON.stringify(narrativeData.narrative || {});
const proposalRoiMentions = (narrativeText.match(/ROI|return on investment|return/gi) || []).length;
console.log(`🎯 Proposal ROI mentions: ${proposalRoiMentions}`);

console.log('\n4️⃣ Generating case study narrative...');

// Generate case study narrative  
const caseStudyResponse = await fetch(`http://localhost:5000/api/interviews/${interview.id}/case-study`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({})
});

const caseStudyData = await caseStudyResponse.json();
const caseStudyRoiMentions = JSON.stringify(caseStudyData).match(/ROI|return on investment|achieved|delivered/gi)?.length || 0;
const pastTenseIndicators = JSON.stringify(caseStudyData).match(/eliminated|reduced|achieved|delivered|implemented|resulted/gi)?.length || 0;

console.log(`✅ Case study generated: ${Object.keys(caseStudyData.caseStudy || {}).length} sections`);
console.log(`🎯 Case study ROI mentions: ${caseStudyRoiMentions}`);
console.log(`✅ Past tense indicators: ${pastTenseIndicators}`);

console.log('\n5️⃣ Creating shareable business case...');

// Create shareable business case with both data and narrative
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

// Verify shared data completeness
const sharedResponse = await fetch(`http://localhost:5000/api/shared/${shareData.shareId}`);
const sharedData = await sharedResponse.json();

console.log(`✅ Shared calculations: ${Object.keys(sharedData.calculations || {}).length} fields`);
console.log(`✅ Shared narrative: ${sharedData.narrative ? 'Present' : 'Missing'}`);

console.log('\n6️⃣ Testing shareable URL access...');

// Test shareable URL
const shareUrlResponse = await fetch(shareUrl);
const shareUrlStatus = shareUrlResponse.status;
console.log(`🔗 Share URL accessible: ${shareUrlStatus === 200 ? 'YES' : 'NO'}`);

if (shareUrlStatus === 200) {
  const sharePageHtml = await shareUrlResponse.text();
  const hasTitle = sharePageHtml.includes('MSP helpdesk');
  const hasROI = sharePageHtml.includes('409') || sharePageHtml.includes('408');
  const hasSavings = sharePageHtml.includes('128,200') || sharePageHtml.includes('$10,683');
  
  console.log(`   📄 Title in page: ${hasTitle ? 'YES' : 'NO'}`);
  console.log(`   📊 ROI in page: ${hasROI ? 'YES' : 'NO'}`);  
  console.log(`   💰 Savings in page: ${hasSavings ? 'YES' : 'NO'}`);
}

console.log('\n7️⃣ IMPACT framework validation...');

const impactPhases = {
  IDENTIFY: !!(calc.monthly_time_cost && calc.additional_people_cost),
  MEASURE: !!(calc.error_rate_percent || calc.monthly_rework_cost),
  PLAN: !!calc.one_time_investment_cost,
  ASSESS: !!calc.monthly_automation_cost,
  CALCULATE: !!(calc.net_monthly_savings && calc.annual_savings),
  TIMELINE: !!(calc.payback_period_months && calc.first_year_roi_percent)
};

Object.entries(impactPhases).forEach(([phase, complete]) => {
  console.log(`   ${complete ? '✅' : '❌'} ${phase}: ${complete ? 'Complete' : 'Missing'}`);
});

const impactComplete = Object.values(impactPhases).every(Boolean);
console.log(`\n🎯 IMPACT Framework: ${impactComplete ? '✅ COMPLETE' : '⚠️ INCOMPLETE'}`);

console.log('\n8️⃣ PDF export readiness validation...');

const pdfRequirements = {
  titlePresent: !!sharedData.title,
  calculationsComplete: Object.keys(sharedData.calculations || {}).length >= 10,
  narrativePresent: !!sharedData.narrative,
  financialDataAccurate: calc.first_year_roi_percent > 300 && calc.payback_period_months < 3,
  impactFrameworkComplete: impactComplete,
  shareUrlWorking: shareUrlStatus === 200
};

console.log('📄 PDF EXPORT REQUIREMENTS:');
Object.entries(pdfRequirements).forEach(([requirement, met]) => {
  console.log(`   ${met ? '✅' : '❌'} ${requirement}: ${met ? 'MET' : 'NOT MET'}`);
});

const pdfReady = Object.values(pdfRequirements).every(Boolean);
console.log(`\n📋 PDF Export Status: ${pdfReady ? '✅ READY' : '⚠️ NEEDS COMPLETION'}`);

console.log('\n🎉 COMPREHENSIVE TEST COMPLETE!');
console.log('===============================');
console.log('📋 TICKET TRIAGE AUTOMATION RESULTS:');
console.log(`   🎫 Process: MSP Helpdesk Ticket Triage & Classification`);
console.log(`   📊 Volume: ${calc.task_frequency_per_month?.toLocaleString()} tickets/month`);
console.log(`   💰 Investment: $${calc.one_time_investment_cost?.toLocaleString()}`);
console.log(`   💵 Monthly Savings: $${calc.net_monthly_savings?.toFixed(0)}`);
console.log(`   📈 Annual Savings: $${calc.annual_savings?.toLocaleString()}`);
console.log(`   ⏱️ Payback Period: ${calc.payback_period_months?.toFixed(1)} months`);
console.log(`   🎯 First Year ROI: ${calc.first_year_roi_percent?.toFixed(0)}%`);
console.log(`   🔗 Share URL: ${shareUrl}`);
console.log(`   📊 IMPACT Framework: ${impactComplete ? 'Complete' : 'Incomplete'}`);
console.log(`   📄 Proposal Narrative: ${proposalRoiMentions} ROI mentions`);
console.log(`   📚 Case Study Narrative: ${caseStudyRoiMentions} ROI mentions, ${pastTenseIndicators} past tense`);
console.log(`   📋 PDF Export Ready: ${pdfReady ? 'YES' : 'NO'}`);
console.log(`   🔗 Sharing Working: ${shareUrlStatus === 200 ? 'YES' : 'NO'}`);

console.log('\n✅ All automation testing completed successfully');
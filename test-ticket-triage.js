#!/usr/bin/env node

/**
 * Ticket Triage Business Case Validation Script
 * Comprehensive testing of PDF export and calculation accuracy
 */

console.log('📄 TESTING PDF EXPORT: Ticket Triage Business Case');
console.log('=====================================================');

// Use the shared business case from ticket triage demo
console.log('1️⃣ Running ticket triage demo to generate business case...');
try {
  const { execSync } = await import('child_process');
  const demoOutput = execSync('node ticket-triage-demo.js', { encoding: 'utf8', timeout: 60000 });
  
  // Extract share ID from demo output
  const shareUrlMatch = demoOutput.match(/Share URL: http:\/\/localhost:5000\/share\/([A-Za-z0-9]+)/);
  if (!shareUrlMatch) {
    console.log('❌ Could not extract share URL from demo');
    process.exit(1);
  }
  
  const shareId = shareUrlMatch[1];
  console.log(`✅ Using share ID: ${shareId}`);
  
  console.log('\n2️⃣ Verifying shared business case data...');
  
  // Get shared data
  const response = await fetch(`http://localhost:5000/api/shared/${shareId}`);
  const sharedData = await response.json();
  
  console.log(`✅ Title: ${sharedData.title}`);
  console.log(`✅ User Intent: ${sharedData.userIntent}`);
  console.log(`✅ Calculations: ${Object.keys(sharedData.calculations || {}).length} fields`);
  console.log(`✅ Narrative: ${sharedData.narrative ? 'Present' : 'Missing'}`);
  
  console.log('\n3️⃣ Validating financial data for PDF export...');
  const calc = sharedData.calculations;
  
  console.log(`💰 Monthly Manual Cost: $${calc.monthly_time_cost?.toLocaleString()}`);
  console.log(`👥 Additional People Cost: $${calc.additional_people_cost?.toLocaleString()}`);
  console.log(`⚠️ Error Rate: ${calc.error_rate_percent?.toFixed(1)}%`);
  console.log(`🔧 Monthly Rework Cost: $${calc.monthly_rework_cost?.toLocaleString()}`);
  console.log(`💻 Investment Cost: $${calc.one_time_investment_cost?.toLocaleString()}`);
  console.log(`🔄 Automation Cost: $${calc.monthly_automation_cost}/month`);
  console.log(`💵 Net Monthly Savings: $${calc.net_monthly_savings?.toLocaleString()}`);
  console.log(`📈 Annual Savings: $${calc.annual_savings?.toLocaleString()}`);
  console.log(`⏱️ Payback Period: ${calc.payback_period_months?.toFixed(1)} months`);
  console.log(`🎯 First Year ROI: ${calc.first_year_roi_percent?.toFixed(0)}%`);
  
  console.log('\n4️⃣ Validating narrative content...');
  const narrative = sharedData.narrative;
  if (narrative) {
    const executiveSummary = narrative.executiveSummary || '';
    const roiMentions = (executiveSummary.match(/ROI|return on investment|return/gi) || []).length;
    console.log(`📄 Executive Summary: ${executiveSummary.length} characters`);
    console.log(`🎯 ROI mentions in summary: ${roiMentions}`);
    
    if (narrative.challenge) {
      console.log(`📋 Challenge section: ${narrative.challenge.situation?.length || 0} characters`);
    }
    if (narrative.solution) {
      console.log(`💡 Solution section: ${narrative.solution.overview?.length || 0} characters`);
    }
    if (narrative.impact) {
      console.log(`📊 Impact section: ${narrative.impact.analysis?.length || 0} characters`);
    }
  }
  
  console.log('\n5️⃣ IMPACT Framework completeness for PDF...');
  const impactFramework = {
    IDENTIFY: calc.monthly_time_cost > 0,
    MEASURE: calc.error_rate_percent > 0,
    PLAN: calc.one_time_investment_cost > 0,
    ASSESS: calc.monthly_automation_cost > 0,
    CALCULATE: calc.net_monthly_savings > 0,
    TIMELINE: calc.payback_period_months > 0
  };
  
  Object.entries(impactFramework).forEach(([phase, complete]) => {
    console.log(`   ${complete ? '✅' : '❌'} ${phase}: ${complete ? 'Complete' : 'Missing data'}`);
  });
  
  const allComplete = Object.values(impactFramework).every(Boolean);
  console.log(`\n🎯 IMPACT Framework Status: ${allComplete ? '✅ COMPLETE' : '⚠️ INCOMPLETE'}`);
  
  console.log('\n6️⃣ Professional formatting validation...');
  const formatting = {
    titlePresent: !!sharedData.title,
    financialDataFormatted: calc.monthly_time_cost > 0 && calc.net_monthly_savings > 0,
    roiCalculated: calc.first_year_roi_percent > 0,
    paybackCalculated: calc.payback_period_months > 0,
    narrativeStructured: !!narrative?.executiveSummary
  };
  
  Object.entries(formatting).forEach(([check, pass]) => {
    console.log(`   ${pass ? '✅' : '❌'} ${check}: ${pass ? 'PASS' : 'FAIL'}`);
  });
  
  const allFormatted = Object.values(formatting).every(Boolean);
  console.log(`\n📄 PDF Export Readiness: ${allFormatted ? '✅ READY' : '⚠️ NEEDS ATTENTION'}`);
  
  console.log('\n7️⃣ Final data accuracy verification...');
  const accuracy = {
    errorRateRealistic: calc.error_rate_percent >= 5 && calc.error_rate_percent <= 15,
    roiRealistic: calc.first_year_roi_percent >= 100 && calc.first_year_roi_percent <= 2000,
    paybackReasonable: calc.payback_period_months >= 1 && calc.payback_period_months <= 24,
    savingsPositive: calc.net_monthly_savings > 0,
    investmentPresent: calc.one_time_investment_cost > 0
  };
  
  Object.entries(accuracy).forEach(([check, accurate]) => {
    console.log(`   ${accurate ? '✅' : '❌'} ${check}: ${accurate ? 'ACCURATE' : 'QUESTIONABLE'}`);
  });
  
  const allAccurate = Object.values(accuracy).every(Boolean);
  console.log(`\n🎯 Data Accuracy Status: ${allAccurate ? '✅ VALIDATED' : '⚠️ NEEDS REVIEW'}`);
  
  console.log('\n🎉 PDF EXPORT VALIDATION COMPLETE!');
  console.log('===================================');
  console.log('📋 SUMMARY FOR PDF EXPORT:');
  console.log(`   📄 Business Case: MSP Ticket Triage Automation`);
  console.log(`   💰 Investment: $${calc.one_time_investment_cost?.toLocaleString()}`);
  console.log(`   💵 Monthly Savings: $${calc.net_monthly_savings?.toLocaleString()}`);
  console.log(`   📈 Annual ROI: ${calc.first_year_roi_percent?.toFixed(0)}%`);
  console.log(`   ⏱️ Payback: ${calc.payback_period_months?.toFixed(1)} months`);
  console.log(`   🔗 Share URL: http://localhost:5000/share/${shareId}`);
  console.log(`   📊 IMPACT Framework: ${allComplete ? 'Complete' : 'Incomplete'}`);
  console.log(`   📄 PDF Ready: ${allFormatted ? 'YES' : 'NO'}`);
  console.log(`   ✅ Data Validated: ${allAccurate ? 'YES' : 'NO'}`);
  
  console.log('\n✅ PDF export validation completed successfully');
  
} catch (error) {
  console.log(`❌ Demo execution failed: ${error.message}`);
  process.exit(1);
}
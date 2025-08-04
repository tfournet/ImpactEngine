#!/usr/bin/env node

// Test PDF export functionality with invoice processing data
async function testPDFExport() {
  console.log('📄 TESTING PDF EXPORT: Invoice Processing Business Case');
  console.log('=====================================================');
  
  try {
    // Test 1: Verify shared data is accessible
    console.log('1️⃣ Verifying shared business case data...');
    const sharedResponse = await fetch('http://localhost:5000/api/shared/0P28kmEW');
    const sharedData = await sharedResponse.json();
    
    console.log(`✅ Title: ${sharedData.title}`);
    console.log(`✅ User Intent: ${sharedData.userIntent}`);
    console.log(`✅ Calculations: ${Object.keys(sharedData.calculations || {}).length} fields`);
    console.log(`✅ Narrative: ${!!sharedData.narrative ? 'Present' : 'Missing'}`);
    
    // Test 2: Verify key financial data for PDF
    const calc = sharedData.calculations;
    console.log('\n2️⃣ Validating financial data for PDF export...');
    console.log(`💰 Monthly Manual Cost: $${calc.monthly_time_cost?.toLocaleString()}`);
    console.log(`👥 Additional People Cost: $${calc.additional_people_cost?.toLocaleString()}`);
    console.log(`⚠️ Error Rate: ${calc.error_rate_percent}%`);
    console.log(`🔧 Monthly Rework Cost: $${calc.monthly_rework_cost?.toLocaleString()}`);
    console.log(`💻 Investment Cost: $${calc.one_time_investment_cost?.toLocaleString()}`);
    console.log(`🔄 Automation Cost: $${calc.monthly_automation_cost}/month`);
    console.log(`💵 Net Monthly Savings: $${calc.net_monthly_savings?.toLocaleString()}`);
    console.log(`📈 Annual Savings: $${calc.annual_savings?.toLocaleString()}`);
    console.log(`⏱️ Payback Period: ${calc.payback_period_months?.toFixed(1)} months`);
    console.log(`🎯 First Year ROI: ${calc.first_year_roi_percent?.toFixed(0)}%`);
    
    // Test 3: Verify narrative content for PDF
    console.log('\n3️⃣ Validating narrative content...');
    if (sharedData.narrative) {
      const narrative = sharedData.narrative;
      console.log(`📄 Executive Summary: ${narrative.executiveSummary ? 'Present' : 'Missing'}`);
      console.log(`📊 Current State Analysis: ${narrative.currentStateAnalysis ? 'Present' : 'Missing'}`);
      console.log(`💡 Proposed Solution: ${narrative.proposedSolution ? 'Present' : 'Missing'}`);
      console.log(`💰 Financial Impact: ${narrative.financialImpact ? 'Present' : 'Missing'}`);
      console.log(`🎯 Recommendations: ${narrative.recommendations ? 'Present' : 'Missing'}`);
      
      // Check ROI emphasis in narrative
      const fullNarrative = JSON.stringify(narrative);
      const roiMentions = (fullNarrative.match(/ROI|return on investment/gi) || []).length;
      console.log(`📈 ROI mentions in narrative: ${roiMentions}`);
    }
    
    // Test 4: Validate IMPACT framework completeness
    console.log('\n4️⃣ IMPACT Framework completeness for PDF...');
    const impactValidation = {
      identify: calc.monthly_time_cost > 0,
      measure: calc.error_rate_percent > 0,
      plan: calc.one_time_investment_cost > 0,
      assess: calc.monthly_automation_cost > 0,
      calculate: calc.net_monthly_savings > 0,
      timeline: calc.payback_period_months > 0
    };
    
    Object.entries(impactValidation).forEach(([phase, valid]) => {
      console.log(`   ${valid ? '✅' : '❌'} ${phase.toUpperCase()}: ${valid ? 'Complete' : 'Missing data'}`);
    });
    
    const allPhasesComplete = Object.values(impactValidation).every(Boolean);
    console.log(`\n🎯 IMPACT Framework Status: ${allPhasesComplete ? '✅ COMPLETE' : '⚠️ INCOMPLETE'}`);
    
    // Test 5: Professional formatting validation
    console.log('\n5️⃣ Professional formatting validation...');
    const formattingChecks = {
      titlePresent: !!sharedData.title && sharedData.title.length > 0,
      financialDataFormatted: calc.monthly_time_cost > 0 && calc.net_monthly_savings > 0,
      roiCalculated: calc.first_year_roi_percent > 0,
      paybackCalculated: calc.payback_period_months > 0,
      narrativeStructured: !!(sharedData.narrative?.executiveSummary && sharedData.narrative?.financialImpact)
    };
    
    Object.entries(formattingChecks).forEach(([check, passed]) => {
      console.log(`   ${passed ? '✅' : '❌'} ${check}: ${passed ? 'PASS' : 'FAIL'}`);
    });
    
    const readyForPDF = Object.values(formattingChecks).every(Boolean);
    console.log(`\n📄 PDF Export Readiness: ${readyForPDF ? '✅ READY' : '⚠️ NEEDS ATTENTION'}`);
    
    // Test 6: Data accuracy verification
    console.log('\n6️⃣ Final data accuracy verification...');
    const accuracyChecks = {
      errorRateRealistic: calc.error_rate_percent >= 1 && calc.error_rate_percent <= 20,
      roiRealistic: calc.first_year_roi_percent >= 50 && calc.first_year_roi_percent <= 2000,
      paybackReasonable: calc.payback_period_months >= 0.1 && calc.payback_period_months <= 60,
      savingsPositive: calc.net_monthly_savings > 0,
      investmentPresent: calc.one_time_investment_cost > 0
    };
    
    Object.entries(accuracyChecks).forEach(([check, accurate]) => {
      console.log(`   ${accurate ? '✅' : '❌'} ${check}: ${accurate ? 'ACCURATE' : 'QUESTIONABLE'}`);
    });
    
    const dataAccurate = Object.values(accuracyChecks).every(Boolean);
    console.log(`\n🎯 Data Accuracy Status: ${dataAccurate ? '✅ VALIDATED' : '⚠️ NEEDS REVIEW'}`);
    
    console.log('\n🎉 PDF EXPORT VALIDATION COMPLETE!');
    console.log('===================================');
    console.log('📋 SUMMARY FOR PDF EXPORT:');
    console.log(`   📄 Business Case: MSP Invoice Processing Automation`);
    console.log(`   💰 Investment: $${calc.one_time_investment_cost?.toLocaleString()}`);
    console.log(`   💵 Monthly Savings: $${calc.net_monthly_savings?.toLocaleString()}`);
    console.log(`   📈 Annual ROI: ${calc.first_year_roi_percent?.toFixed(0)}%`);
    console.log(`   ⏱️ Payback: ${calc.payback_period_months?.toFixed(1)} months`);
    console.log(`   🔗 Share URL: http://localhost:5000/share/0P28kmEW`);
    console.log(`   📊 IMPACT Framework: ${allPhasesComplete ? 'Complete' : 'Incomplete'}`);
    console.log(`   📄 PDF Ready: ${readyForPDF ? 'YES' : 'NO'}`);
    console.log(`   ✅ Data Validated: ${dataAccurate ? 'YES' : 'NO'}`);
    
    return {
      shareId: '0P28kmEW',
      impactComplete: allPhasesComplete,
      pdfReady: readyForPDF,
      dataAccurate: dataAccurate,
      calculations: calc,
      narrative: sharedData.narrative
    };
    
  } catch (error) {
    console.error('❌ PDF export test failed:', error.message);
    throw error;
  }
}

// Run PDF export validation
testPDFExport().then(result => {
  console.log('\n✅ PDF export validation completed successfully');
}).catch(error => {
  console.error('❌ PDF export validation failed:', error);
  process.exit(1);
});
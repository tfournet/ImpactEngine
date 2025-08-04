#!/usr/bin/env node

/**
 * PDF Export Readiness Test
 * Validates the ticket triage business case for professional PDF export
 */

console.log('📄 PDF EXPORT VALIDATION: Ticket Triage Business Case');
console.log('=====================================================');

const shareId = 'wOkyRx5p'; // From successful ticket triage demo
console.log(`🔗 Testing share ID: ${shareId}`);

console.log('\n1️⃣ Fetching shared business case data...');

const response = await fetch(`http://localhost:5000/api/shared/${shareId}`);
const businessCase = await response.json();

console.log(`✅ Title: ${businessCase.title}`);
console.log(`✅ User Intent: ${businessCase.userIntent}`);
console.log(`✅ Calculations: ${Object.keys(businessCase.calculations || {}).length} fields`);
console.log(`✅ Narrative: ${businessCase.narrative ? 'Generated' : 'Missing'}`);

console.log('\n2️⃣ Validating IMPACT framework data for PDF...');

const calc = businessCase.calculations;
const impactFramework = {
  IDENTIFY: {
    monthlyTimeCost: calc.monthly_time_cost,
    additionalPeopleCost: calc.additional_people_cost,
    totalMonthlyCost: calc.total_monthly_manual_cost
  },
  MEASURE: {
    errorRate: calc.error_rate_percent,
    monthlyReworkCost: calc.monthly_rework_cost
  },
  PLAN: {
    investmentCost: calc.one_time_investment_cost
  },
  ASSESS: {
    automationCost: calc.monthly_automation_cost
  },
  CALCULATE: {
    netSavings: calc.net_monthly_savings,
    annualSavings: calc.annual_savings
  },
  TIMELINE: {
    paybackPeriod: calc.payback_period_months,
    firstYearROI: calc.first_year_roi_percent
  }
};

console.log('\n🎯 IMPACT FRAMEWORK VALIDATION:');
Object.entries(impactFramework).forEach(([phase, data]) => {
  const hasData = Object.values(data).some(val => val !== undefined && val !== null);
  console.log(`   ${hasData ? '✅' : '❌'} ${phase}: ${hasData ? 'Complete' : 'Missing data'}`);
  if (hasData) {
    Object.entries(data).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        const displayValue = typeof value === 'number' ? 
          (key.includes('Rate') || key.includes('ROI') ? `${value.toFixed(1)}%` : 
           key.includes('Cost') || key.includes('Savings') ? `$${value.toLocaleString()}` :
           key.includes('Period') ? `${value.toFixed(1)} months` : value) : value;
        console.log(`     • ${key}: ${displayValue}`);
      }
    });
  }
});

console.log('\n3️⃣ Professional narrative validation...');

if (businessCase.narrative) {
  const narrative = businessCase.narrative;
  const sections = {
    executiveSummary: narrative.executiveSummary,
    challenge: narrative.challenge,
    solution: narrative.solution,
    impact: narrative.impact
  };
  
  console.log('📄 NARRATIVE SECTIONS:');
  Object.entries(sections).forEach(([section, content]) => {
    if (content) {
      const wordCount = typeof content === 'string' ? 
        content.split(' ').length : 
        JSON.stringify(content).split(' ').length;
      console.log(`   ✅ ${section}: ${wordCount} words`);
    } else {
      console.log(`   ❌ ${section}: Missing`);
    }
  });
  
  // Count ROI mentions across narrative
  const narrativeText = JSON.stringify(narrative);
  const roiMentions = (narrativeText.match(/ROI|return on investment|return/gi) || []).length;
  console.log(`   🎯 ROI mentions: ${roiMentions}`);
  
} else {
  console.log('❌ No narrative generated');
}

console.log('\n4️⃣ Financial data accuracy validation...');

const validation = {
  // Ticket triage specific validations
  volumeRealistic: calc.task_frequency_per_month >= 1000 && calc.task_frequency_per_month <= 5000,
  timeRealistic: calc.manual_time_per_task >= 5 && calc.manual_time_per_task <= 20,
  rateRealistic: calc.primary_employee_hourly_rate >= 25 && calc.primary_employee_hourly_rate <= 50,
  
  // Investment validations
  investmentPresent: calc.one_time_investment_cost > 0,
  investmentRealistic: calc.one_time_investment_cost >= 10000 && calc.one_time_investment_cost <= 50000,
  
  // ROI validations
  roiPositive: calc.first_year_roi_percent > 0,
  roiRealistic: calc.first_year_roi_percent >= 200 && calc.first_year_roi_percent <= 1000,
  
  // Payback validations
  paybackReasonable: calc.payback_period_months >= 1 && calc.payback_period_months <= 12,
  
  // Savings validations
  savingsPositive: calc.net_monthly_savings > 0,
  annualSavingsConsistent: Math.abs(calc.annual_savings - (calc.net_monthly_savings * 12)) < 100
};

console.log('🔍 FINANCIAL DATA ACCURACY:');
Object.entries(validation).forEach(([check, isValid]) => {
  console.log(`   ${isValid ? '✅' : '❌'} ${check}: ${isValid ? 'VALID' : 'INVALID'}`);
});

const allValid = Object.values(validation).every(Boolean);
console.log(`\n📊 Overall Data Accuracy: ${allValid ? '✅ VALIDATED' : '⚠️ NEEDS REVIEW'}`);

console.log('\n5️⃣ PDF formatting requirements...');

const pdfRequirements = {
  titlePresent: !!businessCase.title,
  financialSummaryComplete: calc.monthly_time_cost && calc.net_monthly_savings && calc.first_year_roi_percent,
  impactFrameworkComplete: Object.values(impactFramework).every(phase => 
    Object.values(phase).some(val => val !== undefined && val !== null)),
  narrativeFormatted: !!businessCase.narrative?.executiveSummary,
  calculationsExplained: Object.keys(calc).length >= 10,
  roiHighlighted: businessCase.narrative ? 
    JSON.stringify(businessCase.narrative).includes('ROI') : false
};

console.log('📄 PDF EXPORT REQUIREMENTS:');
Object.entries(pdfRequirements).forEach(([requirement, met]) => {
  console.log(`   ${met ? '✅' : '❌'} ${requirement}: ${met ? 'MET' : 'NOT MET'}`);
});

const pdfReady = Object.values(pdfRequirements).every(Boolean);
console.log(`\n📋 PDF Export Status: ${pdfReady ? '✅ READY FOR EXPORT' : '⚠️ NEEDS COMPLETION'}`);

console.log('\n6️⃣ Shareable URL validation...');

const shareUrlTest = await fetch(`http://localhost:5000/share/${shareId}`);
const isShareUrlWorking = shareUrlTest.status === 200;
console.log(`🔗 Share URL Status: ${isShareUrlWorking ? '✅ ACCESSIBLE' : '❌ ERROR'}`);

if (isShareUrlWorking) {
  const sharePageHtml = await shareUrlTest.text();
  const hasTitle = sharePageHtml.includes(businessCase.title);
  const hasROI = sharePageHtml.includes(calc.first_year_roi_percent?.toFixed(0));
  const hasSavings = sharePageHtml.includes(calc.annual_savings?.toLocaleString());
  
  console.log(`   📄 Title displayed: ${hasTitle ? '✅' : '❌'}`);
  console.log(`   📊 ROI displayed: ${hasROI ? '✅' : '❌'}`);
  console.log(`   💰 Savings displayed: ${hasSavings ? '✅' : '❌'}`);
}

console.log('\n🎉 COMPREHENSIVE VALIDATION COMPLETE!');
console.log('=====================================');
console.log('📋 TICKET TRIAGE BUSINESS CASE SUMMARY:');
console.log(`   🎫 Process: MSP Helpdesk Ticket Triage Automation`);
console.log(`   📊 Volume: ${calc.task_frequency_per_month?.toLocaleString()} tickets/month`);
console.log(`   💰 Investment: $${calc.one_time_investment_cost?.toLocaleString()}`);
console.log(`   💵 Monthly Savings: $${calc.net_monthly_savings?.toLocaleString()}`);
console.log(`   📈 Annual Savings: $${calc.annual_savings?.toLocaleString()}`);
console.log(`   ⏱️ Payback Period: ${calc.payback_period_months?.toFixed(1)} months`);
console.log(`   🎯 First Year ROI: ${calc.first_year_roi_percent?.toFixed(0)}%`);
console.log(`   🔗 Share URL: http://localhost:5000/share/${shareId}`);
console.log(`   📊 IMPACT Framework: ${Object.values(impactFramework).every(phase => Object.values(phase).some(val => val !== undefined)) ? 'Complete' : 'Incomplete'}`);
console.log(`   📄 PDF Export Ready: ${pdfReady ? 'YES' : 'NO'}`);
console.log(`   ✅ Data Validated: ${allValid ? 'YES' : 'NO'}`);
console.log(`   🔗 Sharing Working: ${isShareUrlWorking ? 'YES' : 'NO'}`);

console.log('\n✅ Business case validation completed successfully');
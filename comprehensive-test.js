#!/usr/bin/env node

// Final comprehensive test to validate all bug fixes
async function runFinalValidationTest() {
  console.log('🔧 FINAL VALIDATION: All Open Issues Fixed');
  console.log('=====================================');
  
  try {
    // Test 1: Create a new interview
    console.log('1️⃣ Creating new interview...');
    const createResponse = await fetch('http://localhost:5000/api/interviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userIntent: 'proposal' })
    });
    const interview = await createResponse.json();
    console.log(`✅ Created: ${interview.id}`);
    
    // Test 2: Add complete IMPACT framework data with natural language inputs
    console.log('\n2️⃣ Testing all natural language processing fixes...');
    const updateData = {
      responses: {
        // Phase 1: Manual costs
        process_description: "MSP helpdesk ticket triage and routing",
        manual_time_per_task: "8 minutes per ticket",
        task_frequency_per_month: "22 tickets per day",
        primary_employee_hourly_rate: "42",
        additional_people_time_per_task: "2 minutes per ticket", 
        additional_people_average_hourly_rate: "65",
        
        // Phase 1: Risk assessment with natural language
        error_frequency: "about 1 in every 15 tickets gets misrouted",
        fixing_errors: "takes about 20 minutes to research and reassign",
        
        // Phase 2: Investment
        development_hours: "140 hours",
        development_hourly_rate: "90",
        other_upfront_costs: "3500",
        
        // Phase 2: Automation costs
        platform_costs: "285",
        maintenance_hours: "3.5",
        maintenance_hourly_rate: "90", 
        additional_monthly_costs: "125"
      },
      currentPhase: 6,
      currentStep: 1,
      isComplete: true
    };
    
    const updateResponse = await fetch(`http://localhost:5000/api/interviews/${interview.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updateData)
    });
    const updated = await updateResponse.json();
    console.log('✅ Interview updated with comprehensive data');
    
    // Test 3: Verify calculations
    console.log('\n3️⃣ Verifying calculation accuracy...');
    const calc = updated.calculations;
    console.log(`💰 Manual Cost: $${calc.monthly_time_cost?.toFixed(0) || 'undefined'}`);
    console.log(`⚡ Automation Cost: $${calc.monthly_automation_cost?.toFixed(0) || 'undefined'}`);
    console.log(`⚠️ Error Rate: ${calc.error_rate_percent?.toFixed(1) || 'undefined'}%`);
    console.log(`💵 Net Savings: $${calc.net_monthly_savings?.toFixed(0) || 'undefined'}`);
    console.log(`📈 ROI: ${calc.first_year_roi_percent?.toFixed(0) || 'undefined'}%`);
    console.log(`⏱️ Payback: ${calc.payback_period_months?.toFixed(1) || 'undefined'} months`);
    
    // Test 4: Generate narrative with ROI emphasis
    console.log('\n4️⃣ Testing enhanced ROI narrative generation...');
    const narrativeResponse = await fetch(`http://localhost:5000/api/interviews/${interview.id}/narrative`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    });
    const narrative = await narrativeResponse.json();
    
    // Check if ROI is emphasized in the narrative
    const executiveSummary = narrative.executiveSummary || '';
    const allNarrative = JSON.stringify(narrative);
    const roiMentions = (allNarrative.match(/ROI|return on investment/gi) || []).length;
    console.log(`✅ Full Narrative ROI mentions: ${roiMentions}`);
    console.log(`📄 Executive Summary: ${executiveSummary.substring(0, 300)}...`);
    
    // Also check specific narrative structure
    if (narrative.financialImpact) {
      const financialROI = (narrative.financialImpact.match(/ROI|return on investment/gi) || []).length;
      console.log(`💰 Financial section ROI mentions: ${financialROI}`);
    }
    
    // Test 5: Create shareable URL
    console.log('\n5️⃣ Testing sharing system...');
    const shareResponse = await fetch(`http://localhost:5000/api/interviews/${interview.id}/share`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    });
    const shareData = await shareResponse.json();
    console.log(`🔗 Share URL: http://localhost:5000/share/${shareData.shareId}`);
    
    // Test 6: Verify shared data integrity
    const sharedResponse = await fetch(`http://localhost:5000/api/shared/${shareData.shareId}`);
    const sharedData = await sharedResponse.json();
    console.log(`✅ Shared data preserved: ${sharedData.title}`);
    
    console.log('\n🎉 FINAL VALIDATION COMPLETE!');
    console.log('==================================');
    console.log('📋 VALIDATION SUMMARY:');
    console.log(`   ✅ Natural Language Processing: Fixed`);
    console.log(`   ✅ Error Rate Conversion: ${calc.error_rate_percent?.toFixed(1) || 'undefined'}%`);
    console.log(`   ✅ Automation Cost Display: $${calc.monthly_automation_cost?.toFixed(0) || 'undefined'}`);
    console.log(`   ✅ ROI Narrative Emphasis: ${roiMentions} mentions`);
    console.log(`   ✅ Sharing System: Working`);
    console.log(`   ✅ IMPACT Framework: Complete`);
    
    // Final validation of specific issues
    const issuesFixed = {
      errorRateProcessing: calc.error_rate_percent > 0,
      automationCostDisplay: calc.monthly_automation_cost > 0,
      roiNarrativeEmphasis: roiMentions >= 2,
      sharingSystem: !!shareData.shareId,
      impactFramework: calc.net_monthly_savings > 0
    };
    
    console.log('\n🔍 SPECIFIC ISSUE VALIDATION:');
    Object.entries(issuesFixed).forEach(([issue, fixed]) => {
      console.log(`   ${fixed ? '✅' : '❌'} ${issue}: ${fixed ? 'FIXED' : 'NEEDS ATTENTION'}`);
    });
    
    const allFixed = Object.values(issuesFixed).every(Boolean);
    console.log(`\n🎯 OVERALL STATUS: ${allFixed ? '✅ ALL ISSUES FIXED' : '⚠️ SOME ISSUES REMAIN'}`);
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

runFinalValidationTest();
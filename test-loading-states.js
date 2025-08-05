// Test loading states for business case generation
const testLoadingStates = async () => {
  console.log('Testing IMPACT Business Case loading states...');
  
  try {
    // 1. Create interview
    console.log('Step 1: Creating interview...');
    const createResponse = await fetch('/api/interviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userIntent: 'proposal',
        currentPhase: 1,
        currentStep: 'form_input',
        responses: {
          automationType: 'internal',
          processDescription: 'Invoice processing and approval workflow',
          currentTimePerTask: '45',
          currentTimeUnit: 'minutes',
          taskFrequency: '25',
          primaryPersonRole: 'Accounts Payable Specialist',
          primaryPersonRate: '50',
          errorFrequency: '20%',
          implementationTime: '40',
          implementationTimeUnit: 'hours',
          implementationRate: '100'
        },
        isComplete: false
      })
    });
    
    const interview = await createResponse.json();
    console.log('✓ Interview created:', interview.id);
    
    // 2. Calculate ROI
    console.log('Step 2: Calculating ROI...');
    const calcResponse = await fetch(`/api/interviews/${interview.id}/calculate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        automationType: 'internal',
        processDescription: 'Invoice processing and approval workflow',
        currentTimePerTask: '45',
        currentTimeUnit: 'minutes',
        taskFrequency: '25',
        primaryPersonRole: 'Accounts Payable Specialist',
        primaryPersonRate: '50',
        errorFrequency: '20%',
        implementationTime: '40',
        implementationTimeUnit: 'hours',
        implementationRate: '100'
      })
    });
    
    const calculations = await calcResponse.json();
    console.log('✓ Calculations completed:', {
      monthly_savings: calculations.calculations?.net_monthly_savings,
      roi: calculations.calculations?.first_year_roi_percent + '%',
      payback: calculations.calculations?.payback_period_months + ' months'
    });
    
    // 3. Generate narrative (this should show loading states)
    console.log('Step 3: Generating narrative (check UI for loading indicators)...');
    const narrativeStart = Date.now();
    
    const narrativeResponse = await fetch(`/api/interviews/${interview.id}/narrative`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    });
    
    const narrativeResult = await narrativeResponse.json();
    const narrativeTime = Date.now() - narrativeStart;
    
    console.log(`✓ Narrative generated in ${narrativeTime}ms`);
    console.log('✓ Narrative sections:', Object.keys(narrativeResult.narrative || {}));
    
    // 4. Verify all sections exist
    const expectedSections = ['EXECUTIVE_SUMMARY', 'BUSINESS_CASE_ANALYSIS', 'PROPOSED_SOLUTION', 'RECOMMENDATIONS', 'FINANCIAL_IMPACT'];
    const missingSections = expectedSections.filter(section => !narrativeResult.narrative?.[section]);
    
    if (missingSections.length === 0) {
      console.log('✅ All sections generated successfully');
    } else {
      console.log('⚠️ Missing sections:', missingSections);
    }
    
    return {
      interviewId: interview.id,
      success: true,
      narrativeTime,
      sections: Object.keys(narrativeResult.narrative || {})
    };
    
  } catch (error) {
    console.error('❌ Test failed:', error);
    return { success: false, error: error.message };
  }
};

// Run test when page loads
if (typeof window !== 'undefined') {
  window.testLoadingStates = testLoadingStates;
  console.log('Loading states test function available as window.testLoadingStates()');
}

module.exports = testLoadingStates;
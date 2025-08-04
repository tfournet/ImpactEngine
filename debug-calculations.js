#!/usr/bin/env node

/**
 * Debug Calculation Issues
 * Investigate why calculations aren't working for ticket triage
 */

console.log('🔍 DEBUGGING CALCULATION ENGINE');
console.log('===============================');

// Test with simple data first
const simpleData = {
  process_description: "Test ticket triage",
  manual_time_per_task: "8 minutes",
  task_frequency_per_month: "1850",
  primary_employee_hourly_rate: "32",
  additional_people_time_per_task: "3 minutes",
  additional_people_average_hourly_rate: "48",
  error_frequency: "1 in every 12 tickets",
  rework_time_per_error: "25 minutes",
  development_hours: "120",
  development_hourly_rate: "85",
  other_upfront_costs: "15000",
  platform_costs: "890",
  maintenance_hours: "6",
  maintenance_hourly_rate: "85",
  additional_monthly_costs: "250"
};

console.log('1️⃣ Creating test interview...');

const response = await fetch('http://localhost:5000/api/interviews', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    title: "Debug test",
    userIntent: 'proposal'
  })
});

const interview = await response.json();
console.log(`✅ Created interview: ${interview.id}`);

console.log('\n2️⃣ Testing individual question responses...');

// Test each key field individually through chat
const testFields = [
  { question: 'manual_time_per_task', answer: '8 minutes per ticket', expected: 'time conversion' },
  { question: 'task_frequency_per_month', answer: '1850 tickets per month', expected: 'frequency parsing' },
  { question: 'primary_employee_hourly_rate', answer: '$32 per hour', expected: 'rate parsing' },
  { question: 'error_frequency', answer: '1 in every 12 tickets', expected: '8.33% conversion' }
];

for (const field of testFields) {
  console.log(`\n🧪 Testing ${field.question}...`);
  
  const chatResponse = await fetch(`http://localhost:5000/api/interviews/${interview.id}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      currentStep: 'I',
      currentQuestion: `What is your ${field.question}?`,
      userResponse: field.answer,
      questionId: field.question
    })
  });
  
  const chatResult = await chatResponse.json();
  console.log(`   Input: "${field.answer}"`);
  console.log(`   Expected: ${field.expected}`);
  console.log(`   Response length: ${chatResult.response?.length || 0} chars`);
  
  // Check if interview was updated
  const checkResponse = await fetch(`http://localhost:5000/api/interviews/${interview.id}`);
  const checkData = await checkResponse.json();
  console.log(`   Calculations updated: ${Object.keys(checkData.calculations || {}).length} fields`);
  
  if (checkData.calculations?.monthly_time_cost) {
    console.log(`   ✅ Monthly time cost: $${checkData.calculations.monthly_time_cost}`);
    break; // Found working calculation
  }
}

console.log('\n3️⃣ Testing bulk update approach...');

const bulkResponse = await fetch(`http://localhost:5000/api/interviews/${interview.id}`, {
  method: 'PATCH',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    responses: simpleData,
    calculations: {},
    currentStep: 'T'
  })
});

const bulkResult = await bulkResponse.json();
console.log(`✅ Bulk update status: ${bulkResponse.status}`);

// Get final state
const finalResponse = await fetch(`http://localhost:5000/api/interviews/${interview.id}`);
const finalData = await finalResponse.json();

console.log('\n4️⃣ Final calculation results:');
const calc = finalData.calculations || {};

console.log(`📊 Raw calculation object keys: [${Object.keys(calc).join(', ')}]`);
console.log(`💰 Monthly time cost: ${calc.monthly_time_cost}`);
console.log(`👥 Additional people cost: ${calc.additional_people_cost}`);
console.log(`💻 Investment cost: ${calc.one_time_investment_cost}`);
console.log(`🔄 Automation cost: ${calc.monthly_automation_cost}`);
console.log(`💵 Net savings: ${calc.net_monthly_savings}`);

console.log('\n5️⃣ Checking responses object:');
const responses = finalData.responses || {};
console.log(`📝 Response keys: [${Object.keys(responses).join(', ')}]`);
console.log(`🕒 Manual time: "${responses.manual_time_per_task}"`);
console.log(`📊 Frequency: "${responses.task_frequency_per_month}"`);
console.log(`💵 Rate: "${responses.primary_employee_hourly_rate}"`);

if (Object.keys(calc).length === 0) {
  console.log('\n❌ CALCULATIONS NOT WORKING');
  console.log('   Possible causes:');
  console.log('   - Calculation engine not triggered');
  console.log('   - Data validation failures');
  console.log('   - Field name mismatches');
  console.log('   - Parser errors in natural language processing');
} else {
  console.log('\n✅ CALCULATIONS WORKING');
  console.log(`   Found ${Object.keys(calc).length} calculation fields`);
}

console.log('\n✅ Debugging completed');
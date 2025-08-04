#!/usr/bin/env node

// Test error rate conversion logic locally
function testErrorRateConversion() {
  const testCases = [
    "about 1 in every 15 tickets has issues",
    "1 in every 12 tickets",
    "1 in 15 tickets",
    "3 out of 10",
    "half the time",
    "rarely",
    "2 in 20 tickets"
  ];

  testCases.forEach(errorFreq => {
    const freq = errorFreq.toLowerCase();
    let error_rate_percent;

    // Direct percentage match
    const percentMatch = freq.match(/(\d+(?:\.\d+)?)%/);
    if (percentMatch) {
      error_rate_percent = parseFloat(percentMatch[1]);
    }
    // Fraction expressions (X out of Y)
    else if (freq.includes('out of')) {
      const fractionMatch = freq.match(/(\d+)\s*out\s*of\s*(\d+)/);
      if (fractionMatch) {
        const numerator = parseFloat(fractionMatch[1]);
        const denominator = parseFloat(fractionMatch[2]);
        error_rate_percent = (numerator / denominator) * 100;
      }
    }
    // General ratios (X in Y) - including "in every"
    else if (freq.includes(' in every ') || freq.includes(' in ')) {
      const ratioMatch = freq.match(/(\d+)\s*in\s*(?:every\s*)?(\d+)/);
      if (ratioMatch) {
        const numerator = parseFloat(ratioMatch[1]);
        const denominator = parseFloat(ratioMatch[2]);
        error_rate_percent = (numerator / denominator) * 100;
        console.log(`✅ "${errorFreq}" -> ${error_rate_percent.toFixed(1)}% (${numerator}/${denominator})`);
      } else {
        console.log(`❌ "${errorFreq}" -> NO MATCH for ratio pattern`);
      }
    }
    // Frequency expressions
    else if (freq.includes('half') || freq.includes('50%')) {
      error_rate_percent = 50;
    } else if (freq.includes('rarely')) {
      error_rate_percent = 2;
    } else {
      error_rate_percent = 8; // Default
      console.log(`⚠️ "${errorFreq}" -> Default 8%`);
    }

    if (!error_rate_percent) {
      console.log(`❌ "${errorFreq}" -> FAILED TO CONVERT`);
    }
  });
}

console.log('🧪 Testing Error Rate Conversion Logic:');
testErrorRateConversion();
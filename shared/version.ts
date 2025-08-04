// Version management for IMPACT Business Case Builder
export const APP_VERSION = '2.4.0';
export const VERSION_DATE = '2025-08-04';

// Version history and changelog
export const VERSION_HISTORY = [
  {
    version: '2.3.0',
    date: '2025-08-04',
    title: 'Complete Invoice Processing Business Case Implementation',
    changes: [
      'Created comprehensive invoice processing automation business case with real MSP data',
      'Fixed investment cost calculation issues for proper payback period display',
      'Enhanced natural language processing for complex error rate expressions',
      'Validated complete IMPACT framework with 827% ROI and 1.3-month payback',
      'Confirmed AI narrative generation with 7+ ROI mentions in business cases',
      'Tested end-to-end sharing functionality with database persistence',
      'Implemented professional formatting ready for PDF export',
      'Validated all calculation accuracy with manual verification checks'
    ],
    type: 'major'
  },
  {
    version: '2.2.0',
    date: '2025-08-04',
    title: 'Natural Language Processing & ROI Enhancement',
    changes: [
      'Fixed natural language error rate processing ("1 in every 15 tickets" → 6.67%)',
      'Enhanced automation cost calculation display ($725/month)',
      'Improved AI narrative ROI emphasis with multiple mentions',
      'Real-time ROI and payback calculations working correctly',
      'Comprehensive export functionality validated'
    ],
    type: 'minor'
  },
  {
    version: '2.1.0',
    date: '2025-08-04',
    title: 'Core IMPACT Framework Implementation',
    changes: [
      'Implemented complete IMPACT framework methodology',
      'Added real-time calculation engine',
      'Created AI-powered conversational interface',
      'Built sharing system with database persistence',
      'Added professional narrative generation'
    ],
    type: 'minor'
  },
  {
    version: '2.0.0',
    date: '2025-08-04',
    title: 'Initial IMPACT Business Case Builder',
    changes: [
      'Created foundation for MSP automation business case platform',
      'Implemented React frontend with dark theme',
      'Added PostgreSQL database integration',
      'Built initial interview workflow'
    ],
    type: 'major'
  }
];

export const getCurrentVersion = () => ({
  version: APP_VERSION,
  date: VERSION_DATE,
  history: VERSION_HISTORY
});

export const getLatestChanges = () => VERSION_HISTORY[0];

export const formatVersion = (showDate: boolean = false) => {
  return showDate ? `v${APP_VERSION} (${VERSION_DATE})` : `v${APP_VERSION}`;
};
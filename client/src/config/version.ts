// Version configuration for the IMPACT Business Case Builder
// Update this version number with each app release

export const APP_VERSION = "2.2.0";

export const VERSION_HISTORY = [
  {
    version: "2.2.0",
    date: "2025-01-04",
    features: [
      "Added shareable business case URLs with database persistence",
      "Save & Share Link button generates unique randomized URLs",
      "Professional shared view page with complete business case display",
      "Database-backed sharing system with PostgreSQL integration",
      "Shareable links include all financial metrics, narratives, and case studies",
      "Professional shared business case viewer with export capabilities",
      "Enhanced sharing workflow with clipboard integration"
    ]
  },
  {
    version: "2.1.4",
    date: "2025-01-04",
    features: [
      "Fixed case study creation - corrected API endpoint path",
      "Added monthly automation costs to live calculations display",
      "Enhanced executive summary with business impact messaging",
      "Improved detailed financial breakdown layout and data display",
      "Added functional PDF export via browser print",
      "Added CSV export functionality for financial data",
      "Updated AI prompts to emphasize freed-up time for valuable activities"
    ]
  },
  {
    version: "2.1.3",
    date: "2025-01-04",
    features: [
      "Fixed all null reference errors in ResultsSection component",
      "Added comprehensive null-safe checks for narrative object",
      "Resolved page crashes during chat input and results display",
      "Enhanced error handling for business case rendering"
    ]
  },
  {
    version: "2.1.2",
    date: "2025-01-04", 
    features: [
      "Fixed Monthly Manual Cost not updating immediately in sidebar",
      "Enhanced calculation field mapping for live updates",
      "Fixed null reference error in ResultsSection component",
      "Improved immediate calculation display logic"
    ]
  },
  {
    version: "2.1.1",
    date: "2025-01-04",
    features: [
      "Fixed live calculations update issue - sidebar now updates immediately",
      "Added visual indicator for active calculations", 
      "Improved state synchronization between chat and progress sidebar",
      "Enhanced real-time calculation display"
    ]
  },
  {
    version: "2.1.0", 
    date: "2025-01-04",
    features: [
      "Enhanced Progress Sidebar with live ROI and payback period display",
      "Professional Export Dialog (copy summary, download JSON, copy narrative)", 
      "Live savings display in chat input area",
      "Formula tooltips with calculation explanations",
      "Improved natural language percentage processing"
    ]
  },
  {
    version: "2.0.0", 
    date: "2025-01-03",
    features: [
      "Natural language percentage processing fully resolved",
      "Export functionality with comprehensive business case sharing",
      "Live ROI/payback display in progress sidebar",
      "Enhanced chat interface with real-time calculation updates"
    ]
  },
  {
    version: "1.0.0",
    date: "2025-01-01", 
    features: [
      "Initial IMPACT framework implementation",
      "AI-powered conversational interface",
      "Real-time calculation engine",
      "Comprehensive narrative generation"
    ]
  }
];

export const getLatestVersion = () => APP_VERSION;
export const getVersionHistory = () => VERSION_HISTORY;
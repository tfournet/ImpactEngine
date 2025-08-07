// Version management for IMPACT Business Case Builder
export const APP_VERSION = '3.12.7';
export const VERSION_DATE = '2025-08-06';

// Version history and changelog
export const VERSION_HISTORY = [
  {
    version: '3.12.7',
    date: '2025-08-06',
    features: [
      'Fixed bullet point font brightness in IMPACT Framework documentation',
      'Changed all bullet points from dim text-gray-200/text-muted-foreground to bright text-gray-100',
      'Updated Phase 1, Phase 2, and Phase 3 bullet points for better visibility',
      'Improved readability of Direct Labor Costs, Hidden Risk Costs, Solution Design, Investment Calculation, Financial Projections, and Strategic Outcomes sections',
      'Consistent bright white text styling across all documentation bullet points'
    ]
  },
  {
    version: '3.12.6',
    date: '2025-08-06',
    features: [
      'Enhanced currency formatting to show 2 decimal places when needed',
      'Updated formatCurrency functions across all components to handle decimals properly',
      'Fixed display of values like $20.5 to show as $20.50',
      'Whole dollar amounts like $20 remain without decimal places',
      'Applied consistent currency formatting in narratives and all UI components'
    ]
  },
  {
    version: '3.12.5',
    date: '2025-08-06',
    features: [
      'Updated Password Reset pre-built case error handling details',
      'Changed error fixing process to "We have to work the whole process again"',
      'Reduced error recovery time from 30 minutes to 15 minutes for consistency',
      'More accurate representation of password reset error scenarios'
    ]
  },
  {
    version: '3.12.4',
    date: '2025-08-06',
    features: [
      'Updated internal automation language to use engineering time investment',
      'Changed "For a one-time internal investment of $320" to "For an engineering time investment of 4 hours"',
      'Applied consistent language across all narrative generation templates',
      'Internal automations now emphasize time investment rather than monetary cost',
      'Maintains external automation language using "one-time project fee"'
    ]
  },
  {
    version: '3.12.3',
    date: '2025-08-06',
    features: [
      'Enhanced action button layout and styling with better colors and positioning',
      'Export to PDF now uses teal primary button with hover effects and shadows',
      'Get Shareable Link uses blue outline button with enhanced styling',
      'Start Over moved to right side with subtle ghost button styling',
      'Added responsive flexbox layout with background container and improved spacing',
      'Enhanced button sizes and added smooth transition animations'
    ]
  },
  {
    version: '3.12.2',
    date: '2025-08-06',
    features: [
      'Updated Password Reset pre-built case maintenance time',
      'Reduced ongoing maintenance from 1 hour to 15 minutes (0.25 hours) per month',
      'More realistic maintenance estimate for password reset automation systems'
    ]
  },
  {
    version: '3.12.1',
    date: '2025-08-06',
    features: [
      'Refined Roy to only ask questions when necessary for accurate calculations',
      'Added 20%+ impact threshold - only asks questions if missing data significantly affects ROI',
      'Roy now accepts reasonable estimates instead of seeking unnecessary precision',
      'Limited to maximum 1 targeted question per review to avoid over-questioning',
      'Enhanced AI prompts to focus only on critical gaps that substantially affect calculations',
      'Improved user experience by reducing unnecessary clarification requests'
    ]
  },
  {
    version: '3.12.0',
    date: '2025-08-06',
    features: [
      'Enhanced Roy (AI Business Case Consultant) to be truly AI-powered and context-specific',
      'Replaced generic field-checking with AI analysis of actual user responses',
      'Roy now generates targeted questions based on specific user data rather than pre-written templates',
      'Added generateContextualReview() for initial data analysis with specific clarification questions',
      'Added generateContextualFollowUp() for analyzing user responses and generating relevant follow-ups',
      'AI questions now reference actual user data (e.g., "You mentioned 45 password resets monthly...")',
      'Improved ROI calculation accuracy through more precise data gathering'
    ]
  },
  {
    version: '3.11.6',
    date: '2025-08-06',
    features: [
      'Updated Password Reset pre-built case with new rates and timing',
      'Changed tech hourly rate from $35 to $50/hour',
      'Reduced development time from 15 to 4 hours',
      'Increased developer hourly rate from $125 to $80',
      'Removed self-service password reset portal ongoing cost'
    ]
  },
  {
    version: '3.11.5',
    date: '2025-08-06',
    features: [
      'Updated top-right header text from "Business Case Builder" to "rewst.io"',
      'Added external link to https://rewst.io with proper target and security attributes',
      'Enhanced branding alignment with rewst.io platform',
      'Improved hover effects for the rewst.io link'
    ]
  },
  {
    version: '3.11.4',
    date: '2025-08-06',
    features: [
      'Applied brighter white colors across both IMPACT Framework and landing pages',
      'Updated text colors to gray-50 for main headings and gray-100 for body text',
      'Improved readability with brighter gray-200 for smaller text elements',
      'Enhanced overall visibility and contrast on dark theme throughout app'
    ]
  },
  {
    version: '3.11.3',
    date: '2025-08-06',
    features: [
      'Restored bold font weights for headings on IMPACT Framework page',
      'Combined bright white colors with bold typography for optimal impact',
      'Enhanced visual hierarchy with font-bold for main headings',
      'Applied font-semibold for section subheadings'
    ]
  },
  {
    version: '3.11.2',
    date: '2025-08-06',
    features: [
      'Enhanced IMPACT Framework page with brighter white text colors',
      'Improved readability with white headings and light gray body text',
      'Better contrast and visibility on dark background',
      'Optimized text colors for improved user experience'
    ]
  },
  {
    version: '3.11.1',
    date: '2025-08-06',
    features: [
      'Improved IMPACT Framework page typography for better readability',
      'Changed font weights from bold/semibold to medium/normal throughout',
      'Enhanced text legibility while maintaining visual hierarchy',
      'Applied consistent lighter font styling across all page sections'
    ]
  },
  {
    version: '3.11.0',
    date: '2025-08-06',
    features: [
      'NEW: Created comprehensive IMPACT Framework explanation page',
      'Added detailed three-phase methodology breakdown with visual design',
      'Made "IMPACT Framework" text clickable link to new educational page',
      'Added three-act story structure explanation and best practices',
      'Enhanced user education with professional framework documentation'
    ]
  },
  {
    version: '3.10.12',
    date: '2025-08-06',
    features: [
      'Capitalized "Framework" in "IMPACT Framework" text on landing page',
      'Improved text consistency and professional presentation',
      'Updated hero section copy for better brand alignment'
    ]
  },
  {
    version: '3.10.11',
    date: '2025-08-06',
    features: [
      'Fixed landing page button styling to ensure consistent primary theme colors',
      'Updated both proposal and case study buttons to use explicit primary styling',
      'Resolved background color inconsistency between selection buttons on main page'
    ]
  },
  {
    version: '3.10.10',
    date: '2025-08-06',
    features: [
      'Fixed case study button background to match proposal button styling',
      'Updated case study button from green background to primary theme color',
      'Improved visual consistency between proposal and case study selection buttons'
    ]
  },
  {
    version: '3.10.9',
    date: '2025-08-06',
    features: [
      'Changed "Convert to Case Study" button text to "Win Card" for better branding alignment',
      'Updated loading state text from "Converting..." to "Generating..." for consistency',
      'Improved button terminology to match business communication style'
    ]
  },
  {
    version: '3.10.8',
    date: '2025-08-06',
    features: [
      'Updated case study section headings to reflect completed projects appropriately',
      'Changed headings from future-tense to past-tense for completed automation context',
      'Applied consistent case study language across both interface and PDF export',
      'Improved user experience clarity between proposal and case study formats'
    ]
  },
  {
    version: '3.10.7',
    date: '2025-08-06',
    features: [
      'Fixed "Completed Automation Case Study" branch to generate proper case studies instead of proposals',
      'Added past-tense language and completed project framing for case study narratives',
      'Updated PDF export to show case study headers and completed project language',
      'Enhanced AI prompts to generate results-focused case study content'
    ]
  },
  {
    version: '3.10.6',
    date: '2025-08-06',
    features: [
      'Enhanced Export to PDF functionality with professional single-page document format',
      'Added clean white background and optimized print styling for business presentations',
      'Improved PDF layout with proper typography and metrics summary grid',
      'Added comprehensive section formatting for executive summary and financial analysis'
    ]
  },
  {
    version: '3.10.5',
    date: '2025-08-06',
    features: [
      'Fixed Roy (AI) being overly strict and asking for "more concrete answers" inappropriately',
      'Made response validation much more lenient to accept reasonable user responses',
      'Updated clarification questions to be more friendly and less demanding',
      'Improved user experience by reducing unnecessary re-questioning'
    ]
  },
  {
    version: '3.10.4',
    date: '2025-08-06',
    features: [
      'Fixed duplicate section titles issue by updating AI prompts to exclude headers',
      'Enhanced title removal function to catch more problematic patterns',
      'Improved narrative generation instructions to prevent UI conflicts',
      'Added comprehensive header cleanup for better presentation'
    ]
  },
  {
    version: '3.10.3',
    date: '2025-08-06',
    features: [
      'Removed Export Data button and added Start Over navigation for better UX',
      'Fixed Share functionality to properly save business case before generating URLs',
      'Added AI key points collection in chat interface for enhanced analysis',
      'Fixed duplicate section titles in business case generation',
      'Fixed HTML rendering issues in shared business case links',
      'Enhanced narrative generation to avoid internal instruction headers'
    ]
  },
  {
    version: '3.10.2',
    date: '2025-08-06',
    features: [
      'Fixed Share button 404 issue by correcting URL generation from /shared/ to /share/',
      'Enhanced storytelling in Current State Analysis with compelling narrative flow',
      'Replaced technical bullet points with human-centered business narrative',
      'Wove financial figures naturally into story instead of technical terminology',
      'Added business executive language for better stakeholder communication',
      'Centralized version management to single source of truth in shared/version.ts',
      'Removed duplicate version files and consolidated all version references'
    ]
  },
  {
    version: '3.10.1',
    date: '2025-08-06',
    features: [
      'Enhanced Employee Onboarding Risk Assessment with security vulnerability messaging',
      'Added specific "security vulnerabilities from incorrect permissions" to impact assessment',
      'Clean narrative structure removed "Act X" and "Part Y" headers for professional presentation',
      'Enhanced timeout handling with 60-second narrative generation timeout',
      'Improved error recovery and user feedback during narrative generation',
      'Updated Quick Fill dropdown to include enhanced security messaging'
    ]
  },
  {
    version: '3.8.2',
    date: '2025-08-05',
    features: [
      'Fixed data references in AI Review "Your Data" screen to show correct calculation values',
      'Enhanced Generate Report button with proper error handling and state management',
      'Added comprehensive unit testing suite for IMPACT Calculator and AI Service',
      'Created integration tests for complete business case generation workflows',
      'Added E2E testing framework with pre-built automation examples',
      'Fixed TypeScript errors and improved data validation',
      'Enhanced loading states and progress indicators throughout the application'
    ]
  },
  {
    version: '3.8.1',
    date: '2025-08-05',
    features: [
      'Added comprehensive loading spinners and indicators throughout business case generation',
      'Fixed business case loading issue - now shows immediate loading state with proper spinners',
      'Enhanced narrative completion monitoring with better progress indicators',
      'Improved AI Review interface with better feedback messages',
      'Added loading states while narrative sections are being generated',
      'Enhanced user experience with clear progress communication during report generation'
    ]
  },
  {
    version: '3.8.0',
    date: '2025-08-05',
    features: [
      'Fixed business case loading issue - now shows results with calculations even if narrative is still loading',
      'Made Executive Summary shorter and more concise (2 paragraphs max) with high-level overview only',
      'Moved Financial Impact & ROI Analysis section to the bottom as requested',
      'Made sections 25% wider with max-w-6xl container for better readability',
      'Reordered sections: Executive Summary, Business Case Analysis, Proposed Solution, Recommendations, Financial Analysis',
      'Enhanced section formatting with better HTML rendering and colored financial figures'
    ]
  },
  {
    version: '3.7.9',
    date: '2025-08-05',
    features: [
      'Integrated Rewst voice guidelines from styleguide.rewst.io for authentic tone and messaging',
      'Enhanced AI prompts with community-first approach and automation culture emphasis',
      'Added automation maturity focus and practical problem-solving language',
      'Improved narrative generation to bridge technical capability with business outcomes',
      'Emphasized Rewst mission of enabling MSP differentiation through automation',
      'Added ROC-star support language and real business problem focus'
    ]
  },
  {
    version: '3.7.8',
    date: '2025-08-05',
    features: [
      'Replaced static Executive Summary with AI-generated dynamic narrative using actual data',
      'Enhanced AI prompts to create personalized business cases with specific process details',
      'Removed generic template language in favor of data-driven storytelling',
      'Improved narrative generation to use real numbers, roles, processes, and timeframes',
      'Enhanced Executive Summary to avoid em-dashes and create flowing business narratives',
      'Added specific data injection for process description, time, frequency, roles, and financial figures'
    ]
  },
  {
    version: '3.7.7',
    date: '2025-08-05',
    features: [
      'Enhanced Executive Summary with larger, whiter fonts and bold numbers in different colors',
      'Removed section headers (OPENING:, APPROACH:, etc.) for cleaner narrative flow',
      'Added special formatting for financial figures ($X in green, %X in blue, months in orange)',
      'Fixed case study generation to open in new tab with complete formatted case study page',
      'Improved case study styling with professional gradient design and success metrics',
      'Enhanced narrative display with proper bold text rendering and line breaks'
    ]
  },
  {
    version: '3.7.6',
    date: '2025-08-05',
    features: [
      'Added bold text formatting throughout Executive Summary for better readability',
      'Enhanced narrative sections with markdown-style bold formatting (**text**)',
      'Improved visual hierarchy with bolded key financial figures and benefits',
      'Enhanced Current State Analysis, Proposed Solution, and Financial Impact sections with formatting',
      'Added proper HTML rendering for bold text in narrative display components'
    ]
  },
  {
    version: '3.7.5',
    date: '2025-08-05',
    features: [
      'Fixed Executive Summary JSON rendering to display as formatted text with proper line breaks',
      'Enhanced data field fallbacks to handle both camelCase and snake_case field names',
      'Improved narrative display formatting with whitespace-pre-line for better readability',
      'Fixed object-to-text conversion for complex narrative structures',
      'Enhanced robustness of data field mapping in "Your Data" section'
    ]
  },
  {
    version: '3.7.4',
    date: '2025-08-05',
    features: [
      'Fixed "Your Data" section to properly display process information using correct field names',
      'Fixed Primary Person display to show role and hourly rate correctly',
      'Fixed Automation Cost to display calculated monthly cost instead of raw input',
      'Enhanced data field mapping between form interface and review display',
      'Improved user data summary accuracy in AI review interface'
    ]
  },
  {
    version: '3.7.3',
    date: '2025-08-05',
    features: [
      'Enhanced automation type selector with prominent teal styling and larger design',
      'Completely rewritten Executive Summary with detailed Approach, Investment, and Ongoing Operations sections',
      'Improved narrative structure with compelling opening, financial impact, and strategic closing',
      'Enhanced visual prominence for automation type selection with better UX',
      'Strengthened business case narrative generation with comprehensive details'
    ]
  },
  {
    version: '3.7.2',
    date: '2025-08-05',
    features: [
      'Added Internal vs External automation type selection for appropriate narrative tone',
      'Fixed payback period display to show single decimal place (e.g., "2.4 mo")',
      'Completely redesigned Executive Summary to follow compelling business case examples',
      'Enhanced AI narrative generation to match user-provided internal/external communication styles',
      'Improved form interface with automation type radio buttons'
    ]
  },
  {
    version: '3.7.1',
    date: '2025-08-05',
    features: [
      'Fixed dropdown centering for common automation use case selection',
      'Corrected maintenance cost calculation to use developer rate instead of task-doer rate',
      'Enhanced Executive Summary to follow proper IMPACT framework structure (I-M-P-A-C-T progression)',
      'Improved case study generation with better IMPACT methodology narrative',
      'Fixed TypeScript currency rounding errors in calculation engine',
      'Updated version number per bug fix protocol (smallest increment)'
    ]
  },
  {
    version: '3.6.0',
    date: '2025-08-05',
    features: [
      'Enhanced Quick Fill dropdown styling with dark teal background and white text for better readability',
      'Updated New Employee use case: 1hr/20 times, Help Desk Tech @ $50/hr, Account Manager @ $80/hr for licenses (10 min)',
      'Removed equipment references from new employee onboarding process',
      'Updated project costs: 20 hours @ $80/hr, 2 hours maintenance, no ongoing costs',
      'Fixed React rendering error by adding comprehensive object type checking for all narrative fields',
      'Changed C section message from "Live ROI" to advisor consultation message',
      'Auto-populates additional people for new employee scenario (Account Manager for license purchases)'
    ]
  },
  {
    version: '3.5.0',
    date: '2025-08-05',
    features: [
      'Added time unit dropdown for "Time per task" field (minutes vs hours) in I section',
      'Fixed P section to always use hours as unit - removed confusing time unit dropdown',
      'Fixed React error in business report rendering by adding object type checking',
      'Added auto-fill feature with 4 common use cases: Client employee offboarding, Client new employee onboarding, Password Reset, Ticket Categorization & Prioritization (alphabetically sorted)',
      'Enhanced form interface with Quick Fill dropdown for rapid scenario testing',
      'Improved user experience with pre-populated realistic MSP automation scenarios',
      'Fixed all TypeScript errors and stabilized form data structure'
    ]
  },
  {
    version: '3.4.0',
    date: '2025-08-05',
    features: [
      'Implemented distinct color coding for each IMPACT framework letter (I=blue, M=orange, P=purple, A=green, C=cyan, T=teal)',
      'Removed Total cost input field from P section - now auto-calculated from hours × rate',
      'Fixed backend calculation logic for additional people arrays and P/A section integration',
      'Enhanced live calculations display for additional people costs in I section',
      'Improved P section calculations with time unit conversion (hours/days/weeks)',
      'Fixed AI review field validation to use correct form field names',
      'Enhanced A section live calculations with better cost breakdown display',
      'Resolved all LSP TypeScript errors for stable backend operation'
    ]
  },
  {
    version: '3.3.0',
    date: '2025-08-05',
    features: [
      'Added live calculations to all IMPACT framework cards (I, M, P, A, C, T sections)',
      'Enhanced P section with strict validation: separate hours/rate fields with time unit dropdown',
      'Fixed AI Review infinite loop by simplifying response validation (accept most answers)',
      'Resolved all TypeScript/LSP errors in backend (parseTimeToMinutes function, error handling)',
      'Enhanced form interface with real-time ROI updates on each card for immediate feedback',
      'Improved user experience with dynamic calculation displays during form completion'
    ]
  },
  {
    version: '3.2.9',
    date: '2025-08-05',
    features: [
      'Fixed critical apiRequest parameter order causing fetch method errors',
      'Corrected all instances of apiRequest(url, method, data) to apiRequest(method, url, data)',
      'Fixed calculation API calls in form-interface, ai-review-interface, and results-section',
      'Resolved "not a valid HTTP method" errors preventing live calculations',
      'Ensured proper parameter order consistency across all API request calls'
    ]
  },
  {
    version: '3.2.8',
    date: '2025-08-05',
    features: [
      'Removed "New: Form-Based Interface with Live Calculations" badge from landing page',
      'Cleaned up hero section by removing promotional badge',
      'Streamlined landing interface for cleaner, more professional appearance',
      'Simplified header layout focusing on core value proposition'
    ]
  },
  {
    version: '3.2.7',
    date: '2025-08-05',
    features: [
      'Fixed C section styling to match T section with consistent indigo color scheme',
      'Updated Calculate Net Savings section to use indigo border, background, and icon colors',
      'Removed teal background from C section for clean, consistent styling with T section',
      'Maintained visual hierarchy while ensuring both C and T sections have matching appearance',
      'Clarified that T is for "Tell" (not Transform) with consistent indigo styling'
    ]
  },
  {
    version: '3.2.6',
    date: '2025-08-05',
    features: [
      'Fixed critical backend calculation errors with form field structure compatibility',
      'Updated calculation engine to handle new form field names (timeToComplete, frequency, primaryPersonRate)',
      'Fixed static method references in IMPACTCalculator (this.parseTimeToMinutes → IMPACTCalculator.parseTimeToMinutes)',
      'Added comprehensive error handling in calculation functions to prevent 500 errors',
      'Enhanced debugging in backend routes for better troubleshooting during development',
      'Maintained visual consistency while fixing backend calculation engine'
    ]
  },
  {
    version: '3.2.5',
    date: '2025-08-05',
    features: [
      'Fixed Additional People styling to match other + button sections',
      'Removed green colored background for consistent clean appearance',
      'Standardized labels to use muted-foreground text color',
      'Removed custom border colors - now uses standard theme borders',
      'Perfect visual consistency across all dynamic form sections',
      'Clean, professional card layout throughout the entire form'
    ]
  },
  {
    version: '3.2.4',
    date: '2025-08-05',
    features: [
      'Fixed Additional Specific Risks styling: removed colored background for cleaner appearance',
      'Implemented multi-row layout to prevent field cutoffs and improve readability',
      'Removed unnecessary explanatory text for non-financial risks - now implied',
      'Ensured consistent styling across all + button sections using standard card appearance',
      'Better field organization with Risk Type and Description on first row, details on second row',
      'Improved responsive design for better mobile and desktop viewing'
    ]
  },
  {
    version: '3.2.3',
    date: '2025-08-05',
    features: [
      'Added back button to return to main landing page from form interface',
      'Enhanced Additional People visual design using green color scheme matching ongoing costs section',
      'Improved card layout with better padding and cleaner field organization for additional people',
      'Added Transform (T) section placeholder to complete IMPACT framework visualization',
      'Better visual consistency across all dynamic form sections',
      'Improved user navigation and form completion flow'
    ]
  },
  {
    version: '3.2.2',
    date: '2025-08-05',
    features: [
      'Improved Additional Specific Risks visual design with subtle slate colors for better readability',
      'Reorganized fields with Risk Type first for better categorization workflow',
      'Added intelligent conditional fields: financial/tangible risks show frequency and cost, non-tangible risks focus on qualitative description',
      'Enhanced user experience with contextual placeholders and helpful guidance text',
      'Cleaner 12-column responsive grid layout for better field organization',
      'Reduced visual noise while maintaining professional appearance'
    ]
  },
  {
    version: '3.2.1',
    date: '2025-08-05',
    features: [
      'Enhanced Additional Specific Risks section with professional 6-column layout',
      'Added frequency dropdown with month/quarter/year options for better precision',
      'Added dedicated impact estimate field with $ placeholder for financial clarity',
      'Added comprehensive Risk Type dropdown: Operational, Missed Revenue, Compliance, Security, Reputation, Financial Loss, Client Satisfaction, Other',
      'Improved visual design with labeled fields and orange accent background',
      'Better organized risk data collection for comprehensive business case analysis'
    ]
  },
  {
    version: '3.2.0',
    date: '2025-08-05',
    features: [
      'Added task naming field for additional people in Identify section',
      'Complete rework of Measure section following proper IMPACT framework',
      'Enhanced risk assessment with 5 detailed questions covering all error aspects',
      'Improved form layout with 5-column grid for additional people (role, task, time, rate)',
      'Fixed all form validation and completion logic for new field structure',
      'Maintains backward compatibility with calculation engine'
    ]
  },
  {
    version: '3.1.0',
    date: '2025-08-05',
    features: [
      'Enhanced IMPACT Framework with comprehensive dynamic form elements',
      'Added process steps description field in Identify section',
      'Fixed layout stability for Add Risk buttons in Measure section',
      'Added Additional One-Time Costs with + buttons in Project section',
      'Restructured Account section: Ongoing Costs with timeframe dropdowns',
      'Added maintenance time tracking in hours per month',
      'Improved form organization following exact IMPACT methodology'
    ]
  },
  {
    version: '3.0.0',
    date: '2025-08-05',
    features: [
      'MAJOR ARCHITECTURAL REDESIGN: Form-based initial data collection with live calculations',
      'NEW: Comprehensive form interface showing all questions at once',
      'NEW: Real-time ROI and payback calculations while filling form',
      'NEW: AI review and clarification phase after form completion',
      'NEW: Three-phase workflow: Form → AI Review → Report Generation',
      'Enhanced user experience with immediate feedback and live calculations',
      'Maintained backward compatibility with original chat interface'
    ]
  },
  {
    version: '2.5.0',
    date: '2025-08-04',
    features: [
      'Enhanced AI to intelligently re-ask questions when answers don\'t make sense',
      'Added smart response analysis to detect vague, unclear, or inappropriate answers',
      'Implemented randomized clarification questions for better user engagement',
      'Made chat interface fully responsive to window size changes',
      'Improved message bubble sizing for mobile and desktop screens',
      'Enhanced chat header and input area with responsive padding'
    ]
  },
  {
    version: '2.4.4',
    date: '2025-08-04',
    features: [
      'Fixed VersionInfo component to use centralized version management',
      'Corrected version display showing outdated 2.2.0',
      'Centralized all version configuration to single source',
      'Eliminated version duplication across components'
    ]
  },
  {
    version: '2.4.3',
    date: '2025-08-04',
    features: [
      'Removed duplicate version display from bottom-right corner',
      'Kept single version display in footer via VersionInfo component',
      'Cleaned up redundant version indicators in UI'
    ]
  },
  {
    version: '2.4.2',
    date: '2025-08-04',
    features: [
      'Fixed double JSON parsing error in home.tsx mutation functions',
      'Removed redundant .json() calls on already-parsed API responses',
      'Resolved "Failed to create interview session" error',
      'Fixed mutation functions for create, update, and narrative generation'
    ]
  },
  {
    version: '2.4.1',
    date: '2025-08-04',
    features: [
      'Fixed critical API parameter order issue in queryClient.ts',
      'Corrected apiRequest function signature to match expected parameter order',
      'Resolved runtime error: "/api/interviews is not a valid HTTP method"',
      'Ensured frontend interview creation functionality works properly'
    ]
  },
  {
    version: '2.4.0',
    date: '2025-08-04',
    features: [
      'Created complete MSP helpdesk ticket triage automation business case',
      'Fixed calculation engine issues preventing IMPACT framework calculations',
      'Implemented comprehensive testing suite for end-to-end validation',
      'Added professional narrative generation with ROI emphasis (6-10 mentions)',
      'Built shareable URL system with database persistence testing',
      'Validated real MSP data: 1850 tickets/month, 409% ROI, 2.4-month payback'
    ]
  },
  {
    version: '2.3.0',
    date: '2025-08-04',
    features: [
      'Created comprehensive invoice processing automation business case with real MSP data',
      'Fixed investment cost calculation issues for proper payback period display',
      'Enhanced natural language processing for complex error rate expressions',
      'Validated complete IMPACT framework with 827% ROI and 1.3-month payback',
      'Confirmed AI narrative generation with 7+ ROI mentions in business cases',
      'Tested end-to-end sharing functionality with database persistence',
      'Implemented professional formatting ready for PDF export',
      'Validated all calculation accuracy with manual verification checks'
    ]
  },
  {
    version: '2.2.0',
    date: '2025-08-04',
    features: [
      'Fixed natural language error rate processing',
      'Enhanced automation cost calculation display',
      'Improved AI narrative ROI emphasis with multiple mentions',
      'Real-time ROI and payback calculations working correctly',
      'Comprehensive export functionality validated'
    ]
  },
  {
    version: '2.1.0',
    date: '2025-08-04',
    features: [
      'Implemented complete IMPACT framework methodology',
      'Added real-time calculation engine',
      'Created AI-powered conversational interface',
      'Built sharing system with database persistence',
      'Added professional narrative generation'
    ]
  },
  {
    version: '2.0.0',
    date: '2025-08-04',
    features: [
      'Created foundation for MSP automation business case platform',
      'Implemented React frontend with dark theme',
      'Added PostgreSQL database integration',
      'Built initial interview workflow'
    ]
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
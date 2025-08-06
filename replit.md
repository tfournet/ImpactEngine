# IMPACT Business Case Builder

## Overview
This full-stack web application guides users through building business cases for automation projects using the IMPACT framework. It facilitates ROI calculation, payback period determination, and the generation of comprehensive business case narratives for either future automation proposals or completed automation case studies. The business vision is to empower users to create compelling arguments for automation, maximizing project impact and demonstrating clear value.

## User Preferences
Preferred communication style: Simple, everyday language. Direct and professional, not obsequious.
Design style: Dark theme with teal accents (inspired by MSPFlow website visual style)
No branding references or mentions of MSPFlow in the application
Data storage: In-memory only - no long-term data persistence required
Interface approach: Form-based initial data collection with all questions visible at once, followed by AI review and clarification. Show live calculations during form completion to provide immediate feedback.
Interview approach: Only ask clarifying questions when essential data is missing for ROI calculations. Accept reasonable estimates and descriptive responses. Focus on gathering critical financial data (time, frequency, rates, costs) rather than process details. Ask one question at a time about one specific part/aspect. Avoid overexplaining things already explained but keep questions descriptive so people know how to answer.
Natural language processing: Accept all common ways users express percentages and frequencies (e.g., "about half the time", "2 out of 10", "1 in every 10 times") without asking for clarification.
Voice and tone: Follow Rewst voice guidelines - community-focused, automation-driven, practical problem-solving approach. Emphasize "culture of automation" and ROI-focused business value. Use MSP-appropriate language that bridges technical capability with business outcomes. Avoid generic corporate speak in favor of specific, actionable automation benefits.

## Recent Updates (v3.10.2)
- **Fixed Share Button 404 Issue**: Corrected URL generation from `/shared/` to `/share/` to match server routing, resolving 404 errors when sharing business cases
- **Enhanced Storytelling in Current State Analysis**: Completely rewrote current state section to use compelling narrative storytelling instead of technical bullet points:
  - Focuses on real people doing real work day-to-day
  - Weaves financial figures naturally into the story
  - Uses business executive language instead of technical terminology
  - Creates human-centered narrative flow that paints the picture before revealing costs
- **Enhanced Employee Onboarding Risk Assessment**: Added specific security risk messaging for employee onboarding processes, highlighting security vulnerabilities from incorrect permissions
- **Clean Narrative Structure**: Removed structural headings like "Act X" and "Part Y" for cleaner, more professional business case presentations
- **Enhanced Timeout Handling**: Increased narrative generation timeout to 60 seconds with improved error recovery and user feedback
- **Future State Section Enhancement**: Replaced "Financial Impact & ROI Analysis" section with comprehensive "Future State & Strategic Impact" section following strategic proposal methodology
- **Two-Part Future State Structure**: Implemented financial IMPACT first, then strategic vision with core benefits and unlocked potential
- **Dynamic Core Benefit Selection**: AI now intelligently selects most relevant strategic benefit based on automation context:
  - Accuracy/Reliability for error-prone processes
  - Speed/Innovation for creative teams
  - Strategic Focus for management roles
  - Team Empowerment for general automation
- **Comprehensive Future State Benefits**: Enhanced narrative generation to include financial improvements, operational improvements (speed/accuracy/reliability), strategic benefits (team focus/competitive advantage), and employee satisfaction improvements
- **Enhanced AI Formatting Control**: AI can now use HTML/Markdown formatting for better readability including bold financial figures, bullet points, headers, and visual hierarchy
- **Improved Internal vs External Language Awareness**: Enhanced AI prompts with detailed language enforcement rules and clear do's/don'ts for proper pronoun usage and cost terminology

## Previous Updates (v3.9.0)
- **Comprehensive Race Condition Audit and Fixes**: Systematically identified and resolved race conditions across all application components to prevent concurrent API calls and state conflicts
- **Enhanced Mutation Guards**: Added proper async operation guards and sequential execution in home.tsx mutations with isPending checks to prevent duplicate operations
- **Debouncing and Request Deduplication**: Implemented atomic state updates and request cancellation to prevent concurrent API calls from interfering with each other
- **AI Review Interface Guards**: Added initialization guards and proper async flow control to prevent multiple AI review sessions from starting simultaneously
- **Chat Interface Race Condition Prevention**: Enhanced message state management with unique ID generation and typing state guards to prevent message conflicts
- **Server-Side Concurrency Protection**: Implemented update locks in PATCH endpoints to prevent concurrent updates to the same interview causing data corruption
- **Atomic State Management**: Enhanced handleStateUpdate function to batch server updates and prevent multiple concurrent mutations from racing
- **Request Timeout and Cancellation**: Added AbortController support for narrative generation with 30-second timeouts to prevent hanging requests
- **Memoized Calculations**: Added useMemo and useCallback to progress calculations to prevent unnecessary re-computation and potential race conditions
- **Sequential API Processing**: Enhanced chat interface to wait for pending operations before processing new requests, preventing API call conflicts
- **Fixed Frontend State Synchronization**: Resolved issue where "Your Data" card showed "Not provided" despite backend having correct data - updated mutation handlers to properly sync processName and responses from server
- **Internal vs External Language Adaptation**: Enhanced AI narrative generation to use appropriate language based on automation type - "internal investment/cost" for internal automations vs "project fee/we'll manage" for external client-facing automations
- **Fixed Process Name Display Issue**: Resolved empty string handling in process name generation - now properly handles both null and empty string cases across all API routes
- **Enhanced Frontend Display Logic**: Updated "Your Data" card to properly display process names and primary person data instead of "Not provided"
- **IMPACT Framework Validation**: Confirmed narrative generation follows proper three-act structure (Problem → Solution → IMPACT) with strategic opening phrases
- **Updated AI Assistant Greeting**: Modified greeting message to be less presumptuous - changed from "I've reviewed... Let me ask..." to "I am reviewing... If needed, I will ask..." to better reflect the conditional nature of follow-up questions
- **Complete AI Process Name Integration**: Fixed process name generation across all API routes (PATCH and calculate) with comprehensive testing for both null and empty string conditions
- **Enhanced Calculate Route**: Added AI-powered process name generation to /calculate endpoint ensuring consistency across form submission paths
- **Comprehensive Data Validation**: Verified both process names and primary person data (role + rate) display correctly in AI Review interface with proper fallback handling
- **AI-Powered Process Name Generation**: Fixed "Process" field in "Your Data" card to display AI-generated process names instead of "not provided"
- **Enhanced AI Service**: Added generateProcessName() function with GPT-4o-mini integration for intelligent process naming based on user descriptions
- **Smart Fallback Logic**: Implemented extractProcessName() fallback that creates professional names from key words when AI generation fails
- **Database Schema Enhancement**: Added processName field to interviews table with proper TypeScript support and storage integration
- **Strategic Proposal Framework Integration**: Implemented professional proposal building guide with three-act story structure (Problem → Solution → IMPACT) following strategic consultant methodology
- **Enhanced AI Templates**: Added exact template compliance with strategic opening phrases: "I'm writing to propose a solution...", "We can make this entire process...", "The financial case is clear..."
- **Improved JSON Handling**: Fixed narrative generation with robust error handling and fallback templates that maintain three-act structure
- **Comprehensive Testing Infrastructure**: Added unit tests, integration tests, and E2E testing with 3 core automation scenarios validated
- **Professional Business Case Generation**: Enhanced narrative quality with MSP-focused language, automation culture emphasis, and compelling ROI-driven arguments

## System Architecture

### Core Principles
- **Monorepo Structure**: Client, server, and shared code reside in a single repository for streamlined development and deployment.
- **Shared Schema**: Zod schemas are used in a `/shared` directory to ensure type safety and validation consistency between client and server.
- **Storage Abstraction**: An interface-based storage layer allows flexible switching between in-memory storage (for development) and database persistence (for production).
- **Chat-based UX**: A conversational interface is employed to make complex business calculations more accessible and user-friendly.
- **Real-time Calculations**: A server-side calculation engine ensures accuracy and provides immediate feedback to users.
- **Framework-based Methodology**: The IMPACT framework provides a structured approach to business case development.
- **Rich Narrative Engine**: An advanced storytelling system generates compelling business cases by transforming user responses into professional narratives with Future State strategic vision.
- **Two-Part Future State Framework**: Part A leads with financial IMPACT, Part B pivots to strategic benefits and unlocked potential.
- **Dual Intent Support**: The system supports both future proposals and completed case study documentation from a single framework.

### Frontend Architecture
- **Framework**: React 18 with TypeScript.
- **Build Tool**: Vite.
- **UI Framework**: Shadcn/ui components built on Radix UI primitives.
- **Styling**: Tailwind CSS with a custom design system.
- **State Management**: React hooks with TanStack React Query for server state.
- **Routing**: Wouter for lightweight client-side routing.
- **Form Handling**: React Hook Form with Zod validation.
- **UI/UX Decisions**: Dark theme with teal accents.

### Backend Architecture
- **Runtime**: Node.js with Express.js.
- **Language**: TypeScript with ES modules.
- **Database**: PostgreSQL with Drizzle ORM.
- **Database Provider**: Neon Database (serverless PostgreSQL).
- **API Design**: RESTful endpoints with JSON responses.
- **Session Management**: Express sessions with PostgreSQL store.
- **Database Schema**: `interviews` table for storing interview sessions, user responses, calculations, and progress.
- **Schema Management**: Drizzle Kit for migrations and schema management.
- **Validation**: Zod schemas shared between client and server.

### Key Features and Implementation
- **IMPACT Framework Implementation**: Guides users through quantifying the problem (Manual Costs + Risk Assessment), defining the solution (Investment + Ongoing Costs), and realizing the IMPACT (Net Savings + ROI Calculations).
- **AI-Powered Conversational Interface**: Utilizes OpenAI (GPT-4o-mini) for intelligent response generation, contextual follow-up questions, and professional narrative rewriting.
- **Real-time Calculation Display**: Cost calculations and ROI metrics are updated dynamically within the chat interface.
- **Comprehensive Narrative Generation**: Generates rich, contextual business narratives with structured sections (Current State Analysis, Proposed Solution Overview, Financial Impact & ROI Analysis, Executive Recommendations).
- **Case Study Generation**: Supports dual format (proposals and case studies) with a conversion feature and automatic adjustment of language for completed projects.
- **Advanced Calculation Engine**: Includes enhanced risk assessment, additional people costs, comprehensive ongoing costs, payback periods, annual savings, and risk costs.
- **Natural Language Percentage Processing**: Accepts and converts natural language percentage expressions.
- **Live Calculation Updates**: Calculations and formula explanations appear immediately when sufficient data is provided during the interview.
- **Enhanced Frequency Conversion**: Automatically converts daily/weekly frequencies to monthly values with explanations.
- **Conversational Time Parsing**: Intelligently parses complex time inputs.
- **Enhanced Export System**: Professional business case export with multiple format options (JSON, clipboard, narrative sharing, professional PDF).
- **Shareable URLs System**: Database persistence and sharing of interview data.
- **Auto-Fill Feature**: Quick Fill dropdown with common use cases for rapid testing.

## External Dependencies

### Core Dependencies
- `@neondatabase/serverless`: Serverless PostgreSQL connection.
- `drizzle-orm`: Type-safe database ORM.
- `@tanstack/react-query`: Server state management and caching.
- `@radix-ui/*`: Accessible UI component primitives.
- `zod`: Runtime type validation and schema definition.
- `wouter`: Lightweight React router.
- `OpenAI API`: For AI-powered conversational interface and narrative generation.

### Development Dependencies
- `Vite`: Build tool and development server.
- `TypeScript`: Static type checking.
- `Tailwind CSS`: Utility-first CSS framework.
- `ESBuild`: Fast JavaScript bundler for production.
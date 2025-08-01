# IMPACT Business Case Builder

## Overview

This is a full-stack web application that helps users build compelling business cases for automation projects using the IMPACT framework. The application guides users through a structured interview process to calculate ROI, payback periods, and generate comprehensive business case narratives for either future automation proposals or completed automation case studies.

## Configuration

Bot name and messaging can be easily changed by updating `client/src/config/constants.ts` - currently set to "Roy".

## User Preferences

Preferred communication style: Simple, everyday language. Direct and professional, not obsequious.
Design style: Dark theme with teal accents (inspired by MSPFlow website visual style)
No branding references or mentions of MSPFlow in the application
Data storage: In-memory only - no long-term data persistence required
Interview approach: Only ask clarifying questions when essential data is missing for ROI calculations. Accept reasonable estimates and descriptive responses. Focus on gathering critical financial data (time, frequency, rates, costs) rather than process details. Ask one question at a time about one specific part/aspect. Avoid overexplaining things already explained but keep questions descriptive so people know how to answer.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite for fast development and optimized production builds
- **UI Framework**: Shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS with custom design system
- **State Management**: React hooks with TanStack React Query for server state
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation

### Backend Architecture
- **Runtime**: Node.js with Express.js
- **Language**: TypeScript with ES modules
- **Database**: PostgreSQL with Drizzle ORM
- **Database Provider**: Neon Database (serverless PostgreSQL)
- **API Design**: RESTful endpoints with JSON responses
- **Session Management**: Express sessions with PostgreSQL store

### Database Schema
- **interviews table**: Stores interview sessions with user responses, calculations, and progress tracking
- **Schema Management**: Drizzle Kit for migrations and schema management
- **Validation**: Zod schemas shared between client and server

## Key Components

### Frontend Components
1. **ChatInterface**: Interactive chat-based interview system that guides users through IMPACT framework questions
2. **ProgressSidebar**: Real-time progress tracking and calculation display
3. **ResultsSection**: Final business case presentation with ROI metrics and narrative
4. **UI Components**: Comprehensive component library from Shadcn/ui

### Backend Components
1. **IMPACT Calculator**: Core business logic for ROI calculations across three phases
2. **Storage Layer**: Abstracted storage interface with memory and database implementations
3. **Route Handlers**: RESTful API endpoints for interview CRUD operations
4. **Validation Layer**: Shared schema validation between client and server

### IMPACT Framework Implementation
- **Phase 1**: Quantify the Problem (Manual Costs + Risk Assessment)
- **Phase 2**: Define the Solution (Investment + Ongoing Costs)
- **Phase 3**: Realize the IMPACT (Net Savings + ROI Calculations)

## Data Flow

1. **User Intent Selection**: Users choose between "proposal" (future automation) or "case study" (completed automation)
2. **Guided Interview**: Step-by-step questions following IMPACT framework methodology
3. **Real-time Calculations**: Server-side calculation engine processes responses and updates ROI metrics
4. **Progress Tracking**: Client maintains interview state with server synchronization
5. **Business Case Generation**: Complete narrative and metrics compilation upon completion

## External Dependencies

### Core Dependencies
- **@neondatabase/serverless**: Serverless PostgreSQL connection
- **drizzle-orm**: Type-safe database ORM
- **@tanstack/react-query**: Server state management and caching
- **@radix-ui/***: Accessible UI component primitives
- **zod**: Runtime type validation and schema definition
- **wouter**: Lightweight React router

### Development Dependencies
- **Vite**: Build tool and development server
- **TypeScript**: Static type checking
- **Tailwind CSS**: Utility-first CSS framework
- **ESBuild**: Fast JavaScript bundler for production

## Deployment Strategy

### Development Environment
- **Vite Dev Server**: Hot module replacement and fast refresh
- **Memory Storage**: In-memory data persistence for rapid development
- **Development Middleware**: Error overlays and debugging tools

### Production Build
- **Client Build**: Vite builds optimized React application to `dist/public`
- **Server Build**: ESBuild bundles Node.js application to `dist/index.js`
- **Database**: PostgreSQL with Drizzle migrations for schema management
- **Static Serving**: Express serves built client files in production

### Environment Configuration
- **DATABASE_URL**: PostgreSQL connection string (required for production)
- **NODE_ENV**: Environment detection for development vs production behavior
- **Session Configuration**: Secure session management with PostgreSQL store

### Recent Enhancements (August 2025)

### Enhanced Chat Interface & Bug Fixes (Current Session)
- **Fixed Manual Cost Calculation Bug**: Corrected calculation error where 1 hour × 30 times × $60/hour was showing $30/month instead of $1800/month
- **Eliminated Duplicate Messages**: Combined AI responses, calculations, and next questions into single chat messages to prevent message spam
- **Improved Auto-scrolling**: Enhanced chat scroll behavior to properly follow new messages without aggressive jumping
- **Streamlined AI Responses**: Removed excessive "thank you" messages and made Roy more direct and professional
- **Context-Aware AI**: Enhanced AI service to see full conversation history and avoid asking redundant questions
- **Single-Focus Questions**: Roy now asks about one specific aspect at a time instead of multi-part questions
- **Calculation Explanations**: Added detailed English explanations showing how IMPACT Framework calculations were derived from user inputs for better transparency and understanding  
- **Input Validation**: Added smart input validation to detect when users provide wrong data types (e.g., "1 hour" when percentage expected) and ask for clarification
- **Question Flow Control**: Enhanced AI logic to prevent duplicate questions and handle conversation flow more intelligently
- **Separated Message Flow**: Fixed issue where AI responses and next questions were combined, causing duplicate and confusing prompts by sending them as separate messages
- **Fixed Percentage Parsing**: Corrected error rate calculation to properly extract percentages from user input (e.g., "15%" now correctly calculates as 15% instead of defaulting to 5%)
- **Updated Results Synchronization**: Enhanced final results display to show the most current calculation values by fetching latest data from server
- **Fixed Business Case Display**: Resolved narrative display issue by adding fallback support for current AI-generated narrative structure (EXECUTIVE_SUMMARY, CURRENT_STATE_ANALYSIS, etc.)
- **Enhanced Calculation Logic**: Improved ROI calculation to handle direct upfront_investment and ongoing_monthly_costs inputs, ensuring complete financial analysis
- **Critical Bug Fix**: Fixed major calculation error where time inputs (in minutes) were being treated as hours, causing inflated cost calculations by 60x. Now correctly converts minutes to hours before multiplying by hourly rates

### AI-Powered Conversational Interface
- **True AI Integration**: Replaced form-based logic with OpenAI-powered conversational interface using GPT-4o-mini
- **Intelligent Response Generation**: Roy now provides contextual, professional responses based on user inputs and interview progress
- **Professional Narrative Rewriting**: AI automatically converts user responses into polished business language for final reports
- **Real-time Calculation Display**: Cost calculations appear dynamically in chat as users provide financial data
- **Enhanced User Experience**: Multi-line textarea input with Enter to send, Shift+Enter for new lines
- **Contextual Business Insights**: AI analyzes automation scenarios and provides intelligent follow-up questions

### Technical AI Implementation
- **OpenAI Service Integration**: Dedicated AIService class handles conversation generation and narrative rewriting
- **Smart Calculation Triggers**: AI determines when to display cost breakdowns based on available data
- **Professional Language Conversion**: User inputs like "typos" become "data entry errors" in business cases
- **Streamlined Conversation Flow**: AI only asks questions essential for ROI calculations, accepting estimates and moving conversation forward efficiently
- **Fallback Handling**: Graceful degradation to standard responses if AI service fails

### Recent Enhancements (July 2025)

### Enhanced Discovery and Questioning (Current Session)
- **Comprehensive People Discovery**: Added follow-up questions to identify all people involved in manual processes
- **Enhanced Ongoing Cost Discovery**: Expanded beyond platform subscriptions to include API fees, usage costs, and other services
- **Automation Approach Analysis**: Added questions about implementation approach, triggers, forms, and customer interaction
- **Professional Narrative Rewriting**: Business cases now rewrite user inputs into professional language instead of copying verbatim
- **Better Scroll Behavior**: Fixed chat interface scrolling issues to keep input area visible and prevent aggressive auto-scrolling

### Technical Fixes (Current Session)
- **Consolidated Ongoing Costs**: Replaced individual cost fields (platform subscription, API usage, other costs) with single consolidated field to eliminate duplicate questions
- **Enhanced Additional People Calculation**: Added proper calculation support for additional people costs with dedicated time and hourly rate tracking
- **Fixed ROI Calculation Errors**: Implemented proper divide-by-zero protection and handling for scenarios with no upfront investment
- **Updated Type Definitions**: Synchronized client and server type definitions to match new consolidated cost structure
- **Enhanced Calculation Display**: Improved chat interface to show detailed cost breakdowns including additional people costs and ROI metrics
- **Comprehensive Total Cost Calculation**: Fixed calculations to properly include ALL people (primary + additional) in total manual costs
- **Enhanced Financial Breakdown**: Added upfront investment costs prominently in the financial summary section
- **Advanced AI Narrative Rewriting**: Implemented sophisticated business language conversion that understands context and creates cohesive prose
- **Strategic Future State Storytelling**: Enhanced automation solution descriptions with compelling business impact narratives beyond just numbers

### Enhanced Narrative Generation
- **Rich Storytelling**: Upgraded from simple 3-sentence summaries to comprehensive business narratives
- **Contextual Content**: Narratives now incorporate specific process details, error types, and user responses
- **Professional Language**: User inputs are rewritten professionally (e.g., "typos" becomes "data entry errors")
- **Automation Details**: Business cases now include implementation approach and customer experience improvements
- **Structured Sections**: Business cases include detailed analysis sections:
  - Current State Analysis (process, costs, risks, total cost)
  - Proposed Solution Overview (approach, investment, ongoing operations)
  - Financial Impact & ROI Analysis (savings, roi, additional benefits)
  - Executive recommendations

### Case Study Generation
- **Dual Format Support**: System now generates both proposals (future) and case studies (completed projects)
- **Conversion Feature**: Users can convert completed proposals into case studies with one click
- **Case Study Structure**: Includes challenge, solution, results, and key learnings sections
- **Past-tense Narrative**: Automatically adjusts language to reflect completed automation results

### Calculation Engine Improvements
- **Real-time Display**: Calculations appear instantly in chat messages as users provide responses
- **Enhanced Risk Assessment**: Intelligent parsing of conversational responses about error rates and impacts
- **Additional People Costs**: Calculations now account for other team members involved in processes
- **Comprehensive Ongoing Costs**: Includes platform licensing, API usage fees, and other operational dependencies
- **Comprehensive Metrics**: Full ROI analysis including payback periods, annual savings, and risk costs

## Key Architectural Decisions

1. **Monorepo Structure**: Client, server, and shared code in single repository for easier development and deployment
2. **Shared Schema**: Zod schemas in `/shared` directory ensure type safety between client and server
3. **Storage Abstraction**: Interface-based storage layer allows switching between memory (dev) and database (prod)
4. **Chat-based UX**: Conversational interface makes complex business calculations more approachable
5. **Real-time Calculations**: Server-side calculation engine ensures accuracy and provides immediate feedback
6. **Framework-based Methodology**: IMPACT framework provides structured approach to business case development
7. **Rich Narrative Engine**: Advanced storytelling system creates compelling business cases using user responses
8. **Dual Intent Support**: Single framework supports both future proposals and completed case study documentation
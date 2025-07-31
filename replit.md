# IMPACT Business Case Builder

## Overview

This is a full-stack web application that helps users build compelling business cases for automation projects using the IMPACT framework. The application guides users through a structured interview process to calculate ROI, payback periods, and generate comprehensive business case narratives for either future automation proposals or completed automation case studies.

## User Preferences

Preferred communication style: Simple, everyday language.
Design style: Dark theme with teal accents (inspired by MSPFlow website visual style)
No branding references or mentions of MSPFlow in the application
Data storage: In-memory only - no long-term data persistence required
Interview approach: First ask about the process itself, then use conversational questions about risks rather than asking users to calculate percentages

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

### Key Architectural Decisions

1. **Monorepo Structure**: Client, server, and shared code in single repository for easier development and deployment
2. **Shared Schema**: Zod schemas in `/shared` directory ensure type safety between client and server
3. **Storage Abstraction**: Interface-based storage layer allows switching between memory (dev) and database (prod)
4. **Chat-based UX**: Conversational interface makes complex business calculations more approachable
5. **Real-time Calculations**: Server-side calculation engine ensures accuracy and provides immediate feedback
6. **Framework-based Methodology**: IMPACT framework provides structured approach to business case development
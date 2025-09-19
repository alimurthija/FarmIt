# FarmConnect - Agricultural Produce Trading Platform

## Overview

FarmConnect is a web-based agricultural trading platform that connects farmers with companies and buyers. The application facilitates the selling of farm produce through two main categories: Rice & Pulses (B2B marketplace for bulk requirements) and Vegetables & Fruits (market price tracking with trading features). The platform enables companies to post requirements, farmers to submit quotes, and provides real-time market price information for various agricultural products.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript running on Vite for fast development and building
- **Routing**: Wouter for lightweight client-side routing
- **UI Components**: Shadcn/ui component library built on Radix UI primitives with Tailwind CSS styling
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Styling**: Tailwind CSS with custom design system using CSS variables for theming

### Backend Architecture
- **Runtime**: Node.js with Express.js web framework
- **Language**: TypeScript for type safety across the entire stack
- **API Design**: RESTful API with JSON responses
- **Data Storage**: In-memory storage implementation with interface for future database integration
- **Development Setup**: Hot reloading with Vite middleware integration in development mode

### Database Schema Design
- **ORM**: Drizzle ORM with PostgreSQL dialect configuration
- **Tables**:
  - `users`: Authentication with username/password
  - `requirements`: Company procurement requests for bulk produce
  - `quotes`: Farmer responses to company requirements
  - `produce`: Market price tracking for vegetables and fruits
- **Schema Validation**: Zod schemas for runtime type checking and API validation

### Authentication & Session Management
- **Session Storage**: PostgreSQL session store using connect-pg-simple
- **User Management**: Basic username/password authentication system
- **Authorization**: Route-based access control for protected endpoints

### Key Features Architecture
- **B2B Marketplace**: Companies post bulk produce requirements, farmers submit competitive quotes
- **Market Price Tracking**: Real-time price monitoring for vegetables and fruits with trend indicators
- **Quote Management System**: Structured bidding process with quality grades, delivery timelines, and pricing
- **Auction System**: Placeholder implementation for future auction functionality with notification system

## External Dependencies

### Database & Storage
- **Neon Database**: Serverless PostgreSQL database provider (@neondatabase/serverless)
- **Drizzle ORM**: Database toolkit with migration system (drizzle-orm, drizzle-kit)

### Frontend Libraries
- **React Ecosystem**: Core React with TypeScript support
- **UI Framework**: Radix UI primitives for accessible components
- **Styling**: Tailwind CSS with PostCSS processing
- **State Management**: TanStack Query for API state management
- **Form Handling**: React Hook Form with Zod resolvers for validation
- **Date Utilities**: date-fns for date manipulation
- **Carousel**: Embla Carousel for image/content carousels

### Development Tools
- **Build System**: Vite with React plugin and TypeScript support
- **Replit Integration**: Custom Vite plugins for Replit development environment
- **Code Quality**: ESBuild for production bundling
- **CSS Processing**: PostCSS with Tailwind CSS and Autoprefixer

### Utility Libraries
- **Class Management**: clsx and tailwind-merge for conditional CSS classes
- **Validation**: Zod for schema validation and type inference
- **Icons**: Lucide React for consistent iconography
- **Command Interface**: cmdk for command palette functionality
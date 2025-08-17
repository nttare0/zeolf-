# ZEOLF R&D Platform

## Overview

ZEOLF is a modern full-stack web application showcasing advanced R&D solutions and services. The platform presents corporate information, services, industry expertise, and innovation capabilities through a professional website interface. Built with React frontend and Express backend, it demonstrates enterprise-level architecture patterns and modern web development practices.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter for client-side routing
- **UI Framework**: shadcn/ui components with Radix UI primitives
- **Styling**: Tailwind CSS with custom design system
- **State Management**: TanStack Query for server state management
- **Build Tool**: Vite for development and production builds

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **Database ORM**: Drizzle ORM with PostgreSQL support
- **Authentication**: Session-based authentication setup
- **API Design**: RESTful API with `/api` prefix routing

### Database Design
- **Primary Database**: PostgreSQL (configured via Neon serverless)
- **ORM**: Drizzle ORM with type-safe schema definitions
- **Migration System**: Drizzle Kit for schema migrations
- **Development Storage**: In-memory storage implementation for rapid development

## Key Components

### User Interface Components
- **Design System**: Professional corporate design with gradient themes
- **Component Library**: Comprehensive shadcn/ui implementation
- **Responsive Design**: Mobile-first approach with breakpoint optimization
- **Navigation**: Sticky header navigation with mobile sheet menu
- **Interactive Elements**: Forms, modals, tooltips, and carousels

### Business Logic Modules
- **Services Management**: Technology research, product development, innovation strategy
- **Industry Verticals**: Healthcare, energy, technology, manufacturing, aerospace, finance
- **Content Management**: Resources, case studies, whitepapers, and research materials
- **Contact System**: Multi-channel contact forms and office location management

### Data Layer
- **Schema Design**: User management with extensible structure
- **Type Safety**: Zod validation schemas with Drizzle integration
- **Storage Interface**: Abstracted storage layer supporting both memory and database backends
- **Migration Strategy**: Structured database evolution with version control

## Data Flow

1. **Client Requests**: React router handles navigation and component rendering
2. **API Communication**: TanStack Query manages HTTP requests to Express endpoints
3. **Server Processing**: Express routes handle business logic and data validation
4. **Database Operations**: Drizzle ORM executes type-safe database queries
5. **Response Handling**: JSON responses with consistent error handling
6. **State Updates**: Client state automatically updates via query invalidation

## External Dependencies

### Core Framework Dependencies
- **React Ecosystem**: React, React DOM, React Router (Wouter)
- **UI Libraries**: Radix UI primitives, Lucide icons, React Icons
- **Development Tools**: Vite, TypeScript, ESBuild
- **Database**: Neon serverless PostgreSQL, Drizzle ORM

### Styling and Design
- **CSS Framework**: Tailwind CSS with PostCSS processing
- **Component Variants**: Class Variance Authority for component styling
- **Utility Libraries**: clsx, tailwind-merge for class management

### Development and Deployment
- **Replit Integration**: Cartographer plugin for enhanced development
- **Build Process**: Vite for client bundling, ESBuild for server compilation
- **Runtime Environment**: Node.js 20 with ES module support

## Deployment Strategy

### Development Environment
- **Local Development**: Vite dev server with hot module replacement
- **Database**: Development uses in-memory storage, production uses PostgreSQL
- **Port Configuration**: Development server runs on port 5000
- **Environment Variables**: DATABASE_URL for production database connection

### Production Deployment
- **Build Process**: Multi-stage build (client and server compilation)
- **Deployment Target**: Replit autoscale deployment
- **Static Assets**: Client assets served from Express static middleware
- **Database Migrations**: Drizzle migrations applied via `db:push` command

### Infrastructure Requirements
- **Node.js Runtime**: Version 20+ with ES module support
- **PostgreSQL Database**: Compatible with Neon serverless or standard PostgreSQL
- **Environment Configuration**: Production environment variables for database connectivity
- **Build Tools**: Support for TypeScript compilation and Vite bundling

## User Preferences

Preferred communication style: Simple, everyday language.

## Recent Changes

- June 20, 2025: Complete ZEOLF Rebranding and Logo Integration
  - Updated all site branding from TechFlow to ZEOLF across navigation, footer, and content
  - Integrated custom ZEOLF logo image throughout the platform interface
  - Modified page titles, meta descriptions, and Open Graph tags for ZEOLF branding
  - Updated hero section content and company references site-wide
  - Maintained complete functionality while implementing comprehensive rebrand

- June 20, 2025: Comprehensive Administrator Center Implementation
  - Built complete social media management system with multi-platform posting
  - Implemented appointment scheduling system with client management
  - Added real-time activity logging and admin audit trails
  - Created synchronized database operations for all management functions
  - Integrated PostgreSQL schema with 6 new tables for admin operations
  - Established authentication-protected admin routes with role-based access
  - Deployed comprehensive API endpoints for social posts, appointments, and system monitoring

## Changelog

- June 20, 2025: Initial setup and comprehensive administrator center development
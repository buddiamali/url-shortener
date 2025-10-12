# URL Shortener

## Overview

A modern URL shortening service built with Express.js backend and React frontend. The application allows users to shorten long URLs into compact, shareable links with instant copy functionality. Features a clean, utility-first design following Material Design 3 principles adapted for functional applications.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Libraries:**
- **React 18** with TypeScript for type-safe component development
- **Vite** as the build tool and development server for fast HMR (Hot Module Replacement)
- **Wouter** for lightweight client-side routing
- **TanStack Query (React Query)** for server state management and data fetching
- **shadcn/ui** component library built on Radix UI primitives for accessible, customizable UI components

**Styling Approach:**
- **Tailwind CSS** for utility-first styling with custom theme configuration
- Custom CSS variables for theming (light/dark mode support)
- Material Design 3 principles adapted for utility applications
- Typography: Inter font family for UI, JetBrains Mono for monospaced URLs
- Design philosophy emphasizes instant clarity, zero cognitive load, and immediate visual feedback

**State Management:**
- React Query for server state (URL shortening operations, caching)
- Local React state (useState) for UI state like copy confirmations
- LocalStorage for theme persistence

**Key Design Patterns:**
- Component composition with shadcn/ui patterns
- Custom hooks for reusable logic (use-toast, use-mobile)
- Form validation using Zod schemas
- Responsive design with mobile-first approach

### Backend Architecture

**Server Framework:**
- **Express.js** with TypeScript for type-safe API development
- Middleware pipeline for request logging, JSON parsing, and error handling

**API Design:**
- RESTful endpoint: `POST /api/shorten` for URL shortening
- Request validation using Zod schemas
- Collision-resistant short code generation using nanoid (6-character codes)
- Duplicate URL detection to return existing short codes

**Data Storage Strategy:**
- **In-Memory Storage (MemStorage)**: Current implementation using Map data structures
- Interface-based storage abstraction (`IStorage`) allows easy migration to persistent databases
- Indexed by both URL ID and short code for efficient lookups
- Designed for future PostgreSQL integration via Drizzle ORM

**Routing & Redirection:**
- Short URL redirect handler for `/:shortCode` routes
- Static file serving for production builds
- Vite dev server integration in development mode

### Database Schema

**Current Implementation:**
- In-memory Map-based storage with the following structure:
  - `id`: UUID primary key
  - `shortCode`: Unique 6-character identifier (indexed)
  - `originalUrl`: Full URL to redirect to
  - `createdAt`: Timestamp

**Planned PostgreSQL Schema** (via Drizzle ORM):
```typescript
urls table:
- id: varchar (primary key)
- shortCode: varchar(20) (unique, not null)
- originalUrl: text (not null)
- createdAt: timestamp (default now)
```

**Rationale for Future Migration:**
- Drizzle ORM provides type-safe database queries
- PostgreSQL offers persistence, ACID compliance, and scalability
- Schema is already defined in `shared/schema.ts` for seamless migration
- Current in-memory implementation allows rapid prototyping

### Build & Deployment

**Development:**
- Concurrent Vite dev server with HMR
- Express server with TypeScript execution via tsx
- Hot reload for both frontend and backend code

**Production Build:**
- Vite builds React app to `dist/public`
- esbuild bundles Express server to `dist/index.js`
- Single Node.js process serves both static files and API

**Configuration:**
- Shared TypeScript configuration across client/server/shared directories
- Path aliases for clean imports (`@/`, `@shared/`)
- Environment-based configuration via NODE_ENV

## External Dependencies

### Core Services
- **Neon Database** (planned): Serverless PostgreSQL via `@neondatabase/serverless` package for future data persistence

### Third-Party Libraries

**UI Components:**
- **Radix UI**: Accessible component primitives (dialogs, dropdowns, tooltips, etc.)
- **shadcn/ui**: Pre-built component library with Radix UI integration
- **Lucide React**: Icon library for consistent iconography

**Utilities:**
- **nanoid**: Cryptographically-strong unique ID generator for short codes
- **date-fns**: Date manipulation and formatting
- **zod**: Runtime type validation and schema definition
- **drizzle-orm & drizzle-kit**: Type-safe ORM for database operations

**Development Tools:**
- **Replit plugins**: Vite runtime error overlay, cartographer, dev banner
- **PostCSS & Autoprefixer**: CSS processing pipeline

### API Integration Points
- No external API dependencies currently
- Self-contained URL shortening logic
- Future potential integrations: Analytics, URL validation services, custom domain support
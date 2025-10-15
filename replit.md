# URL Shortener with User Authentication

A comprehensive URL shortener web application with user authentication, personal dashboards, and bulk shortening capabilities. Supports both anonymous and logged-in users.

## Overview

This is a full-stack JavaScript URL shortener built with:
- **Frontend**: React, TypeScript, Tailwind CSS, shadcn/ui
- **Backend**: Express.js, TypeScript, Passport.js
- **Authentication**: Replit Auth (OpenID Connect) - supports Google, GitHub, email/password
- **Database**: PostgreSQL (Neon-backed) with Drizzle ORM
- **Session Storage**: PostgreSQL with connect-pg-simple

## Features

### Anonymous Users
- ✅ Instant URL shortening without sign-up
- ✅ Custom URL slugs (e.g., short.link/my-link)
- ✅ QR code generation and download
- ✅ Session-based recent URLs list
- ✅ Bulk URL shortening (up to 50 URLs at once)

### Authenticated Users
- ✅ **User Dashboard** - View all your shortened links with statistics
- ✅ **Link Management** - Edit aliases, delete links
- ✅ **Click Tracking** - See how many times each link has been clicked
- ✅ **Persistent Links** - All your links associated with your account
- ✅ **Bulk Shortening** - Create multiple short links at once
- ✅ **Automatic Login** - Google, GitHub, X (Twitter), Apple, or email/password

### General Features
- ✅ Permanent shortened links that never expire
- ✅ One-click copy functionality with visual feedback
- ✅ 301 permanent redirects for SEO
- ✅ Clean, responsive design with dark mode support
- ✅ URL and slug validation with error handling
- ✅ Duplicate slug detection with user-friendly messages

## Architecture

### Data Model (`shared/schema.ts`)
- **users table**: User accounts (required for Replit Auth)
  - `id` (varchar, UUID): Primary key
  - `email` (varchar, unique): User email
  - `firstName`, `lastName`, `profileImageUrl` (varchar): User profile data
  - `createdAt`, `updatedAt` (timestamp): Timestamps

- **sessions table**: Session storage (required for Replit Auth)
  - `sid` (varchar): Session ID (primary key)
  - `sess` (jsonb): Session data
  - `expire` (timestamp): Expiration time

- **urls table**: Shortened URLs
  - `id` (varchar, UUID): Primary key
  - `shortCode` (varchar, 20 chars, unique): The short code or custom slug
  - `originalUrl` (text): The original long URL
  - `userId` (varchar, nullable): Associated user ID (null for anonymous)
  - `clicks` (integer, default 0): Click count for statistics
  - `createdAt` (timestamp): Creation timestamp

- Type-safe with Zod validation schemas

### Authentication (`server/replitAuth.ts`)
- **Replit Auth (OpenID Connect)**: Handles user authentication
  - Supports Google, GitHub, X (Twitter), Apple, email/password
  - Session management with PostgreSQL storage
  - Token refresh and expiration handling
  - `isAuthenticated` middleware for protected routes

### Storage (`server/storage.ts`)
- **IStorage interface**: Defines storage operations
- **DatabaseStorage**: PostgreSQL implementation with:
  - User operations: `getUser`, `upsertUser`
  - URL operations: `createUrl`, `getUrlByShortCode`, `getUserUrls`
  - Link management: `updateUrl`, `deleteUrl`
  - Analytics: `incrementClicks` for tracking

### API Routes (`server/routes.ts`)
- **Auth Routes**
  - `/api/login`: Initiates Replit Auth login flow
  - `/api/logout`: Logs out and clears session
  - `/api/callback`: OAuth callback handler
  - `/api/auth/user`: Returns current user (protected)

- **POST /api/shorten**: Creates shortened URL (supports anonymous & logged-in)
  - Request body: `{ originalUrl: string, customSlug?: string }`
  - Associates URL with userId if authenticated
  - Validates URL format and custom slug
  - Returns: `{ shortCode, shortUrl, originalUrl }`

- **POST /api/bulk-shorten**: Bulk URL shortening (max 50)
  - Request body: `{ urls: string[] }`
  - Creates multiple shortened URLs at once
  - Returns: `{ results: Array<{shortCode, shortUrl, originalUrl} | {originalUrl, error}> }`

- **GET /api/my-urls**: Get user's URLs (protected)
  - Returns all URLs owned by authenticated user with stats

- **PATCH /api/urls/:id**: Update URL alias (protected)
  - Request body: `{ shortCode: string }`
  - Validates ownership before allowing edit
  - Returns updated URL

- **DELETE /api/urls/:id**: Delete URL (protected)
  - Validates ownership before deletion
  
- **GET /api/qrcode/:shortCode**: Generates QR code
  - Returns PNG image (300x300px) with download headers
  
- **GET /:shortCode**: Redirects to original URL
  - Tracks clicks asynchronously
  - Returns 301 permanent redirect
  - Skips Vite dev server paths (@, _, ., src, etc.)

### Frontend Components

#### URLShortenerForm (`client/src/components/URLShortenerForm.tsx`)
- URL input with validation
- Optional custom slug input with real-time validation
- Client-side validation for slug format and length
- Visual error messages for validation failures

#### ShortenedURLDisplay (`client/src/components/ShortenedURLDisplay.tsx`)
- Displays branded short URL format (short.link/{code})
- Copy button with success feedback
- QR code download button
- Shows original URL for reference

#### RecentURLsList (`client/src/components/RecentURLsList.tsx`)
- Shows last 5 shortened URLs
- Copy and QR download buttons for each URL
- Displays custom slugs when used

## Design

The application follows a utility-first design approach with:
- Clean, minimal interface
- Trustworthy blue primary color
- Inter font for body text, JetBrains Mono for URLs
- Responsive layout (max-width: 672px)
- Dark mode support with theme toggle
- Accessible with proper focus states and data-testid attributes

## Running the Application

The application is configured to run with:
```bash
npm run dev
```

This starts both the Express backend and Vite frontend on port 5000.

### Database Setup

The application uses PostgreSQL via Drizzle ORM. To sync the database schema:
```bash
npm run db:push
```

## Testing

Backend API has been tested and verified:
- ✅ Auto-generated short codes work correctly
- ✅ Custom slugs are properly validated and stored
- ✅ Duplicate slug detection returns 409 with error message
- ✅ QR code generation creates valid PNG files
- ✅ 301 redirects work correctly

## Future Enhancements

Based on architect review, consider adding:
1. Rate limiting to prevent abuse
2. Analytics (click tracking)
3. Link expiration options
4. User authentication for link management
5. Custom domains support
6. Bulk URL shortening
7. API key management for programmatic access

## Recent Changes

### 2025-10-14
- **Added Custom URL Slugs**: Users can now create personalized short links
  - Client-side and server-side validation (3-20 chars, alphanumeric + hyphens/underscores)
  - Unique constraint enforcement with proper error handling
  - Collision detection returns user-friendly error messages
- **Added QR Code Generation**: Download QR codes for any shortened URL
  - Backend endpoint generates 300x300px PNG QR codes
  - Frontend download buttons in main display and recent URLs list
  - Uses `qrcode` npm library for generation
- **Migrated to PostgreSQL Database**: Replaced in-memory storage with persistent database
  - Drizzle ORM for type-safe database operations
  - Proper schema migrations with db:push
  - Unique constraints on shortCode for data integrity
- **Enhanced UI Components**: Updated form and display components
  - Added custom slug input field with validation
  - Added QR download buttons throughout UI
  - Improved error handling and user feedback

### 2025-10-12
- Initial implementation of URL shortener
- Created data schema with URL mappings
- Built API routes for shortening and redirecting
- Integrated frontend with backend API
- Added URL validation and duplicate detection
- Tested end-to-end functionality

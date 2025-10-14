# URL Shortener

A clean, responsive web application that allows users to paste long URLs and get shortened versions instantly. No sign-up required.

## Overview

This is a full-stack JavaScript URL shortener built with:
- **Frontend**: React, TypeScript, Tailwind CSS, shadcn/ui
- **Backend**: Express.js, TypeScript
- **Database**: PostgreSQL (Neon-backed) with Drizzle ORM
- **Storage**: Database persistence with unique constraint validation

## Features

- ✅ Instant URL shortening with auto-generated unique short codes
- ✅ **Custom URL slugs** - Create personalized short links (e.g., short.link/my-link)
- ✅ **QR code generation** - Download QR codes for any shortened URL
- ✅ Permanent shortened links that never expire (stored in database)
- ✅ One-click copy functionality with visual feedback
- ✅ Display of recently shortened URLs in current session
- ✅ Proper 301 redirects to original URLs
- ✅ Clean, responsive design with dark mode support
- ✅ URL and slug validation with error handling
- ✅ Duplicate slug detection with user-friendly error messages

## Architecture

### Data Model (`shared/schema.ts`)
- **urls table**: PostgreSQL table with Drizzle ORM
  - `id` (varchar, UUID): Primary key
  - `shortCode` (varchar, 20 chars, unique): The short code or custom slug
  - `originalUrl` (text): The original long URL
  - `createdAt` (timestamp): Creation timestamp
- Type-safe with Zod validation schemas

### Storage (`server/storage.ts`)
- **IStorage interface**: Defines storage operations
- **DatabaseStorage**: PostgreSQL implementation with:
  - URL creation with unique short code generation or custom slug
  - Short code lookup for redirects (using database unique index)
  - Recent URLs retrieval (sorted by creation date)

### API Routes (`server/routes.ts`)
- **POST /api/shorten**: Creates shortened URL
  - Request body: `{ originalUrl: string, customSlug?: string }`
  - Validates URL format
  - Validates custom slug (3-20 chars, alphanumeric + hyphens/underscores)
  - Checks for duplicate slugs (returns 409 if taken)
  - Checks for duplicate URLs (returns existing for auto-generated codes)
  - Generates unique 6-character short code using nanoid if no custom slug
  - Returns: `{ shortCode, shortUrl, originalUrl }`
  
- **GET /api/qrcode/:shortCode**: Generates QR code
  - Returns PNG image (300x300px) with download headers
  - Returns 404 if short code not found
  - Uses `qrcode` library for generation
  
- **GET /:shortCode**: Redirects to original URL
  - Returns 301 permanent redirect
  - Returns 404 if short code not found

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

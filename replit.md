# URL Shortener

A clean, responsive web application that allows users to paste long URLs and get shortened versions instantly. No sign-up required.

## Overview

This is a full-stack JavaScript URL shortener built with:
- **Frontend**: React, TypeScript, Tailwind CSS, shadcn/ui
- **Backend**: Express.js, TypeScript
- **Storage**: In-memory storage (MemStorage)

## Features

- ✅ Instant URL shortening with unique short codes
- ✅ Permanent shortened links that never expire
- ✅ One-click copy functionality with visual feedback
- ✅ Display of recently shortened URLs in current session
- ✅ Proper 301 redirects to original URLs
- ✅ Clean, responsive design with dark mode support
- ✅ URL validation and duplicate detection

## Architecture

### Data Model (`shared/schema.ts`)
- **urls table**: Stores URL mappings with `id`, `shortCode`, `originalUrl`, and `createdAt`
- Type-safe with Zod validation schemas

### Storage (`server/storage.ts`)
- **IStorage interface**: Defines storage operations
- **MemStorage**: In-memory implementation with:
  - URL creation with unique short code generation
  - Short code lookup for redirects
  - Recent URLs retrieval

### API Routes (`server/routes.ts`)
- **POST /api/shorten**: Creates shortened URL
  - Validates URL format
  - Checks for duplicates (returns existing if found)
  - Generates unique 6-character short code using nanoid
  - Returns: `{ shortCode, shortUrl, originalUrl }`
  
- **GET /:shortCode**: Redirects to original URL
  - Returns 301 redirect
  - Returns 404 if short code not found

### Frontend (`client/src/pages/Home.tsx`)
- URL input form with validation
- Displays shortened URL with copy button
- Shows recent URLs list (last 5)
- Integrates with backend API using TanStack Query
- Toast notifications for feedback

## Design

The application follows a utility-first design approach with:
- Clean, minimal interface
- Trustworthy blue primary color
- Inter font for body text, JetBrains Mono for URLs
- Responsive layout (max-width: 672px)
- Dark mode support with theme toggle
- Accessible with proper focus states and ARIA labels

## Running the Application

The application is configured to run with:
```bash
npm run dev
```

This starts both the Express backend and Vite frontend on port 5000.

## Future Enhancements

Based on architect review, consider adding:
1. Database persistence (currently uses in-memory storage)
2. Index on `originalUrl` for faster duplicate detection
3. Rate limiting to prevent abuse
4. Analytics (click tracking)
5. Custom short codes
6. QR code generation
7. Link expiration options
8. User authentication for link management

## Recent Changes

### 2025-10-12
- Initial implementation of URL shortener
- Created data schema with URL mappings
- Implemented in-memory storage with MemStorage
- Built API routes for shortening and redirecting
- Integrated frontend with backend API
- Added URL validation and duplicate detection
- Tested end-to-end functionality
- Confirmed working redirects and API responses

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

### Admin Users
- ✅ **Admin Dashboard** - Platform-wide analytics (total users, URLs, clicks)
- ✅ **User Management** - Grant/revoke admin access for any user
- ✅ **Link Management** - View and delete any link in the system
- ✅ **Recent Activity** - Monitor recent users and links created
- ✅ **Role-based Access Control** - Protected admin routes and UI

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
  - `isAdmin` (integer, default 0): Admin status (0 = user, 1 = admin)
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

- **Admin Routes** (require admin access via `isAdmin` middleware)
  - **GET /api/admin/stats**: Get platform-wide statistics
    - Returns: total users, total URLs, total clicks, recent users, recent URLs
  - **GET /api/admin/users**: Get all users
    - Returns list of all registered users
  - **GET /api/admin/urls**: Get all URLs
    - Returns list of all shortened URLs (including anonymous)
  - **PATCH /api/admin/users/:userId/admin**: Update user admin status
    - Request body: `{ isAdmin: boolean }`
    - Grants or revokes admin access
  - **DELETE /api/admin/urls/:urlId**: Delete any URL
    - Admin can delete any link regardless of ownership
  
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

The application features a modern, polished design with:
- **Modern Purple Color Scheme**: Primary color (262 83% 58%) replacing previous blue
- **Gradient Backgrounds**: Subtle gradients (from-background via-background to-muted/20) throughout
- **Glass-morphism Effects**: Backdrop blur on cards for depth and polish
- **Framer Motion Animations**: Smooth page transitions and micro-interactions
- **Typography**: Inter font for body text, JetBrains Mono for URLs
- **Dark Mode Support**: Complete theme toggle with optimized colors
- **Responsive Layout**: Mobile-first design with breakpoints
- **Accessibility**: Proper focus states and comprehensive data-testid attributes

### Page Designs

**Landing Page**:
- Hero section with gradient text and engaging copy
- Feature grid showcasing benefits (Lightning Fast, Secure & Reliable, Track Clicks)
- Modern URL shortener card with glass-morphism
- CTA section encouraging sign-up
- Recent URLs list with smooth animations

**Dashboard (Home)**:
- Welcome section with user greeting
- Three stats cards with gradients (Total Links, Total Clicks, Average Clicks per Link)
- Animated link list with AnimatePresence
- Per-link actions (copy, QR download, edit, delete)
- Loading states with spinners

**Bulk Shortening**:
- URL counter showing "X / 50 URLs"
- Enhanced textarea with modern styling
- Results display with success/error indicators
- Smooth animations for result items
- Copy All functionality for successful links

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

End-to-end testing verified:
- ✅ Anonymous URL shortening (single and bulk)
- ✅ Replit Auth authentication flow (login/logout)
- ✅ User dashboard with link management
- ✅ Edit alias functionality with validation
- ✅ Click tracking and statistics
- ✅ Delete functionality with ownership validation
- ✅ Bulk URL shortening (authenticated and anonymous)
- ✅ QR code generation and download
- ✅ 301 redirects with click tracking

## Future Enhancements

Based on architect review, consider adding:
1. Rate limiting to prevent abuse
2. Link expiration options
3. Custom domains support
4. API key management for programmatic access
5. Cross-user access regression tests

## Recent Changes

### 2025-10-15 (Night)
- **Added Admin Panel**: Comprehensive administrative interface for platform management
  - **Admin Dashboard**: Platform-wide analytics showing total users, total URLs, total clicks, recent activity
  - **User Management**: View all users, grant/revoke admin access with confirmation dialogs
  - **Link Management**: View all shortened URLs, delete any link regardless of ownership
  - **Role-based Access Control**: isAdmin middleware protecting admin routes, admin navigation in UI
  - **Database Schema**: Added isAdmin field to users table
  - **Admin Routes**: GET /api/admin/stats, /api/admin/users, /api/admin/urls, PATCH /api/admin/users/:userId/admin, DELETE /api/admin/urls/:urlId
  - **Admin Pages**: AdminDashboard, AdminUsers, AdminLinks with modern UI matching app design
  - **Admin Navigation**: Header and AdminLayout components with tab navigation for admin sections

### 2025-10-15 (Evening)
- **Complete UI/UX Redesign**: Modernized the entire application interface
  - **New Color Scheme**: Switched from blue to modern purple (262 83% 58%)
  - **Gradient Backgrounds**: Added subtle gradients throughout for depth
  - **Glass-morphism**: Implemented backdrop blur effects on cards
  - **Framer Motion**: Integrated smooth animations and page transitions
  - **Hero Section**: Created engaging landing page with feature grid
  - **Enhanced Dashboard**: Modern stats cards with Total Links, Total Clicks, Average Clicks
  - **Improved Bulk Page**: Better visual hierarchy with URL counter and result indicators
  - **Micro-interactions**: Added hover effects, loading states, and smooth transitions
  - **Testing**: Full end-to-end test passed successfully, all functionality preserved

### 2025-10-15 (Morning)
- **Added User Authentication**: Integrated Replit Auth (OpenID Connect)
  - Supports Google, GitHub, X (Twitter), Apple, and email/password login
  - PostgreSQL session storage with connect-pg-simple
  - Password recovery built into Replit Auth
  - isAuthenticated middleware for protected routes
- **Built User Dashboard**: Personal dashboard for authenticated users
  - View all shortened links with statistics
  - Edit link aliases with validation and uniqueness checks
  - Delete links with ownership validation
  - Real-time click tracking and stats display
  - Total links and total clicks aggregate statistics
- **Implemented Click Tracking**: Analytics for shortened URLs
  - Asynchronous click counting on redirects
  - Per-link click statistics in dashboard
  - Aggregate click counts across all user links
- **Added Bulk URL Shortening**: Batch processing of URLs
  - Support for up to 50 URLs at once
  - Available for both anonymous and authenticated users
  - Individual error handling for each URL
  - Success/failure status for each shortened link
- **Enhanced Frontend**: Authentication-based routing and pages
  - Landing page for logged-out users with instant URL shortening
  - Dashboard page for logged-in users with link management
  - Bulk shortening page accessible to all users
  - useAuth hook for authentication state management
  - Proper unauthorized error handling with redirects
- **Updated Database Schema**: Added support for users and sessions
  - users table with Replit Auth user data
  - sessions table for PostgreSQL session storage
  - urls.userId (nullable) to associate links with users
  - urls.clicks for tracking redirect statistics
- **Comprehensive Testing**: Full end-to-end test coverage
  - Verified authentication flow and user management
  - Tested link creation, editing, and deletion
  - Validated click tracking and statistics
  - Confirmed bulk shortening functionality
  - No security issues identified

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

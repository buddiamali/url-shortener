# URL Shortener with User Authentication

## Overview
This project is a comprehensive full-stack URL shortener web application designed to provide efficient link management for both anonymous and authenticated users. It offers features like instant URL shortening, custom slugs, QR code generation, and robust user authentication with personal dashboards. The business vision is to provide a reliable, feature-rich, and user-friendly platform for managing short links, catering to individual users and potentially businesses. The project aims to achieve high market potential by offering a superior alternative to existing URL shortening services through its advanced features, intuitive design, and robust architecture.

## User Preferences
I want the agent to prioritize developing features based on a clear understanding of user stories and business value. I prefer an iterative development approach, where features are built and refined in stages. When implementing new features or making significant changes, please propose the plan and await my approval before proceeding. I value clean, readable code with good documentation and adherence to best practices. Please use clear and concise language in your explanations and updates.

## System Architecture

### UI/UX Decisions
The application features a modern, polished design with a primary purple color scheme (262 83% 58%), subtle gradient backgrounds, and glass-morphism effects for depth. It uses Framer Motion for smooth animations and transitions, Inter font for body text, and JetBrains Mono for URLs. The design includes full dark mode support, a responsive, mobile-first layout, and accessibility considerations with proper focus states and WCAG AA compliant contrast ratios.

**Landing Page Design**: Enhanced with larger typography (text-5xl/text-7xl hero), decorative gradient backgrounds, improved visual hierarchy, glass-morphic cards with backdrop blur effects, gradient icon backgrounds on feature cards with hover transitions, and a prominent CTA section with layered gradients and shadow effects. All elements maintain accessibility standards (WCAG AA) and responsive design principles. Routing optimized to properly handle unauthenticated users and prevent 404 errors on valid routes.

### Technical Implementations
-   **Frontend**: React, TypeScript, Tailwind CSS, shadcn/ui.
-   **Backend**: Express.js, TypeScript, Passport.js.
-   **Authentication**: Passport.js Local Strategy with username/password authentication. Passwords are securely hashed using bcrypt (10 rounds). All API responses sanitize user objects to prevent passwordHash exposure.
-   **Database**: PostgreSQL with Drizzle ORM.
-   **Session Storage**: PostgreSQL with connect-pg-simple for persistent session management.
-   **Type Safety**: Zod validation schemas for data integrity.

### Feature Specifications
-   **Anonymous Users**: Instant shortening, custom slugs, QR codes, session-based recent URLs, bulk shortening (up to 50 URLs).
-   **Authenticated Users**: User Dashboard, link management (edit/delete), click tracking, persistent links, bulk shortening, automatic login, detailed link analytics with visualizations.
-   **Admin Users**: Admin Dashboard (platform analytics, user/link management, ad management), role-based access control, Settings page with tabbed interface (Branding, SEO, Code Injection, Advertising) for configuring Google AdSense, custom code injection (header/footer/GTM), site branding customization (name/logo/favicon), SEO meta tags (description/keywords), access to all link analytics.
-   **Advertising**: Dynamically configurable Google AdSense integration with admin controls to enable/disable ads and set publisher ID, real-time updates without page reload.
-   **Code Injection**: Admin-controlled custom code injection system for header scripts, footer scripts, and Google Tag Manager integration; supports meta tags, analytics, chat widgets, and tracking pixels.
-   **Site Branding**: Admin can customize site name (displayed in header and browser title), logo URL (header image), and favicon URL (browser tab icon); changes apply site-wide instantly.
-   **Analytics**: Comprehensive click tracking with geographic location, device type, browser, OS, referrer data; real-time analytics dashboard with interactive charts (time series, pie charts, bar charts).
-   **General**: Permanent links, one-click copy, 301 redirects, responsive design, dark mode, URL/slug validation.

### System Design Choices
-   **Data Model**:
    -   `users`: Stores user accounts with username (unique), passwordHash (bcrypt), optional profile fields (email, firstName, lastName, profileImageUrl), and `isAdmin` status.
    -   `sessions`: Stores Passport.js session data for persistent authentication across requests.
    -   `urls`: Stores shortened URLs, original URL, `userId` (nullable for anonymous users), `clicks`.
    -   `settings`: Stores platform configuration (key-value pairs) including AdSense settings, SEO meta tags, code injection, and branding.
    -   `analytics`: Stores detailed click data (IP, geolocation, device info, browser, OS, referrer, timestamp).
-   **Authentication**: Passport.js Local Strategy for username/password authentication. `sanitizeUser()` helper function removes passwordHash from all API responses. `isAuthenticated` middleware protects routes requiring login. Sessions stored in PostgreSQL via connect-pg-simple.
-   **Storage**: `IStorage` interface with `DatabaseStorage` (PostgreSQL) implementation for all data operations.
-   **API Routes**: Comprehensive RESTful API for auth, URL shortening (single/bulk), user-specific links, QR generation, admin functions, settings management, and analytics retrieval.
-   **Redirects**: `/:shortCode` endpoint handles 301 redirects with asynchronous detailed analytics capture (IP geolocation, user-agent parsing, device detection).
-   **Advertising System**: AdSense integration with database-driven configuration, React Query for reactive updates, and dynamic script loading/unloading based on admin settings.
-   **Analytics System**: Real-time click tracking with ua-parser-js for device/browser detection, geoip-lite for IP geolocation, aggregated analytics summaries, interactive data visualizations using Recharts.
-   **Code Injection System**: CodeInjection component uses React useEffect hooks to dynamically inject admin-configured header code (into `<head>`), footer code (before `</body>`), and Google Tag Manager scripts; automatic cleanup on unmount or setting changes; uses textContent for script execution.
-   **Site Branding System**: SiteBranding component dynamically updates favicon and document title based on admin settings; Header component fetches public settings to display custom logo and site name with fallback to defaults; settings stored in database and served via public API.
-   **SEO System**: Admin settings page includes SEO tab for configuring meta description and keywords; CodeInjection component dynamically injects/updates meta tags in document head based on public settings; preserves default meta tags when custom values are not set; real-time updates when settings change.

## External Dependencies
-   **Database**: PostgreSQL (Neon-backed for development, configurable for production deployment)
-   **ORM**: Drizzle ORM
-   **Authentication**: Passport.js with Local Strategy for username/password authentication
-   **Password Hashing**: bcryptjs (10 salt rounds for secure password storage)
-   **Session Management**: express-session with connect-pg-simple for PostgreSQL session storage
-   **Frontend UI Library**: shadcn/ui
-   **Styling**: Tailwind CSS
-   **Animations**: Framer Motion
-   **QR Code Generation**: `qrcode` npm library
-   **Advertising**: Google AdSense via `@ctrl/react-adsense`
-   **Analytics**: `ua-parser-js` for user-agent parsing, `geoip-lite` for IP geolocation, `recharts` for data visualization

## Deployment Options
The application can be deployed to multiple hosting platforms:

### Replit (Development/Testing)
- Built-in PostgreSQL database (Neon-backed)
- Automatic environment configuration
- Zero-config deployment
- Suitable for development and testing

### Namecheap Shared Hosting (Production)
- **Requirements**: Stellar Plus or Business plan ($12-15/month)
- **Node.js Support**: Version 14-22 via Phusion Passenger
- **PostgreSQL**: Version 10.23+ included
- **Deployment Guide**: See `DEPLOYMENT_NAMECHEAP.md` for detailed instructions
- **Key Steps**: 
  1. Build frontend (`npm run build`)
  2. Upload files via FTP/cPanel File Manager
  3. Configure Node.js app in cPanel
  4. Set environment variables (DATABASE_URL, SESSION_SECRET, etc.)
  5. Run database migrations
  6. Start application

### Alternative Modern Platforms
- **Railway.app**: Free tier, automatic PostgreSQL, Git-based deployment
- **Render.com**: Managed databases, GitHub integration, Node.js optimized
- **Vercel + Neon**: Separate frontend (Vercel) + database (Neon PostgreSQL)

See `DEPLOYMENT_NAMECHEAP.md` for comprehensive deployment instructions and troubleshooting.
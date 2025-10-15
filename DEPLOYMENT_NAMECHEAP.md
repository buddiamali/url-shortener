# Namecheap Deployment Guide

This guide explains how to deploy the URL Shortener application to Namecheap shared hosting with cPanel.

## Prerequisites

### Namecheap Plan Requirements
- **Hosting Plan**: Stellar Plus or Business (required for PostgreSQL database)
- **Node.js**: Version 14+ support (Namecheap supports Node.js 6-22)
- **PostgreSQL**: Version 10.23+ (included in Stellar Plus/Business plans)
- **Cost**: Approximately $12-15/month for Stellar Plus plan

## Step 1: Prepare Your Application for Deployment

### 1.1 Install Dependencies Locally
```bash
npm install
```

### 1.2 Build the Frontend
```bash
# Build the Vite frontend for production
npm run build
```

This creates a `dist` directory with the compiled frontend assets.

### 1.3 Compile TypeScript to JavaScript
```bash
# Install TypeScript compiler if not already installed
npm install -g typescript tsx

# Compile server TypeScript files
npx tsc

# OR use tsx to run TypeScript directly (recommended)
# Namecheap can run TypeScript using tsx
```

## Step 2: Prepare Environment Variables

Create a `.env` file with the following variables (you'll configure these in cPanel later):

```env
# Required Environment Variables
NODE_ENV=production
PORT=5000
DATABASE_URL=postgresql://username:password@localhost:5432/database_name
SESSION_SECRET=your-secure-random-session-secret-here

# Optional (if using Google AdSense)
ADSENSE_PUBLISHER_ID=ca-pub-xxxxxxxxxx
```

**Important Notes:**
- `PORT` will be automatically set by Phusion Passenger (Namecheap's Node.js server)
- `DATABASE_URL` must match your Namecheap PostgreSQL database credentials
- `SESSION_SECRET` should be a long, random string (generate with: `openssl rand -base64 32`)

## Step 3: Configure cPanel PostgreSQL Database

### 3.1 Create PostgreSQL Database
1. Log into your Namecheap cPanel
2. Navigate to **Databases** → **PostgreSQL Databases**
3. Create a new database:
   - Database Name: `url_shortener` (or your preferred name)
   - Database User: Create a new user with a strong password
   - Grant all privileges to the user for this database

### 3.2 Note Database Connection Details
```
Host: localhost
Port: 5432
Database: yourusername_url_shortener
Username: yourusername_dbuser
Password: [your secure password]
```

### 3.3 Initialize Database Tables
You'll need to run the schema initialization after deployment. The schema includes:
- `sessions` table (for Passport.js session storage)
- `users` table (for user authentication)
- `urls` table (for shortened URLs)
- `settings` table (for platform configuration)
- `analytics` table (for click tracking)

Connect to your database via phpPgAdmin (in cPanel) and run the SQL schema, or use Drizzle push command after deployment.

## Step 4: Upload Files to Namecheap

### 4.1 Connect via FTP/SFTP or File Manager
- **FTP Details**: Available in cPanel → FTP Accounts
- **Recommended Tool**: FileZilla, WinSCP, or cPanel File Manager

### 4.2 Upload Directory Structure
Upload these files/folders to your domain's root directory (e.g., `public_html` or a subdirectory):

```
your-domain.com/
├── server/              # Server-side code
│   ├── index.ts        # Main entry point
│   ├── routes.ts       # API routes
│   ├── localAuth.ts    # Authentication
│   ├── storage.ts      # Database layer
│   ├── adminMiddleware.ts
│   └── vite.ts         # Production static serving
├── shared/             # Shared types/schemas
│   └── schema.ts
├── dist/               # Built frontend (from npm run build)
├── node_modules/       # Dependencies (or install on server)
├── package.json
├── package-lock.json
├── tsconfig.json
├── drizzle.config.ts
└── .env               # Environment variables (create on server)
```

**Important**: 
- Upload `node_modules` OR run `npm install` via cPanel Terminal
- The `dist` folder contains your built frontend

## Step 5: Configure Node.js Application in cPanel

### 5.1 Access Setup Node.js App
1. In cPanel, go to **Software** → **Setup Node.js App**
2. Click **Create Application**

### 5.2 Configure Application Settings
- **Node.js Version**: Select 18.x or 20.x
- **Application Mode**: Production
- **Application Root**: Path to your application folder (e.g., `url-shortener`)
- **Application URL**: Your domain or subdomain (e.g., `link.yourdomain.com`)
- **Application Startup File**: `server/index.ts`
- **Passenger Restart File**: `tmp/restart.txt` (auto-created)

### 5.3 Set Environment Variables
In the Node.js App interface, add these environment variables:
```
NODE_ENV=production
DATABASE_URL=postgresql://yourusername_dbuser:password@localhost:5432/yourusername_url_shortener
SESSION_SECRET=[your-secure-secret-from-step-2]
ADSENSE_PUBLISHER_ID=[your-adsense-id-if-applicable]
```

### 5.4 Install Dependencies
Option 1: Upload `node_modules` via FTP

Option 2: Use cPanel Terminal:
```bash
cd ~/url-shortener
npm install --production
```

### 5.5 Run Database Migrations
Via cPanel Terminal:
```bash
cd ~/url-shortener
npm run db:push
```

This will create all necessary database tables.

## Step 6: Start the Application

### 6.1 Start via cPanel
1. In **Setup Node.js App**, click your application
2. Click **Start App** or **Restart App**
3. Verify status shows "Running"

### 6.2 Test Your Application
Visit your domain/subdomain:
- Homepage should load
- Try creating a shortened URL (anonymous)
- Test registration and login
- Verify analytics tracking works

### 6.3 Monitor Application Logs
In cPanel Node.js App interface:
- Click **View Logs** to see application output
- Check for any errors or warnings

## Step 7: Domain Configuration (Optional)

### 7.1 Use Custom Domain/Subdomain
1. In cPanel → **Domains** → **Subdomains**
2. Create subdomain (e.g., `link.yourdomain.com`)
3. Point document root to your application folder
4. Update Node.js App URL to match

### 7.2 SSL Certificate (Highly Recommended)
1. cPanel → **Security** → **SSL/TLS Status**
2. Enable AutoSSL for your domain
3. Or install Let's Encrypt SSL certificate

## Step 8: Post-Deployment Configuration

### 8.1 Create Admin User
Since you're using username/password authentication, create your first admin user:

Option 1: Via Database (phpPgAdmin):
```sql
-- First, register a user via the /register page
-- Then update that user to be an admin:
UPDATE users SET is_admin = 1 WHERE username = 'youradminusername';
```

Option 2: Via Application (if you added an admin registration route)

### 8.2 Configure Application Settings
As admin, configure:
- Google AdSense settings (if applicable)
- SEO meta tags
- Site branding (logo, favicon, site name)
- Code injection (Google Tag Manager, analytics)

## Troubleshooting

### Application Won't Start
1. **Check Node.js version**: Ensure 14+ is selected
2. **Verify DATABASE_URL**: Must match exact PostgreSQL credentials
3. **Check logs**: View application logs in cPanel for errors
4. **Verify file permissions**: Ensure 755 for directories, 644 for files

### Database Connection Errors
1. **Verify PostgreSQL is running**: Check cPanel PostgreSQL Databases
2. **Check DATABASE_URL format**: 
   ```
   postgresql://username:password@localhost:5432/database_name
   ```
3. **Verify user privileges**: User must have all privileges on database

### 502 Bad Gateway / App Crashes
1. **Check SESSION_SECRET**: Must be set in environment variables
2. **Verify sessions table exists**: Run `npm run db:push`
3. **Check memory usage**: Shared hosting has memory limits
4. **Review error logs**: Look for specific error messages

### Static Files (CSS/JS) Not Loading
1. **Verify dist folder**: Must contain built frontend files
2. **Check Application Root**: Must point to correct directory
3. **Rebuild frontend**: Run `npm run build` locally and re-upload

### Password Reset / Can't Login
1. **Verify bcrypt**: Ensure bcryptjs is installed
2. **Check session storage**: Verify sessions table exists
3. **Clear sessions**: 
   ```sql
   DELETE FROM sessions;
   ```

## Restart Application

To restart the application after changes:

### Method 1: Via cPanel
1. Go to Setup Node.js App
2. Click **Restart App**

### Method 2: Via Terminal
```bash
cd ~/url-shortener
touch tmp/restart.txt
```

### Method 3: For Code Changes
```bash
cd ~/url-shortener
npm run build  # Rebuild frontend if needed
touch tmp/restart.txt  # Trigger Passenger restart
```

## Important Notes

### Phusion Passenger
- Namecheap uses **Phusion Passenger** to run Node.js apps
- Passenger automatically binds to correct port (don't hardcode port 5000 in production)
- Current code uses `process.env.PORT || 5000` which works correctly

### Session Storage
- Sessions are stored in PostgreSQL (not in-memory)
- Uses `connect-pg-simple` for session management
- Sessions persist across app restarts

### Performance Considerations
- Shared hosting has resource limits
- Consider upgrading to VPS if traffic increases
- Monitor memory and CPU usage in cPanel

### Security
- Always use HTTPS (SSL/TLS)
- Keep `SESSION_SECRET` secure and random
- Never commit `.env` file to Git
- Regularly update dependencies

## Alternative Deployment Options

If Namecheap proves challenging, consider these modern alternatives:

### Railway.app
- Free tier available
- Automatic PostgreSQL provisioning
- Easy Git-based deployments
- Command: `railway up`

### Render.com
- Free tier for web services
- Managed PostgreSQL databases
- Automatic deployments from GitHub
- Better for Node.js apps than shared hosting

### Vercel (with external database)
- Excellent for frontend (free)
- Use Neon or Railway for PostgreSQL
- Requires splitting frontend/backend

These platforms are generally easier than cPanel for Node.js deployment.

## Support Resources

- **Namecheap Support**: https://www.namecheap.com/support/
- **Node.js on cPanel**: Search Namecheap knowledge base for "Node.js"
- **PostgreSQL Help**: cPanel → PostgreSQL documentation

## Maintenance

### Regular Tasks
1. **Monitor logs**: Check for errors weekly
2. **Update dependencies**: Run `npm update` monthly
3. **Backup database**: Use cPanel backup tools
4. **Check disk space**: Ensure adequate storage
5. **Review analytics**: Monitor application performance

### Security Updates
1. Keep Node.js updated (via cPanel)
2. Update npm packages regularly
3. Monitor for security advisories
4. Use strong admin passwords

---

**Need Help?** If deployment issues persist, consider reaching out to:
- Namecheap support (for hosting-specific issues)
- Community forums (for Node.js/PostgreSQL help)
- Professional deployment services

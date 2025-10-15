import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated, sanitizeUser } from "./localAuth";
import { isAdmin } from "./adminMiddleware";
import { nanoid } from "nanoid";
import { insertUrlSchema } from "@shared/schema";
import { z } from "zod";
import QRCode from "qrcode";
import { UAParser } from "ua-parser-js";
import geoip from "geoip-lite";

export async function registerRoutes(app: Express): Promise<Server> {
  // Setup authentication
  await setupAuth(app);

  // Auth routes - get current user
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      // req.user is now the full User object from local auth
      // Sanitize to remove passwordHash before sending to client
      res.json(sanitizeUser(req.user));
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Public config endpoint - provides non-sensitive configuration to the frontend
  app.get('/api/config', (req, res) => {
    res.json({
      adsensePublisherId: process.env.ADSENSE_PUBLISHER_ID || null,
    });
  });
  // API route to shorten a URL (supports both anonymous and logged-in users)
  app.post("/api/shorten", async (req: any, res) => {
    try {
      const { originalUrl, customSlug } = req.body;

      if (!originalUrl || typeof originalUrl !== "string") {
        return res.status(400).json({ error: "Original URL is required" });
      }

      // Validate URL format
      try {
        new URL(originalUrl);
      } catch {
        return res.status(400).json({ error: "Invalid URL format" });
      }

      // Get userId if user is authenticated
      const userId = req.isAuthenticated() ? req.user.id : null;

      let shortCode: string;

      // Handle custom slug
      if (customSlug) {
        if (typeof customSlug !== "string") {
          return res.status(400).json({ error: "Custom slug must be a string" });
        }

        // Validate custom slug format (alphanumeric, hyphens, underscores only)
        const slugRegex = /^[a-zA-Z0-9_-]+$/;
        if (!slugRegex.test(customSlug)) {
          return res.status(400).json({ 
            error: "Custom slug can only contain letters, numbers, hyphens, and underscores" 
          });
        }

        // Validate slug length
        if (customSlug.length < 3 || customSlug.length > 20) {
          return res.status(400).json({ 
            error: "Custom slug must be between 3 and 20 characters" 
          });
        }

        // Check if custom slug is already taken
        const existing = await storage.getUrlByShortCode(customSlug);
        if (existing) {
          return res.status(409).json({ 
            error: "This custom slug is already taken. Please choose another one." 
          });
        }

        shortCode = customSlug;
      } else {
        // Check if URL already exists (only for auto-generated codes)
        const existingUrls = await storage.getAllUrls();
        const existing = existingUrls.find(u => u.originalUrl === originalUrl);
        
        if (existing) {
          return res.json({
            shortCode: existing.shortCode,
            shortUrl: `${req.protocol}://${req.get('host')}/${existing.shortCode}`,
            originalUrl: existing.originalUrl,
          });
        }

        // Generate unique short code
        shortCode = nanoid(6);
        let attempts = 0;
        
        while (await storage.getUrlByShortCode(shortCode) && attempts < 10) {
          shortCode = nanoid(6);
          attempts++;
        }

        if (attempts >= 10) {
          return res.status(500).json({ error: "Failed to generate unique short code" });
        }
      }

      // Validate with schema and include userId if authenticated
      const validatedData = insertUrlSchema.parse({
        shortCode,
        originalUrl,
        userId,
      });

      const url = await storage.createUrl(validatedData);

      return res.json({
        shortCode: url.shortCode,
        shortUrl: `${req.protocol}://${req.get('host')}/${url.shortCode}`,
        originalUrl: url.originalUrl,
      });
    } catch (error) {
      console.error("Error shortening URL:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid data format" });
      }
      return res.status(500).json({ error: "Internal server error" });
    }
  });

  // Bulk URL shortening endpoint
  app.post("/api/bulk-shorten", async (req: any, res) => {
    try {
      const { urls: urlsArray } = req.body;

      if (!Array.isArray(urlsArray) || urlsArray.length === 0) {
        return res.status(400).json({ error: "URLs array is required" });
      }

      if (urlsArray.length > 50) {
        return res.status(400).json({ error: "Maximum 50 URLs allowed at once" });
      }

      const userId = req.isAuthenticated() ? req.user.id : null;
      const results: any[] = [];

      for (const urlString of urlsArray) {
        try {
          // Validate URL format
          new URL(urlString);

          // Generate unique short code
          let shortCode = nanoid(6);
          let attempts = 0;
          
          while (await storage.getUrlByShortCode(shortCode) && attempts < 10) {
            shortCode = nanoid(6);
            attempts++;
          }

          if (attempts >= 10) {
            results.push({ 
              originalUrl: urlString, 
              error: "Failed to generate unique code" 
            });
            continue;
          }

          const url = await storage.createUrl({
            shortCode,
            originalUrl: urlString,
            userId,
          });

          results.push({
            shortCode: url.shortCode,
            shortUrl: `${req.protocol}://${req.get('host')}/${url.shortCode}`,
            originalUrl: url.originalUrl,
          });
        } catch (error) {
          results.push({ 
            originalUrl: urlString, 
            error: "Invalid URL format" 
          });
        }
      }

      return res.json({ results });
    } catch (error) {
      console.error("Error bulk shortening:", error);
      return res.status(500).json({ error: "Internal server error" });
    }
  });

  // Get user's URLs (protected)
  app.get("/api/my-urls", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const urls = await storage.getUserUrls(userId);
      res.json(urls);
    } catch (error) {
      console.error("Error fetching user URLs:", error);
      res.status(500).json({ error: "Failed to fetch URLs" });
    }
  });

  // Update URL alias (protected)
  app.patch("/api/urls/:id", isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const { shortCode: newShortCode } = req.body;
      const userId = req.user.id;

      // Get the URL by ID to verify ownership
      const urls = await storage.getUserUrls(userId);
      const url = urls.find(u => u.id === id);
      
      if (!url) {
        return res.status(404).json({ error: "URL not found" });
      }

      if (url.userId !== userId) {
        return res.status(403).json({ error: "Unauthorized" });
      }

      // Validate new short code
      if (!newShortCode || typeof newShortCode !== "string") {
        return res.status(400).json({ error: "Short code is required" });
      }

      const slugRegex = /^[a-zA-Z0-9_-]+$/;
      if (!slugRegex.test(newShortCode)) {
        return res.status(400).json({ 
          error: "Custom slug can only contain letters, numbers, hyphens, and underscores" 
        });
      }

      if (newShortCode.length < 3 || newShortCode.length > 20) {
        return res.status(400).json({ 
          error: "Custom slug must be between 3 and 20 characters" 
        });
      }

      // Check if new short code is already taken by another URL
      const existing = await storage.getUrlByShortCode(newShortCode);
      if (existing && existing.id !== id) {
        return res.status(409).json({ 
          error: "This custom slug is already taken" 
        });
      }

      const updatedUrl = await storage.updateUrl(id, { shortCode: newShortCode });
      res.json(updatedUrl);
    } catch (error) {
      console.error("Error updating URL:", error);
      res.status(500).json({ error: "Failed to update URL" });
    }
  });

  // Delete URL (protected)
  app.delete("/api/urls/:id", isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.id;

      // Get the URL to verify ownership (need to modify this to get by ID)
      const urls = await storage.getUserUrls(userId);
      const url = urls.find(u => u.id === id);
      
      if (!url) {
        return res.status(404).json({ error: "URL not found" });
      }

      if (url.userId !== userId) {
        return res.status(403).json({ error: "Unauthorized" });
      }

      await storage.deleteUrl(id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting URL:", error);
      res.status(500).json({ error: "Failed to delete URL" });
    }
  });

  // QR code generation endpoint
  app.get("/api/qrcode/:shortCode", async (req, res) => {
    try {
      const { shortCode } = req.params;

      const url = await storage.getUrlByShortCode(shortCode);

      if (!url) {
        return res.status(404).json({ error: "Short URL not found" });
      }

      const fullUrl = `${req.protocol}://${req.get('host')}/${shortCode}`;

      // Generate QR code as PNG buffer
      const qrCodeBuffer = await QRCode.toBuffer(fullUrl, {
        type: 'png',
        width: 300,
        margin: 2,
        errorCorrectionLevel: 'M',
      });

      res.setHeader('Content-Type', 'image/png');
      res.setHeader('Content-Disposition', `attachment; filename="qr-${shortCode}.png"`);
      res.send(qrCodeBuffer);
    } catch (error) {
      console.error("Error generating QR code:", error);
      return res.status(500).json({ error: "Failed to generate QR code" });
    }
  });

  // Admin routes - require admin access
  app.get("/api/admin/stats", isAdmin, async (req, res) => {
    try {
      const stats = await storage.getAdminStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching admin stats:", error);
      res.status(500).json({ error: "Failed to fetch admin stats" });
    }
  });

  app.get("/api/admin/users", isAdmin, async (req, res) => {
    try {
      const users = await storage.getAllUsers();
      res.json(users);
    } catch (error) {
      console.error("Error fetching users:", error);
      res.status(500).json({ error: "Failed to fetch users" });
    }
  });

  app.get("/api/admin/urls", isAdmin, async (req, res) => {
    try {
      const urls = await storage.getAllUrls();
      res.json(urls);
    } catch (error) {
      console.error("Error fetching URLs:", error);
      res.status(500).json({ error: "Failed to fetch URLs" });
    }
  });

  app.patch("/api/admin/users/:userId/admin", isAdmin, async (req, res) => {
    try {
      const { userId } = req.params;
      const { isAdmin: makeAdmin } = req.body;

      if (typeof makeAdmin !== "boolean") {
        return res.status(400).json({ error: "isAdmin must be a boolean" });
      }

      const user = await storage.updateUserAdminStatus(userId, makeAdmin);
      res.json(user);
    } catch (error) {
      console.error("Error updating user admin status:", error);
      res.status(500).json({ error: "Failed to update user admin status" });
    }
  });

  app.delete("/api/admin/urls/:urlId", isAdmin, async (req, res) => {
    try {
      const { urlId } = req.params;
      await storage.deleteUrl(urlId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting URL:", error);
      res.status(500).json({ error: "Failed to delete URL" });
    }
  });

  // Admin settings routes
  app.get("/api/admin/settings", isAdmin, async (req, res) => {
    try {
      const settings = await storage.getAllSettings();
      const settingsObj = settings.reduce((acc, setting) => {
        acc[setting.key] = setting.value;
        return acc;
      }, {} as Record<string, string | null>);
      res.json(settingsObj);
    } catch (error) {
      console.error("Error fetching settings:", error);
      res.status(500).json({ error: "Failed to fetch settings" });
    }
  });

  app.put("/api/admin/settings", isAdmin, async (req, res) => {
    try {
      const updates = req.body;
      
      if (typeof updates !== "object" || updates === null) {
        return res.status(400).json({ error: "Invalid settings format" });
      }

      const results: Record<string, string | null> = {};
      
      for (const [key, value] of Object.entries(updates)) {
        if (typeof value === "string") {
          const setting = await storage.updateSetting(key, value);
          results[key] = setting.value;
        }
      }

      res.json(results);
    } catch (error) {
      console.error("Error updating settings:", error);
      res.status(500).json({ error: "Failed to update settings" });
    }
  });

  // Public settings endpoint (for non-sensitive settings like ad config)
  app.get("/api/settings/public", async (req, res) => {
    try {
      const adsensePublisherId = await storage.getSetting("adsense_publisher_id");
      const adsenseEnabled = await storage.getSetting("adsense_enabled");
      const headerCode = await storage.getSetting("header_code");
      const footerCode = await storage.getSetting("footer_code");
      const gtmCode = await storage.getSetting("gtm_code");
      const siteName = await storage.getSetting("site_name");
      const logoUrl = await storage.getSetting("logo_url");
      const faviconUrl = await storage.getSetting("favicon_url");
      const metaDescription = await storage.getSetting("meta_description");
      const metaKeywords = await storage.getSetting("meta_keywords");
      
      res.json({
        adsensePublisherId: adsenseEnabled?.value === "true" ? adsensePublisherId?.value : null,
        adsenseEnabled: adsenseEnabled?.value === "true",
        headerCode: headerCode?.value || "",
        footerCode: footerCode?.value || "",
        gtmCode: gtmCode?.value || "",
        siteName: siteName?.value || "ShortLink",
        logoUrl: logoUrl?.value || "",
        faviconUrl: faviconUrl?.value || "",
        metaDescription: metaDescription?.value || "",
        metaKeywords: metaKeywords?.value || "",
      });
    } catch (error) {
      console.error("Error fetching public settings:", error);
      res.status(500).json({ error: "Failed to fetch settings" });
    }
  });

  // Analytics routes
  app.get("/api/analytics/:urlId/summary", isAuthenticated, async (req: any, res) => {
    try {
      const { urlId } = req.params;
      const userId = req.user.id;

      // Verify that the URL belongs to the user (or user is admin)
      const url = await storage.getAllUrls().then(urls => urls.find(u => u.id === urlId));
      
      if (!url) {
        return res.status(404).json({ error: "URL not found" });
      }

      const user = await storage.getUser(userId);
      if (url.userId !== userId && user?.isAdmin !== 1) {
        return res.status(403).json({ error: "Access denied" });
      }

      const summary = await storage.getAnalyticsSummary(urlId);
      res.json(summary);
    } catch (error) {
      console.error("Error fetching analytics summary:", error);
      res.status(500).json({ error: "Failed to fetch analytics" });
    }
  });

  app.get("/api/analytics/:urlId", isAuthenticated, async (req: any, res) => {
    try {
      const { urlId } = req.params;
      const userId = req.user.id;

      // Verify that the URL belongs to the user (or user is admin)
      const url = await storage.getAllUrls().then(urls => urls.find(u => u.id === urlId));
      
      if (!url) {
        return res.status(404).json({ error: "URL not found" });
      }

      const user = await storage.getUser(userId);
      if (url.userId !== userId && user?.isAdmin !== 1) {
        return res.status(403).json({ error: "Access denied" });
      }

      const analytics = await storage.getAnalyticsByUrlId(urlId);
      res.json(analytics);
    } catch (error) {
      console.error("Error fetching analytics:", error);
      res.status(500).json({ error: "Failed to fetch analytics" });
    }
  });

  // Redirect route - must be last to not interfere with other routes
  // Skip Vite dev server paths (starting with @, _, ., or special Vite paths)
  app.get("/:shortCode", async (req, res, next) => {
    const { shortCode } = req.params;
    
    // Skip Vite internal paths, API routes, auth routes, and static assets
    if (shortCode.startsWith('@') || 
        shortCode.startsWith('_') || 
        shortCode.startsWith('.') || 
        shortCode === 'src' || 
        shortCode === 'node_modules' || 
        shortCode === 'assets' ||
        shortCode === 'api' ||
        shortCode === 'login' ||
        shortCode === 'logout' ||
        shortCode === 'callback') {
      return next();
    }
    
    try {
      const url = await storage.getUrlByShortCode(shortCode);

      if (!url) {
        return res.status(404).send("Short URL not found");
      }

      // Capture detailed analytics asynchronously (don't wait for it)
      (async () => {
        try {
          // Get IP address
          const ip = (req.headers['x-forwarded-for'] as string)?.split(',')[0] || 
                     (req.headers['x-real-ip'] as string) || 
                     req.socket.remoteAddress || 
                     '';

          // Get geolocation from IP
          const geo = geoip.lookup(ip);
          
          // Parse user agent
          const parser = new UAParser(req.headers['user-agent']);
          const uaResult = parser.getResult();
          
          // Get referrer
          const referrerHeader = req.headers['referer'] || req.headers['referrer'];
          const referrer = Array.isArray(referrerHeader) ? referrerHeader[0] : referrerHeader;

          // Store analytics
          await storage.createAnalytics({
            urlId: url.id,
            ip,
            country: geo?.country || null,
            city: geo?.city || null,
            latitude: geo?.ll?.[0]?.toString() || null,
            longitude: geo?.ll?.[1]?.toString() || null,
            referrer: referrer || null,
            userAgent: req.headers['user-agent'] || null,
            browser: uaResult.browser.name || null,
            browserVersion: uaResult.browser.version || null,
            os: uaResult.os.name || null,
            osVersion: uaResult.os.version || null,
            deviceType: uaResult.device.type || 'desktop',
            deviceVendor: uaResult.device.vendor || null,
            deviceModel: uaResult.device.model || null,
          });

          // Also increment the simple click counter
          await storage.incrementClicks(shortCode);
        } catch (err) {
          console.error("Error tracking analytics:", err);
        }
      })();

      return res.redirect(301, url.originalUrl);
    } catch (error) {
      console.error("Error redirecting:", error);
      return res.status(500).send("Internal server error");
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}

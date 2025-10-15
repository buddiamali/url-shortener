import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { nanoid } from "nanoid";
import { insertUrlSchema } from "@shared/schema";
import { z } from "zod";
import QRCode from "qrcode";

export async function registerRoutes(app: Express): Promise<Server> {
  // API route to shorten a URL
  app.post("/api/shorten", async (req, res) => {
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

      // Validate with schema
      const validatedData = insertUrlSchema.parse({
        shortCode,
        originalUrl,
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

  // Redirect route - must be last to not interfere with other routes
  // Skip Vite dev server paths (starting with @, _, ., or special Vite paths)
  app.get("/:shortCode", async (req, res, next) => {
    const { shortCode } = req.params;
    
    // Skip Vite internal paths and static assets
    if (shortCode.startsWith('@') || shortCode.startsWith('_') || shortCode.startsWith('.') || shortCode === 'src' || shortCode === 'node_modules' || shortCode === 'assets') {
      return next();
    }
    
    try {
      const url = await storage.getUrlByShortCode(shortCode);

      if (!url) {
        return res.status(404).send("Short URL not found");
      }

      return res.redirect(301, url.originalUrl);
    } catch (error) {
      console.error("Error redirecting:", error);
      return res.status(500).send("Internal server error");
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}

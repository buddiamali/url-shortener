import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { nanoid } from "nanoid";
import { insertUrlSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // API route to shorten a URL
  app.post("/api/shorten", async (req, res) => {
    try {
      const { originalUrl } = req.body;

      if (!originalUrl || typeof originalUrl !== "string") {
        return res.status(400).json({ error: "Original URL is required" });
      }

      // Validate URL format
      try {
        new URL(originalUrl);
      } catch {
        return res.status(400).json({ error: "Invalid URL format" });
      }

      // Check if URL already exists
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
      let shortCode = nanoid(6);
      let attempts = 0;
      
      while (await storage.getUrlByShortCode(shortCode) && attempts < 10) {
        shortCode = nanoid(6);
        attempts++;
      }

      if (attempts >= 10) {
        return res.status(500).json({ error: "Failed to generate unique short code" });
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

  // Redirect route - must be last to not interfere with other routes
  app.get("/:shortCode", async (req, res) => {
    try {
      const { shortCode } = req.params;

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

import { type Url, type InsertUrl, urls } from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";
import { randomUUID } from "crypto";

export interface IStorage {
  createUrl(url: InsertUrl): Promise<Url>;
  getUrlByShortCode(shortCode: string): Promise<Url | undefined>;
  getAllUrls(): Promise<Url[]>;
}

export class DatabaseStorage implements IStorage {
  async createUrl(insertUrl: InsertUrl): Promise<Url> {
    const id = randomUUID();
    const [url] = await db
      .insert(urls)
      .values({
        ...insertUrl,
        id,
      })
      .returning();
    return url;
  }

  async getUrlByShortCode(shortCode: string): Promise<Url | undefined> {
    const [url] = await db
      .select()
      .from(urls)
      .where(eq(urls.shortCode, shortCode));
    return url || undefined;
  }

  async getAllUrls(): Promise<Url[]> {
    return await db
      .select()
      .from(urls)
      .orderBy(desc(urls.createdAt));
  }
}

export const storage = new DatabaseStorage();

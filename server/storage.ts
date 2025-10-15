import { type Url, type InsertUrl, urls, users, type User, type UpsertUser } from "@shared/schema";
import { db } from "./db";
import { eq, desc, sql } from "drizzle-orm";
import { randomUUID } from "crypto";

export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // URL operations
  createUrl(url: InsertUrl): Promise<Url>;
  getUrlByShortCode(shortCode: string): Promise<Url | undefined>;
  getAllUrls(): Promise<Url[]>;
  getUserUrls(userId: string): Promise<Url[]>;
  updateUrl(id: string, updates: Partial<Url>): Promise<Url>;
  deleteUrl(id: string): Promise<void>;
  incrementClicks(shortCode: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // User operations (required for Replit Auth)
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // URL operations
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

  async getUserUrls(userId: string): Promise<Url[]> {
    return await db
      .select()
      .from(urls)
      .where(eq(urls.userId, userId))
      .orderBy(desc(urls.createdAt));
  }

  async updateUrl(id: string, updates: Partial<Url>): Promise<Url> {
    const [url] = await db
      .update(urls)
      .set(updates)
      .where(eq(urls.id, id))
      .returning();
    return url;
  }

  async deleteUrl(id: string): Promise<void> {
    await db.delete(urls).where(eq(urls.id, id));
  }

  async incrementClicks(shortCode: string): Promise<void> {
    await db
      .update(urls)
      .set({ clicks: sql`${urls.clicks} + 1` })
      .where(eq(urls.shortCode, shortCode));
  }
}

export const storage = new DatabaseStorage();

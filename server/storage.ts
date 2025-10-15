import { type Url, type InsertUrl, urls, users, type User, type UpsertUser, settings, type Setting, analytics, type InsertAnalytics, type Analytics } from "@shared/schema";
import { db } from "./db";
import { eq, desc, sql } from "drizzle-orm";
import { randomUUID } from "crypto";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: { username: string; passwordHash: string; email?: string | null; firstName?: string | null; lastName?: string | null }): Promise<User>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // URL operations
  createUrl(url: InsertUrl): Promise<Url>;
  getUrlByShortCode(shortCode: string): Promise<Url | undefined>;
  getAllUrls(): Promise<Url[]>;
  getUserUrls(userId: string): Promise<Url[]>;
  updateUrl(id: string, updates: Partial<Url>): Promise<Url>;
  deleteUrl(id: string): Promise<void>;
  incrementClicks(shortCode: string): Promise<void>;
  
  // Admin operations
  getAllUsers(): Promise<User[]>;
  updateUserAdminStatus(userId: string, isAdmin: boolean): Promise<User>;
  getAdminStats(): Promise<{
    totalUsers: number;
    totalUrls: number;
    totalClicks: number;
    recentUsers: User[];
    recentUrls: Url[];
  }>;
  
  // Settings operations
  getSetting(key: string): Promise<Setting | undefined>;
  getAllSettings(): Promise<Setting[]>;
  updateSetting(key: string, value: string): Promise<Setting>;
  
  // Analytics operations
  createAnalytics(data: InsertAnalytics): Promise<Analytics>;
  getAnalyticsByUrlId(urlId: string): Promise<Analytics[]>;
  getAnalyticsSummary(urlId: string): Promise<{
    totalClicks: number;
    clicksByDate: { date: string; count: number }[];
    clicksByCountry: { country: string; count: number }[];
    clicksByDevice: { deviceType: string; count: number }[];
    clicksByBrowser: { browser: string; count: number }[];
    clicksByReferrer: { referrer: string; count: number }[];
  }>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(userData: { username: string; passwordHash: string; email?: string | null; firstName?: string | null; lastName?: string | null }): Promise<User> {
    const id = randomUUID();
    const [user] = await db
      .insert(users)
      .values({
        id,
        username: userData.username,
        passwordHash: userData.passwordHash,
        email: userData.email || null,
        firstName: userData.firstName || null,
        lastName: userData.lastName || null,
      })
      .returning();
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          email: userData.email,
          firstName: userData.firstName,
          lastName: userData.lastName,
          profileImageUrl: userData.profileImageUrl,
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

  // Admin operations
  async getAllUsers(): Promise<User[]> {
    return await db
      .select()
      .from(users)
      .orderBy(desc(users.createdAt));
  }

  async updateUserAdminStatus(userId: string, isAdmin: boolean): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ isAdmin: isAdmin ? 1 : 0 })
      .where(eq(users.id, userId))
      .returning();
    return user;
  }

  async getAdminStats(): Promise<{
    totalUsers: number;
    totalUrls: number;
    totalClicks: number;
    recentUsers: User[];
    recentUrls: Url[];
  }> {
    const [userCount] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(users);

    const [urlCount] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(urls);

    const [clickSum] = await db
      .select({ sum: sql<number>`coalesce(sum(${urls.clicks}), 0)::int` })
      .from(urls);

    const recentUsers = await db
      .select()
      .from(users)
      .orderBy(desc(users.createdAt))
      .limit(5);

    const recentUrls = await db
      .select()
      .from(urls)
      .orderBy(desc(urls.createdAt))
      .limit(10);

    return {
      totalUsers: userCount.count,
      totalUrls: urlCount.count,
      totalClicks: clickSum.sum,
      recentUsers,
      recentUrls,
    };
  }

  // Settings operations
  async getSetting(key: string): Promise<Setting | undefined> {
    const [setting] = await db
      .select()
      .from(settings)
      .where(eq(settings.key, key));
    return setting;
  }

  async getAllSettings(): Promise<Setting[]> {
    return await db.select().from(settings);
  }

  async updateSetting(key: string, value: string): Promise<Setting> {
    const [setting] = await db
      .insert(settings)
      .values({ key, value, updatedAt: new Date() })
      .onConflictDoUpdate({
        target: settings.key,
        set: { value, updatedAt: new Date() },
      })
      .returning();
    return setting;
  }

  // Analytics operations
  async createAnalytics(data: InsertAnalytics): Promise<Analytics> {
    const [analytic] = await db
      .insert(analytics)
      .values(data)
      .returning();
    return analytic;
  }

  async getAnalyticsByUrlId(urlId: string): Promise<Analytics[]> {
    return await db
      .select()
      .from(analytics)
      .where(eq(analytics.urlId, urlId))
      .orderBy(desc(analytics.timestamp));
  }

  async getAnalyticsSummary(urlId: string): Promise<{
    totalClicks: number;
    clicksByDate: { date: string; count: number }[];
    clicksByCountry: { country: string; count: number }[];
    clicksByDevice: { deviceType: string; count: number }[];
    clicksByBrowser: { browser: string; count: number }[];
    clicksByReferrer: { referrer: string; count: number }[];
  }> {
    const allAnalytics = await this.getAnalyticsByUrlId(urlId);

    // Total clicks
    const totalClicks = allAnalytics.length;

    // Clicks by date (group by day)
    const clicksByDateMap = new Map<string, number>();
    allAnalytics.forEach(a => {
      const date = a.timestamp.toISOString().split('T')[0];
      clicksByDateMap.set(date, (clicksByDateMap.get(date) || 0) + 1);
    });
    const clicksByDate = Array.from(clicksByDateMap.entries())
      .map(([date, count]) => ({ date, count }))
      .sort((a, b) => a.date.localeCompare(b.date));

    // Clicks by country
    const clicksByCountryMap = new Map<string, number>();
    allAnalytics.forEach(a => {
      const country = a.country || 'Unknown';
      clicksByCountryMap.set(country, (clicksByCountryMap.get(country) || 0) + 1);
    });
    const clicksByCountry = Array.from(clicksByCountryMap.entries())
      .map(([country, count]) => ({ country, count }))
      .sort((a, b) => b.count - a.count);

    // Clicks by device
    const clicksByDeviceMap = new Map<string, number>();
    allAnalytics.forEach(a => {
      const deviceType = a.deviceType || 'Unknown';
      clicksByDeviceMap.set(deviceType, (clicksByDeviceMap.get(deviceType) || 0) + 1);
    });
    const clicksByDevice = Array.from(clicksByDeviceMap.entries())
      .map(([deviceType, count]) => ({ deviceType, count }))
      .sort((a, b) => b.count - a.count);

    // Clicks by browser
    const clicksByBrowserMap = new Map<string, number>();
    allAnalytics.forEach(a => {
      const browser = a.browser || 'Unknown';
      clicksByBrowserMap.set(browser, (clicksByBrowserMap.get(browser) || 0) + 1);
    });
    const clicksByBrowser = Array.from(clicksByBrowserMap.entries())
      .map(([browser, count]) => ({ browser, count }))
      .sort((a, b) => b.count - a.count);

    // Clicks by referrer
    const clicksByReferrerMap = new Map<string, number>();
    allAnalytics.forEach(a => {
      let referrer = a.referrer || 'Direct';
      // Clean up referrer to show just domain
      if (referrer !== 'Direct') {
        try {
          const url = new URL(referrer);
          referrer = url.hostname;
        } catch {
          // Keep as is if not a valid URL
        }
      }
      clicksByReferrerMap.set(referrer, (clicksByReferrerMap.get(referrer) || 0) + 1);
    });
    const clicksByReferrer = Array.from(clicksByReferrerMap.entries())
      .map(([referrer, count]) => ({ referrer, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10); // Top 10 referrers

    return {
      totalClicks,
      clicksByDate,
      clicksByCountry,
      clicksByDevice,
      clicksByBrowser,
      clicksByReferrer,
    };
  }
}

export const storage = new DatabaseStorage();

import { type Url, type InsertUrl } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  createUrl(url: InsertUrl): Promise<Url>;
  getUrlByShortCode(shortCode: string): Promise<Url | undefined>;
  getAllUrls(): Promise<Url[]>;
}

export class MemStorage implements IStorage {
  private urls: Map<string, Url>;
  private shortCodeIndex: Map<string, string>;

  constructor() {
    this.urls = new Map();
    this.shortCodeIndex = new Map();
  }

  async createUrl(insertUrl: InsertUrl): Promise<Url> {
    const id = randomUUID();
    const url: Url = {
      ...insertUrl,
      id,
      createdAt: new Date(),
    };
    this.urls.set(id, url);
    this.shortCodeIndex.set(insertUrl.shortCode, id);
    return url;
  }

  async getUrlByShortCode(shortCode: string): Promise<Url | undefined> {
    const id = this.shortCodeIndex.get(shortCode);
    if (!id) return undefined;
    return this.urls.get(id);
  }

  async getAllUrls(): Promise<Url[]> {
    return Array.from(this.urls.values()).sort(
      (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
    );
  }
}

export const storage = new MemStorage();

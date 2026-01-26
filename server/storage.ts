import { 
  subscribers, type Subscriber, type InsertSubscriber,
  socialPosts, type SocialPost, type InsertSocialPost,
  automationRules, type AutomationRule, type InsertAutomationRule,
  keywords, type Keyword, type InsertKeyword,
  demographicTargets, type DemographicTarget, type InsertDemographicTarget,
  analyticsSnapshots, type AnalyticsSnapshot, type InsertAnalyticsSnapshot,
  socialConnections, type SocialConnection, type InsertSocialConnection,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and } from "drizzle-orm";

export interface IStorage {
  // Subscribers
  getSubscribers(): Promise<Subscriber[]>;
  getSubscriber(id: string): Promise<Subscriber | undefined>;
  getSubscriberByEmail(email: string): Promise<Subscriber | undefined>;
  createSubscriber(subscriber: InsertSubscriber): Promise<Subscriber>;
  deleteSubscriber(id: string): Promise<void>;

  // Social Posts
  getSocialPosts(userId?: string): Promise<SocialPost[]>;
  getSocialPost(id: string): Promise<SocialPost | undefined>;
  createSocialPost(post: InsertSocialPost): Promise<SocialPost>;
  updateSocialPost(id: string, updates: Partial<InsertSocialPost>): Promise<SocialPost | undefined>;
  deleteSocialPost(id: string): Promise<void>;

  // Automation Rules
  getAutomationRules(userId?: string): Promise<AutomationRule[]>;
  getAutomationRule(id: string): Promise<AutomationRule | undefined>;
  createAutomationRule(rule: InsertAutomationRule): Promise<AutomationRule>;
  updateAutomationRule(id: string, updates: Partial<InsertAutomationRule>): Promise<AutomationRule | undefined>;
  deleteAutomationRule(id: string): Promise<void>;

  // Keywords
  getKeywords(userId?: string): Promise<Keyword[]>;
  getKeyword(id: string): Promise<Keyword | undefined>;
  createKeyword(keyword: InsertKeyword): Promise<Keyword>;
  updateKeyword(id: string, updates: Partial<InsertKeyword>): Promise<Keyword | undefined>;
  deleteKeyword(id: string): Promise<void>;

  // Demographic Targets
  getDemographicTargets(userId?: string): Promise<DemographicTarget[]>;
  getDemographicTarget(id: string): Promise<DemographicTarget | undefined>;
  createDemographicTarget(target: InsertDemographicTarget): Promise<DemographicTarget>;
  updateDemographicTarget(id: string, updates: Partial<InsertDemographicTarget>): Promise<DemographicTarget | undefined>;
  deleteDemographicTarget(id: string): Promise<void>;

  // Analytics
  getAnalyticsSnapshots(userId?: string): Promise<AnalyticsSnapshot[]>;
  createAnalyticsSnapshot(snapshot: InsertAnalyticsSnapshot): Promise<AnalyticsSnapshot>;

  // Social Connections
  getSocialConnections(userId: string): Promise<SocialConnection[]>;
  getSocialConnection(userId: string, platform: string): Promise<SocialConnection | undefined>;
  upsertSocialConnection(connection: InsertSocialConnection): Promise<SocialConnection>;
  disconnectPlatform(userId: string, platform: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // Subscribers
  async getSubscribers(): Promise<Subscriber[]> {
    return db.select().from(subscribers).orderBy(desc(subscribers.createdAt));
  }

  async getSubscriber(id: string): Promise<Subscriber | undefined> {
    const [subscriber] = await db.select().from(subscribers).where(eq(subscribers.id, id));
    return subscriber;
  }

  async getSubscriberByEmail(email: string): Promise<Subscriber | undefined> {
    const [subscriber] = await db.select().from(subscribers).where(eq(subscribers.email, email));
    return subscriber;
  }

  async createSubscriber(insertSubscriber: InsertSubscriber): Promise<Subscriber> {
    const [subscriber] = await db.insert(subscribers).values(insertSubscriber).returning();
    return subscriber;
  }

  async deleteSubscriber(id: string): Promise<void> {
    await db.delete(subscribers).where(eq(subscribers.id, id));
  }

  // Social Posts
  async getSocialPosts(userId?: string): Promise<SocialPost[]> {
    if (userId) {
      return db.select().from(socialPosts).where(eq(socialPosts.userId, userId)).orderBy(desc(socialPosts.createdAt));
    }
    return db.select().from(socialPosts).orderBy(desc(socialPosts.createdAt));
  }

  async getSocialPost(id: string): Promise<SocialPost | undefined> {
    const [post] = await db.select().from(socialPosts).where(eq(socialPosts.id, id));
    return post;
  }

  async createSocialPost(post: InsertSocialPost): Promise<SocialPost> {
    const [created] = await db.insert(socialPosts).values(post).returning();
    return created;
  }

  async updateSocialPost(id: string, updates: Partial<InsertSocialPost>): Promise<SocialPost | undefined> {
    const [updated] = await db.update(socialPosts)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(socialPosts.id, id))
      .returning();
    return updated;
  }

  async deleteSocialPost(id: string): Promise<void> {
    await db.delete(socialPosts).where(eq(socialPosts.id, id));
  }

  // Automation Rules
  async getAutomationRules(userId?: string): Promise<AutomationRule[]> {
    if (userId) {
      return db.select().from(automationRules).where(eq(automationRules.userId, userId)).orderBy(desc(automationRules.createdAt));
    }
    return db.select().from(automationRules).orderBy(desc(automationRules.createdAt));
  }

  async getAutomationRule(id: string): Promise<AutomationRule | undefined> {
    const [rule] = await db.select().from(automationRules).where(eq(automationRules.id, id));
    return rule;
  }

  async createAutomationRule(rule: InsertAutomationRule): Promise<AutomationRule> {
    const [created] = await db.insert(automationRules).values(rule).returning();
    return created;
  }

  async updateAutomationRule(id: string, updates: Partial<InsertAutomationRule>): Promise<AutomationRule | undefined> {
    const [updated] = await db.update(automationRules)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(automationRules.id, id))
      .returning();
    return updated;
  }

  async deleteAutomationRule(id: string): Promise<void> {
    await db.delete(automationRules).where(eq(automationRules.id, id));
  }

  // Keywords
  async getKeywords(userId?: string): Promise<Keyword[]> {
    if (userId) {
      return db.select().from(keywords).where(eq(keywords.userId, userId)).orderBy(desc(keywords.createdAt));
    }
    return db.select().from(keywords).orderBy(desc(keywords.createdAt));
  }

  async getKeyword(id: string): Promise<Keyword | undefined> {
    const [keyword] = await db.select().from(keywords).where(eq(keywords.id, id));
    return keyword;
  }

  async createKeyword(keyword: InsertKeyword): Promise<Keyword> {
    const [created] = await db.insert(keywords).values(keyword).returning();
    return created;
  }

  async updateKeyword(id: string, updates: Partial<InsertKeyword>): Promise<Keyword | undefined> {
    const [updated] = await db.update(keywords)
      .set(updates)
      .where(eq(keywords.id, id))
      .returning();
    return updated;
  }

  async deleteKeyword(id: string): Promise<void> {
    await db.delete(keywords).where(eq(keywords.id, id));
  }

  // Demographic Targets
  async getDemographicTargets(userId?: string): Promise<DemographicTarget[]> {
    if (userId) {
      return db.select().from(demographicTargets).where(eq(demographicTargets.userId, userId)).orderBy(desc(demographicTargets.createdAt));
    }
    return db.select().from(demographicTargets).orderBy(desc(demographicTargets.createdAt));
  }

  async getDemographicTarget(id: string): Promise<DemographicTarget | undefined> {
    const [target] = await db.select().from(demographicTargets).where(eq(demographicTargets.id, id));
    return target;
  }

  async createDemographicTarget(target: InsertDemographicTarget): Promise<DemographicTarget> {
    const [created] = await db.insert(demographicTargets).values(target).returning();
    return created;
  }

  async updateDemographicTarget(id: string, updates: Partial<InsertDemographicTarget>): Promise<DemographicTarget | undefined> {
    const [updated] = await db.update(demographicTargets)
      .set(updates)
      .where(eq(demographicTargets.id, id))
      .returning();
    return updated;
  }

  async deleteDemographicTarget(id: string): Promise<void> {
    await db.delete(demographicTargets).where(eq(demographicTargets.id, id));
  }

  // Analytics
  async getAnalyticsSnapshots(userId?: string): Promise<AnalyticsSnapshot[]> {
    if (userId) {
      return db.select().from(analyticsSnapshots).where(eq(analyticsSnapshots.userId, userId)).orderBy(desc(analyticsSnapshots.date));
    }
    return db.select().from(analyticsSnapshots).orderBy(desc(analyticsSnapshots.date));
  }

  async createAnalyticsSnapshot(snapshot: InsertAnalyticsSnapshot): Promise<AnalyticsSnapshot> {
    const [created] = await db.insert(analyticsSnapshots).values(snapshot).returning();
    return created;
  }

  // Social Connections
  async getSocialConnections(userId: string): Promise<SocialConnection[]> {
    return db.select().from(socialConnections).where(eq(socialConnections.userId, userId));
  }

  async getSocialConnection(userId: string, platform: string): Promise<SocialConnection | undefined> {
    const [connection] = await db.select().from(socialConnections)
      .where(and(eq(socialConnections.userId, userId), eq(socialConnections.platform, platform)));
    return connection;
  }

  async upsertSocialConnection(connection: InsertSocialConnection): Promise<SocialConnection> {
    const existing = await this.getSocialConnection(connection.userId, connection.platform);
    if (existing) {
      const [updated] = await db.update(socialConnections)
        .set({ ...connection, updatedAt: new Date() })
        .where(eq(socialConnections.id, existing.id))
        .returning();
      return updated;
    }
    const [created] = await db.insert(socialConnections).values(connection).returning();
    return created;
  }

  async disconnectPlatform(userId: string, platform: string): Promise<void> {
    await db.update(socialConnections)
      .set({ 
        isConnected: false, 
        accessToken: null, 
        refreshToken: null, 
        tokenExpiry: null,
        updatedAt: new Date() 
      })
      .where(and(eq(socialConnections.userId, userId), eq(socialConnections.platform, platform)));
  }
}

export const storage = new DatabaseStorage();

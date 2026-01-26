import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, registerAuthRoutes, isAuthenticated } from "./replit_integrations/auth";
import { 
  insertSubscriberSchema, 
  insertSocialPostSchema,
  insertAutomationRuleSchema,
  insertKeywordSchema,
  insertDemographicTargetSchema,
} from "@shared/schema";
import { z } from "zod";

// Partial update schemas (exclude immutable fields)
const updateSocialPostSchema = insertSocialPostSchema.partial().omit({ userId: true });
const updateAutomationRuleSchema = insertAutomationRuleSchema.partial().omit({ userId: true });
const updateKeywordSchema = insertKeywordSchema.partial().omit({ userId: true });
const updateDemographicTargetSchema = insertDemographicTargetSchema.partial().omit({ userId: true });

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Setup authentication
  await setupAuth(app);
  registerAuthRoutes(app);

  // === PUBLIC ROUTES ===

  // Newsletter Subscribers (public)
  app.post("/api/subscribers", async (req, res) => {
    try {
      const parsed = insertSubscriberSchema.parse(req.body);
      
      // Check if already subscribed
      const existing = await storage.getSubscriberByEmail(parsed.email);
      if (existing) {
        return res.status(400).json({ message: "Email already subscribed" });
      }
      
      const subscriber = await storage.createSubscriber(parsed);
      res.status(201).json(subscriber);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      console.error("Error creating subscriber:", error);
      res.status(500).json({ message: "Failed to subscribe" });
    }
  });

  // === PROTECTED ROUTES ===

  // Social Posts
  app.get("/api/social-posts", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub;
      const posts = await storage.getSocialPosts(userId);
      res.json(posts);
    } catch (error) {
      console.error("Error fetching posts:", error);
      res.status(500).json({ message: "Failed to fetch posts" });
    }
  });

  app.post("/api/social-posts", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub;
      const parsed = insertSocialPostSchema.parse({ ...req.body, userId });
      const post = await storage.createSocialPost(parsed);
      res.status(201).json(post);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      console.error("Error creating post:", error);
      res.status(500).json({ message: "Failed to create post" });
    }
  });

  app.patch("/api/social-posts/:id", isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.user?.claims?.sub;
      
      // Verify ownership
      const existing = await storage.getSocialPost(id);
      if (!existing) {
        return res.status(404).json({ message: "Post not found" });
      }
      if (existing.userId !== userId) {
        return res.status(403).json({ message: "Unauthorized" });
      }
      
      // Validate and only allow specific fields to be updated
      const parsed = updateSocialPostSchema.parse(req.body);
      const updated = await storage.updateSocialPost(id, parsed);
      res.json(updated);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      console.error("Error updating post:", error);
      res.status(500).json({ message: "Failed to update post" });
    }
  });

  app.delete("/api/social-posts/:id", isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.user?.claims?.sub;
      
      // Verify ownership
      const existing = await storage.getSocialPost(id);
      if (!existing) {
        return res.status(404).json({ message: "Post not found" });
      }
      if (existing.userId !== userId) {
        return res.status(403).json({ message: "Unauthorized" });
      }
      
      await storage.deleteSocialPost(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting post:", error);
      res.status(500).json({ message: "Failed to delete post" });
    }
  });

  // Automation Rules
  app.get("/api/automation-rules", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub;
      const rules = await storage.getAutomationRules(userId);
      res.json(rules);
    } catch (error) {
      console.error("Error fetching rules:", error);
      res.status(500).json({ message: "Failed to fetch rules" });
    }
  });

  app.post("/api/automation-rules", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub;
      const parsed = insertAutomationRuleSchema.parse({ ...req.body, userId });
      const rule = await storage.createAutomationRule(parsed);
      res.status(201).json(rule);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      console.error("Error creating rule:", error);
      res.status(500).json({ message: "Failed to create rule" });
    }
  });

  app.patch("/api/automation-rules/:id", isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.user?.claims?.sub;
      
      // Verify ownership
      const existing = await storage.getAutomationRule(id);
      if (!existing) {
        return res.status(404).json({ message: "Rule not found" });
      }
      if (existing.userId !== userId) {
        return res.status(403).json({ message: "Unauthorized" });
      }
      
      // Validate and only allow specific fields to be updated
      const parsed = updateAutomationRuleSchema.parse(req.body);
      const updated = await storage.updateAutomationRule(id, parsed);
      res.json(updated);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      console.error("Error updating rule:", error);
      res.status(500).json({ message: "Failed to update rule" });
    }
  });

  app.delete("/api/automation-rules/:id", isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.user?.claims?.sub;
      
      // Verify ownership
      const existing = await storage.getAutomationRule(id);
      if (!existing) {
        return res.status(404).json({ message: "Rule not found" });
      }
      if (existing.userId !== userId) {
        return res.status(403).json({ message: "Unauthorized" });
      }
      
      await storage.deleteAutomationRule(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting rule:", error);
      res.status(500).json({ message: "Failed to delete rule" });
    }
  });

  // Keywords
  app.get("/api/keywords", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub;
      const keywordList = await storage.getKeywords(userId);
      res.json(keywordList);
    } catch (error) {
      console.error("Error fetching keywords:", error);
      res.status(500).json({ message: "Failed to fetch keywords" });
    }
  });

  app.post("/api/keywords", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub;
      const parsed = insertKeywordSchema.parse({ ...req.body, userId });
      const keyword = await storage.createKeyword(parsed);
      res.status(201).json(keyword);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      console.error("Error creating keyword:", error);
      res.status(500).json({ message: "Failed to create keyword" });
    }
  });

  app.patch("/api/keywords/:id", isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.user?.claims?.sub;
      
      // Verify ownership
      const existing = await storage.getKeyword(id);
      if (!existing) {
        return res.status(404).json({ message: "Keyword not found" });
      }
      if (existing.userId !== userId) {
        return res.status(403).json({ message: "Unauthorized" });
      }
      
      // Validate and only allow specific fields to be updated
      const parsed = updateKeywordSchema.parse(req.body);
      const updated = await storage.updateKeyword(id, parsed);
      res.json(updated);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      console.error("Error updating keyword:", error);
      res.status(500).json({ message: "Failed to update keyword" });
    }
  });

  app.delete("/api/keywords/:id", isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.user?.claims?.sub;
      
      // Verify ownership
      const existing = await storage.getKeyword(id);
      if (!existing) {
        return res.status(404).json({ message: "Keyword not found" });
      }
      if (existing.userId !== userId) {
        return res.status(403).json({ message: "Unauthorized" });
      }
      
      await storage.deleteKeyword(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting keyword:", error);
      res.status(500).json({ message: "Failed to delete keyword" });
    }
  });

  // Demographic Targets
  app.get("/api/demographic-targets", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub;
      const targets = await storage.getDemographicTargets(userId);
      res.json(targets);
    } catch (error) {
      console.error("Error fetching targets:", error);
      res.status(500).json({ message: "Failed to fetch targets" });
    }
  });

  app.post("/api/demographic-targets", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub;
      const parsed = insertDemographicTargetSchema.parse({ ...req.body, userId });
      const target = await storage.createDemographicTarget(parsed);
      res.status(201).json(target);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      console.error("Error creating target:", error);
      res.status(500).json({ message: "Failed to create target" });
    }
  });

  app.patch("/api/demographic-targets/:id", isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.user?.claims?.sub;
      
      // Verify ownership
      const existing = await storage.getDemographicTarget(id);
      if (!existing) {
        return res.status(404).json({ message: "Target not found" });
      }
      if (existing.userId !== userId) {
        return res.status(403).json({ message: "Unauthorized" });
      }
      
      // Validate and only allow specific fields to be updated
      const parsed = updateDemographicTargetSchema.parse(req.body);
      const updated = await storage.updateDemographicTarget(id, parsed);
      res.json(updated);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      console.error("Error updating target:", error);
      res.status(500).json({ message: "Failed to update target" });
    }
  });

  app.delete("/api/demographic-targets/:id", isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.user?.claims?.sub;
      
      // Verify ownership
      const existing = await storage.getDemographicTarget(id);
      if (!existing) {
        return res.status(404).json({ message: "Target not found" });
      }
      if (existing.userId !== userId) {
        return res.status(403).json({ message: "Unauthorized" });
      }
      
      await storage.deleteDemographicTarget(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting target:", error);
      res.status(500).json({ message: "Failed to delete target" });
    }
  });

  // Analytics (read-only)
  app.get("/api/analytics", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub;
      const snapshots = await storage.getAnalyticsSnapshots(userId);
      res.json(snapshots);
    } catch (error) {
      console.error("Error fetching analytics:", error);
      res.status(500).json({ message: "Failed to fetch analytics" });
    }
  });

  return httpServer;
}

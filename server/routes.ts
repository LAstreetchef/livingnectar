import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, registerAuthRoutes, isAuthenticated } from "./replit_integrations/auth";
import { createShopifyCheckout, getShopifyProducts } from "./lib/shopify";
import { 
  insertSubscriberSchema, 
  insertSocialPostSchema,
  insertAutomationRuleSchema,
  insertKeywordSchema,
  insertDemographicTargetSchema,
  insertSocialConnectionSchema,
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

  // Simple code-based access verification
  const ACCESS_CODE = "888888";
  const ADMIN_USER_ID = "admin"; // Default user ID for code-based access
  
  // Middleware to check code-based authentication
  const isCodeAuthenticated = (req: any, res: any, next: any) => {
    const accessCookie = req.cookies?.dashboard_access;
    if (accessCookie === "verified") {
      // Set a dummy user object for compatibility
      req.codeUser = { id: ADMIN_USER_ID };
      return next();
    }
    return res.status(401).json({ message: "Unauthorized" });
  };
  
  app.post("/api/access/verify", (req, res) => {
    const { code } = req.body;
    
    // Validate code format
    if (!code || typeof code !== "string" || !/^\d{6}$/.test(code)) {
      return res.status(400).json({ message: "Invalid code format" });
    }
    
    if (code === ACCESS_CODE) {
      // Set a cookie to mark as authenticated
      res.cookie("dashboard_access", "verified", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      });
      return res.json({ success: true });
    }
    
    return res.status(401).json({ message: "Invalid access code" });
  });

  app.get("/api/access/check", (req, res) => {
    const accessCookie = req.cookies?.dashboard_access;
    if (accessCookie === "verified") {
      return res.json({ authenticated: true });
    }
    return res.json({ authenticated: false });
  });

  app.post("/api/access/logout", (req, res) => {
    res.clearCookie("dashboard_access");
    return res.json({ success: true });
  });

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
  app.get("/api/social-posts", isCodeAuthenticated, async (req: any, res) => {
    try {
      const userId = req.codeUser?.id;
      const posts = await storage.getSocialPosts(userId);
      res.json(posts);
    } catch (error) {
      console.error("Error fetching posts:", error);
      res.status(500).json({ message: "Failed to fetch posts" });
    }
  });

  app.post("/api/social-posts", isCodeAuthenticated, async (req: any, res) => {
    try {
      const userId = req.codeUser?.id;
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

  app.patch("/api/social-posts/:id", isCodeAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.codeUser?.id;
      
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

  app.delete("/api/social-posts/:id", isCodeAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.codeUser?.id;
      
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
  app.get("/api/automation-rules", isCodeAuthenticated, async (req: any, res) => {
    try {
      const userId = req.codeUser?.id;
      const rules = await storage.getAutomationRules(userId);
      res.json(rules);
    } catch (error) {
      console.error("Error fetching rules:", error);
      res.status(500).json({ message: "Failed to fetch rules" });
    }
  });

  app.post("/api/automation-rules", isCodeAuthenticated, async (req: any, res) => {
    try {
      const userId = req.codeUser?.id;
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

  app.patch("/api/automation-rules/:id", isCodeAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.codeUser?.id;
      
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

  app.delete("/api/automation-rules/:id", isCodeAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.codeUser?.id;
      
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
  app.get("/api/keywords", isCodeAuthenticated, async (req: any, res) => {
    try {
      const userId = req.codeUser?.id;
      const keywordList = await storage.getKeywords(userId);
      res.json(keywordList);
    } catch (error) {
      console.error("Error fetching keywords:", error);
      res.status(500).json({ message: "Failed to fetch keywords" });
    }
  });

  app.post("/api/keywords", isCodeAuthenticated, async (req: any, res) => {
    try {
      const userId = req.codeUser?.id;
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

  app.patch("/api/keywords/:id", isCodeAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.codeUser?.id;
      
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

  app.delete("/api/keywords/:id", isCodeAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.codeUser?.id;
      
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
  app.get("/api/demographic-targets", isCodeAuthenticated, async (req: any, res) => {
    try {
      const userId = req.codeUser?.id;
      const targets = await storage.getDemographicTargets(userId);
      res.json(targets);
    } catch (error) {
      console.error("Error fetching targets:", error);
      res.status(500).json({ message: "Failed to fetch targets" });
    }
  });

  app.post("/api/demographic-targets", isCodeAuthenticated, async (req: any, res) => {
    try {
      const userId = req.codeUser?.id;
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

  app.patch("/api/demographic-targets/:id", isCodeAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.codeUser?.id;
      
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

  app.delete("/api/demographic-targets/:id", isCodeAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.codeUser?.id;
      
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
  app.get("/api/analytics", isCodeAuthenticated, async (req: any, res) => {
    try {
      const userId = req.codeUser?.id;
      const snapshots = await storage.getAnalyticsSnapshots(userId);
      res.json(snapshots);
    } catch (error) {
      console.error("Error fetching analytics:", error);
      res.status(500).json({ message: "Failed to fetch analytics" });
    }
  });

  // Shopify Integration
  app.get("/api/products", async (req, res) => {
    try {
      const products = await getShopifyProducts();
      res.json(products);
    } catch (error: any) {
      console.error("Error fetching Shopify products:", error);
      res.status(500).json({ message: error.message || "Failed to fetch products" });
    }
  });

  app.post("/api/checkout", async (req, res) => {
    try {
      const { lineItems } = req.body;
      
      if (!lineItems || !Array.isArray(lineItems) || lineItems.length === 0) {
        return res.status(400).json({ message: "lineItems array is required" });
      }
      
      for (const item of lineItems) {
        if (!item.variantId || typeof item.quantity !== "number" || item.quantity < 1) {
          return res.status(400).json({ 
            message: "Each line item must have variantId (string) and quantity (positive number)" 
          });
        }
      }
      
      const result = await createShopifyCheckout(lineItems);
      res.json(result);
    } catch (error: any) {
      console.error("Error creating Shopify checkout:", error);
      res.status(500).json({ message: error.message || "Failed to create checkout" });
    }
  });

  // Social Connections
  app.get("/api/social-connections", isCodeAuthenticated, async (req: any, res) => {
    try {
      const userId = req.codeUser?.id;
      const connections = await storage.getSocialConnections(userId);
      
      // Return connection status without exposing tokens
      const safeConnections = connections.map(c => ({
        id: c.id,
        platform: c.platform,
        isConnected: c.isConnected,
        platformUsername: c.platformUsername,
        profileImageUrl: c.profileImageUrl,
        connectedAt: c.connectedAt,
      }));
      
      res.json(safeConnections);
    } catch (error) {
      console.error("Error fetching connections:", error);
      res.status(500).json({ message: "Failed to fetch connections" });
    }
  });

  app.post("/api/social-connections/:platform/disconnect", isCodeAuthenticated, async (req: any, res) => {
    try {
      const userId = req.codeUser?.id;
      const { platform } = req.params;
      
      await storage.disconnectPlatform(userId, platform);
      res.json({ message: "Disconnected successfully" });
    } catch (error) {
      console.error("Error disconnecting platform:", error);
      res.status(500).json({ message: "Failed to disconnect" });
    }
  });

  // OAuth initiation endpoints
  const getBaseUrl = (req: any) => {
    const protocol = req.headers['x-forwarded-proto'] || 'https';
    const host = req.headers.host;
    return `${protocol}://${host}`;
  };

  // Twitter/X OAuth 2.0
  app.get("/api/auth/twitter", isCodeAuthenticated, async (req: any, res) => {
    try {
      const clientId = process.env.TWITTER_CLIENT_ID;
      if (!clientId) {
        return res.status(503).json({ message: "Twitter integration not configured" });
      }
      
      const baseUrl = getBaseUrl(req);
      const redirectUri = `${baseUrl}/api/auth/twitter/callback`;
      const userId = req.codeUser?.id;
      const nonce = generateSecureNonce();
      const state = await generateStateWithHmac(userId, nonce);
      const codeVerifier = generateCodeVerifier();
      const codeChallenge = await generateCodeChallenge(codeVerifier);
      
      // Store code verifier and nonce in session
      req.session.twitterCodeVerifier = codeVerifier;
      req.session.twitterNonce = nonce;
      
      const authUrl = `https://twitter.com/i/oauth2/authorize?` +
        `response_type=code&` +
        `client_id=${clientId}&` +
        `redirect_uri=${encodeURIComponent(redirectUri)}&` +
        `scope=${encodeURIComponent('tweet.read tweet.write users.read offline.access')}&` +
        `state=${state}&` +
        `code_challenge=${codeChallenge}&` +
        `code_challenge_method=S256`;
      
      res.json({ authUrl });
    } catch (error) {
      console.error("Error initiating Twitter auth:", error);
      res.status(500).json({ message: "Failed to initiate Twitter authentication" });
    }
  });

  app.get("/api/auth/twitter/callback", async (req: any, res) => {
    try {
      const { code, state } = req.query;
      const clientId = process.env.TWITTER_CLIENT_ID;
      const clientSecret = process.env.TWITTER_CLIENT_SECRET;
      
      if (!code || !state || !clientId || !clientSecret) {
        return res.redirect("/dashboard/settings?error=twitter_auth_failed");
      }
      
      // Verify state HMAC
      const stateData = await verifyStateHmac(state as string);
      if (!stateData) {
        console.error("Twitter OAuth: Invalid state HMAC");
        return res.redirect("/dashboard/settings?error=twitter_invalid_state");
      }
      
      const { userId, nonce } = stateData;
      const sessionNonce = req.session?.twitterNonce;
      const codeVerifier = req.session?.twitterCodeVerifier;
      
      // Verify nonce matches session
      if (!sessionNonce || sessionNonce !== nonce) {
        console.error("Twitter OAuth: Nonce mismatch");
        return res.redirect("/dashboard/settings?error=twitter_session_expired");
      }
      
      // Verify code verifier exists
      if (!codeVerifier) {
        console.error("Twitter OAuth: Missing code verifier");
        return res.redirect("/dashboard/settings?error=twitter_session_expired");
      }
      
      // Clear session values
      delete req.session.twitterNonce;
      delete req.session.twitterCodeVerifier;
      
      const baseUrl = getBaseUrl(req);
      const redirectUri = `${baseUrl}/api/auth/twitter/callback`;
      
      // Exchange code for tokens
      const tokenResponse = await fetch('https://api.twitter.com/2/oauth2/token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'Authorization': `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString('base64')}`,
        },
        body: new URLSearchParams({
          grant_type: 'authorization_code',
          code: code as string,
          redirect_uri: redirectUri,
          code_verifier: codeVerifier,
        }),
      });
      
      if (!tokenResponse.ok) {
        console.error("Twitter token exchange failed:", await tokenResponse.text());
        return res.redirect("/dashboard/settings?error=twitter_token_failed");
      }
      
      const tokens = await tokenResponse.json();
      
      // Get user info
      const userResponse = await fetch('https://api.twitter.com/2/users/me?user.fields=profile_image_url', {
        headers: { 'Authorization': `Bearer ${tokens.access_token}` },
      });
      
      const userData = await userResponse.json();
      
      await storage.upsertSocialConnection({
        userId,
        platform: 'twitter',
        isConnected: true,
        accessToken: tokens.access_token,
        refreshToken: tokens.refresh_token,
        tokenExpiry: new Date(Date.now() + tokens.expires_in * 1000),
        platformUserId: userData.data?.id,
        platformUsername: userData.data?.username,
        profileImageUrl: userData.data?.profile_image_url,
        connectedAt: new Date(),
      });
      
      res.redirect("/dashboard/settings?connected=twitter");
    } catch (error) {
      console.error("Twitter callback error:", error);
      res.redirect("/dashboard/settings?error=twitter_auth_failed");
    }
  });

  // Facebook/Instagram Meta OAuth
  app.get("/api/auth/facebook", isCodeAuthenticated, async (req: any, res) => {
    try {
      const clientId = process.env.FACEBOOK_APP_ID;
      if (!clientId) {
        return res.status(503).json({ message: "Facebook integration not configured" });
      }
      
      const baseUrl = getBaseUrl(req);
      const redirectUri = `${baseUrl}/api/auth/facebook/callback`;
      const userId = req.codeUser?.id;
      const nonce = generateSecureNonce();
      const state = await generateStateWithHmac(userId, nonce);
      
      // Store nonce in session
      req.session.facebookNonce = nonce;
      
      const authUrl = `https://www.facebook.com/v18.0/dialog/oauth?` +
        `client_id=${clientId}&` +
        `redirect_uri=${encodeURIComponent(redirectUri)}&` +
        `scope=${encodeURIComponent('pages_manage_posts,pages_read_engagement,instagram_basic,instagram_content_publish')}&` +
        `state=${state}`;
      
      res.json({ authUrl });
    } catch (error) {
      console.error("Error initiating Facebook auth:", error);
      res.status(500).json({ message: "Failed to initiate Facebook authentication" });
    }
  });

  app.get("/api/auth/facebook/callback", async (req: any, res) => {
    try {
      const { code, state } = req.query;
      const clientId = process.env.FACEBOOK_APP_ID;
      const clientSecret = process.env.FACEBOOK_APP_SECRET;
      
      if (!code || !state || !clientId || !clientSecret) {
        return res.redirect("/dashboard/settings?error=facebook_auth_failed");
      }
      
      // Verify state HMAC
      const stateData = await verifyStateHmac(state as string);
      if (!stateData) {
        console.error("Facebook OAuth: Invalid state HMAC");
        return res.redirect("/dashboard/settings?error=facebook_invalid_state");
      }
      
      const { userId, nonce } = stateData;
      const sessionNonce = req.session?.facebookNonce;
      
      // Verify nonce matches session
      if (!sessionNonce || sessionNonce !== nonce) {
        console.error("Facebook OAuth: Nonce mismatch");
        return res.redirect("/dashboard/settings?error=facebook_session_expired");
      }
      
      // Clear session value
      delete req.session.facebookNonce;
      
      const baseUrl = getBaseUrl(req);
      const redirectUri = `${baseUrl}/api/auth/facebook/callback`;
      
      // Exchange code for tokens
      const tokenResponse = await fetch(
        `https://graph.facebook.com/v18.0/oauth/access_token?` +
        `client_id=${clientId}&` +
        `redirect_uri=${encodeURIComponent(redirectUri)}&` +
        `client_secret=${clientSecret}&` +
        `code=${code}`
      );
      
      if (!tokenResponse.ok) {
        return res.redirect("/dashboard/settings?error=facebook_token_failed");
      }
      
      const tokens = await tokenResponse.json();
      
      // Get user info
      const userResponse = await fetch(
        `https://graph.facebook.com/me?fields=id,name,picture&access_token=${tokens.access_token}`
      );
      const userData = await userResponse.json();
      
      // Store Facebook connection
      await storage.upsertSocialConnection({
        userId,
        platform: 'facebook',
        isConnected: true,
        accessToken: tokens.access_token,
        tokenExpiry: tokens.expires_in ? new Date(Date.now() + tokens.expires_in * 1000) : null,
        platformUserId: userData.id,
        platformUsername: userData.name,
        profileImageUrl: userData.picture?.data?.url,
        connectedAt: new Date(),
      });
      
      // Also store Instagram connection (they share the same token)
      await storage.upsertSocialConnection({
        userId,
        platform: 'instagram',
        isConnected: true,
        accessToken: tokens.access_token,
        tokenExpiry: tokens.expires_in ? new Date(Date.now() + tokens.expires_in * 1000) : null,
        platformUserId: userData.id,
        platformUsername: userData.name,
        connectedAt: new Date(),
      });
      
      res.redirect("/dashboard/settings?connected=facebook");
    } catch (error) {
      console.error("Facebook callback error:", error);
      res.redirect("/dashboard/settings?error=facebook_auth_failed");
    }
  });

  // LinkedIn OAuth
  app.get("/api/auth/linkedin", isCodeAuthenticated, async (req: any, res) => {
    try {
      const clientId = process.env.LINKEDIN_CLIENT_ID;
      if (!clientId) {
        return res.status(503).json({ message: "LinkedIn integration not configured" });
      }
      
      const baseUrl = getBaseUrl(req);
      const redirectUri = `${baseUrl}/api/auth/linkedin/callback`;
      const userId = req.codeUser?.id;
      const nonce = generateSecureNonce();
      const state = await generateStateWithHmac(userId, nonce);
      
      // Store nonce in session
      req.session.linkedinNonce = nonce;
      
      const authUrl = `https://www.linkedin.com/oauth/v2/authorization?` +
        `response_type=code&` +
        `client_id=${clientId}&` +
        `redirect_uri=${encodeURIComponent(redirectUri)}&` +
        `scope=${encodeURIComponent('openid profile w_member_social')}&` +
        `state=${state}`;
      
      res.json({ authUrl });
    } catch (error) {
      console.error("Error initiating LinkedIn auth:", error);
      res.status(500).json({ message: "Failed to initiate LinkedIn authentication" });
    }
  });

  app.get("/api/auth/linkedin/callback", async (req: any, res) => {
    try {
      const { code, state } = req.query;
      const clientId = process.env.LINKEDIN_CLIENT_ID;
      const clientSecret = process.env.LINKEDIN_CLIENT_SECRET;
      
      if (!code || !state || !clientId || !clientSecret) {
        return res.redirect("/dashboard/settings?error=linkedin_auth_failed");
      }
      
      // Verify state HMAC
      const stateData = await verifyStateHmac(state as string);
      if (!stateData) {
        console.error("LinkedIn OAuth: Invalid state HMAC");
        return res.redirect("/dashboard/settings?error=linkedin_invalid_state");
      }
      
      const { userId, nonce } = stateData;
      const sessionNonce = req.session?.linkedinNonce;
      
      // Verify nonce matches session
      if (!sessionNonce || sessionNonce !== nonce) {
        console.error("LinkedIn OAuth: Nonce mismatch");
        return res.redirect("/dashboard/settings?error=linkedin_session_expired");
      }
      
      // Clear session value
      delete req.session.linkedinNonce;
      
      const baseUrl = getBaseUrl(req);
      const redirectUri = `${baseUrl}/api/auth/linkedin/callback`;
      
      // Exchange code for tokens
      const tokenResponse = await fetch('https://www.linkedin.com/oauth/v2/accessToken', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          grant_type: 'authorization_code',
          code: code as string,
          redirect_uri: redirectUri,
          client_id: clientId,
          client_secret: clientSecret,
        }),
      });
      
      if (!tokenResponse.ok) {
        return res.redirect("/dashboard/settings?error=linkedin_token_failed");
      }
      
      const tokens = await tokenResponse.json();
      
      // Get user info using OpenID Connect userinfo endpoint
      const userResponse = await fetch('https://api.linkedin.com/v2/userinfo', {
        headers: { 'Authorization': `Bearer ${tokens.access_token}` },
      });
      const userData = await userResponse.json();
      
      await storage.upsertSocialConnection({
        userId,
        platform: 'linkedin',
        isConnected: true,
        accessToken: tokens.access_token,
        refreshToken: tokens.refresh_token,
        tokenExpiry: new Date(Date.now() + tokens.expires_in * 1000),
        platformUserId: userData.sub,
        platformUsername: userData.name,
        profileImageUrl: userData.picture,
        connectedAt: new Date(),
      });
      
      res.redirect("/dashboard/settings?connected=linkedin");
    } catch (error) {
      console.error("LinkedIn callback error:", error);
      res.redirect("/dashboard/settings?error=linkedin_auth_failed");
    }
  });

  return httpServer;
}

// Helper functions for PKCE and OAuth security
function generateCodeVerifier(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~';
  let result = '';
  const length = 128;
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

async function generateCodeChallenge(verifier: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(verifier);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Buffer.from(digest).toString('base64url');
}

function generateSecureNonce(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < 32; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

async function generateStateWithHmac(userId: string, nonce: string): Promise<string> {
  const data = JSON.stringify({ userId, nonce, ts: Date.now() });
  const secret = process.env.SESSION_SECRET || 'fallback-secret';
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(data));
  const hmac = Buffer.from(signature).toString('base64url');
  return Buffer.from(JSON.stringify({ data, hmac })).toString('base64url');
}

async function verifyStateHmac(state: string): Promise<{ userId: string; nonce: string; ts: number } | null> {
  try {
    const decoded = JSON.parse(Buffer.from(state, 'base64url').toString());
    const { data, hmac } = decoded;
    
    const secret = process.env.SESSION_SECRET || 'fallback-secret';
    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey(
      'raw',
      encoder.encode(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['verify']
    );
    
    const expectedSignature = Buffer.from(hmac, 'base64url');
    const isValid = await crypto.subtle.verify('HMAC', key, expectedSignature, encoder.encode(data));
    
    if (!isValid) return null;
    
    const parsed = JSON.parse(data);
    // Check timestamp is within 10 minutes
    if (Date.now() - parsed.ts > 10 * 60 * 1000) return null;
    
    return parsed;
  } catch {
    return null;
  }
}

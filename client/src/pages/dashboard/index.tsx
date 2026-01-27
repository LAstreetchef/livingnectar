import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  BarChart3,
  Calendar,
  Hash,
  PenSquare,
  TrendingUp,
  TrendingDown,
  Users,
  Zap,
  Eye,
  Heart,
  ArrowRight,
  Sparkles,
  Activity,
  Lightbulb,
  AlertTriangle,
  Clock,
  CheckCircle2,
  MessageSquare,
  Share2,
  Target,
  Flame,
  ChevronRight,
} from "lucide-react";
import { SiInstagram, SiFacebook, SiX, SiLinkedin } from "react-icons/si";
import type { SocialPost, AutomationRule, Keyword } from "@shared/schema";
import { useAuth } from "@/hooks/use-auth";

const platformIcons = {
  instagram: SiInstagram,
  facebook: SiFacebook,
  twitter: SiX,
  linkedin: SiLinkedin,
};

const platformColors = {
  instagram: "text-pink-500",
  facebook: "text-blue-600",
  twitter: "text-foreground",
  linkedin: "text-blue-500",
};

// Animation variants
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      ease: "easeOut",
    },
  },
};

const cardHoverVariants = {
  rest: { scale: 1, boxShadow: "0 1px 3px rgba(0,0,0,0.1)" },
  hover: { 
    scale: 1.02, 
    boxShadow: "0 10px 40px rgba(0,0,0,0.12)",
    transition: { duration: 0.3, ease: "easeOut" }
  },
};

// Animated counter component
function AnimatedCounter({ value, duration = 2000 }: { value: number; duration?: number }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let startTime: number;
    let animationFrame: number;

    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      setCount(Math.floor(progress * value));
      
      if (progress < 1) {
        animationFrame = requestAnimationFrame(animate);
      }
    };

    animationFrame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrame);
  }, [value, duration]);

  return <span>{count.toLocaleString()}</span>;
}

// Get greeting based on time of day
function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

// Mock chart data
const engagementData = [
  { name: "Mon", engagement: 2400, followers: 400 },
  { name: "Tue", engagement: 1398, followers: 300 },
  { name: "Wed", engagement: 9800, followers: 600 },
  { name: "Thu", engagement: 3908, followers: 450 },
  { name: "Fri", engagement: 4800, followers: 550 },
  { name: "Sat", engagement: 3800, followers: 400 },
  { name: "Sun", engagement: 4300, followers: 480 },
];

const platformData = [
  { name: "Instagram", value: 45, color: "#E1306C" },
  { name: "Facebook", value: 28, color: "#1877F2" },
  { name: "Twitter", value: 18, color: "#1DA1F2" },
  { name: "LinkedIn", value: 9, color: "#0A66C2" },
];

// AI Insights mock data
const aiInsights = [
  {
    type: "opportunity",
    icon: Lightbulb,
    title: "Best Time to Post",
    description: "Your audience is most active between 6-8 PM. Consider scheduling posts during this window.",
    color: "text-amber-500",
    bgColor: "bg-amber-500/10",
  },
  {
    type: "alert",
    icon: AlertTriangle,
    title: "Engagement Drop",
    description: "Instagram engagement dropped 12% this week. Try using more video content.",
    color: "text-red-500",
    bgColor: "bg-red-500/10",
  },
  {
    type: "success",
    icon: TrendingUp,
    title: "Trending Hashtag",
    description: "#NaturalSweetener is trending. Great opportunity to create content around this.",
    color: "text-emerald-500",
    bgColor: "bg-emerald-500/10",
  },
];

// Activity feed mock data
const activityFeed = [
  { id: 1, type: "post", text: "Published post on Instagram", time: "2 minutes ago", icon: CheckCircle2, color: "text-emerald-500" },
  { id: 2, type: "engagement", text: "New comment on Facebook post", time: "15 minutes ago", icon: MessageSquare, color: "text-blue-500" },
  { id: 3, type: "share", text: "Your post was shared 23 times", time: "1 hour ago", icon: Share2, color: "text-purple-500" },
  { id: 4, type: "follower", text: "+45 new followers on Instagram", time: "3 hours ago", icon: Users, color: "text-pink-500" },
];

export default function DashboardHome() {
  const { user } = useAuth();
  const [selectedInsight, setSelectedInsight] = useState<number | null>(null);
  
  const { data: posts, isLoading: postsLoading } = useQuery<SocialPost[]>({
    queryKey: ["/api/social-posts"],
  });

  const { data: rules, isLoading: rulesLoading } = useQuery<AutomationRule[]>({
    queryKey: ["/api/automation-rules"],
  });

  const { data: keywords, isLoading: keywordsLoading } = useQuery<Keyword[]>({
    queryKey: ["/api/keywords"],
  });

  const scheduledPosts = posts?.filter((p) => p.status === "scheduled") || [];
  const publishedPosts = posts?.filter((p) => p.status === "published") || [];
  const activeRules = rules?.filter((r) => r.isActive) || [];
  const activeKeywords = keywords?.filter((k) => k.isActive) || [];

  const stats = [
    {
      title: "Total Followers",
      value: 12450,
      change: 3.2,
      changeType: "increase" as const,
      icon: Users,
      gradient: "from-primary/20 via-primary/10 to-transparent",
      iconBg: "bg-primary/10",
      iconColor: "text-primary",
    },
    {
      title: "Engagement",
      value: 8920,
      change: 5.1,
      changeType: "increase" as const,
      icon: Heart,
      gradient: "from-pink-500/20 via-pink-500/10 to-transparent",
      iconBg: "bg-pink-500/10",
      iconColor: "text-pink-500",
    },
    {
      title: "Impressions",
      value: 45600,
      change: -2.3,
      changeType: "decrease" as const,
      icon: Eye,
      gradient: "from-blue-500/20 via-blue-500/10 to-transparent",
      iconBg: "bg-blue-500/10",
      iconColor: "text-blue-500",
    },
    {
      title: "Scheduled",
      value: scheduledPosts.length,
      subtitle: "Posts ready",
      icon: Calendar,
      gradient: "from-emerald-500/20 via-emerald-500/10 to-transparent",
      iconBg: "bg-emerald-500/10",
      iconColor: "text-emerald-500",
    },
  ];

  const featureCards = [
    {
      title: "Create Post",
      description: "Compose and publish content across all platforms",
      icon: PenSquare,
      href: "/dashboard/compose",
      gradient: "from-orange-500 to-amber-500",
    },
    {
      title: "Schedule",
      description: "Plan and schedule your content calendar",
      icon: Calendar,
      href: "/dashboard/schedule",
      gradient: "from-blue-500 to-cyan-500",
    },
    {
      title: "Automation",
      description: "Set up auto-posting and engagement rules",
      icon: Zap,
      href: "/dashboard/automation",
      gradient: "from-purple-500 to-pink-500",
    },
    {
      title: "Analytics",
      description: "Track performance and growth metrics",
      icon: BarChart3,
      href: "/dashboard/analytics",
      gradient: "from-emerald-500 to-teal-500",
    },
  ];

  const userName = user?.firstName || user?.email?.split("@")[0] || "there";

  return (
    <motion.div
      className="space-y-8"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Animated Hero Section */}
      <motion.div
        variants={itemVariants}
        className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary via-primary/90 to-accent p-8 text-primary-foreground"
      >
        {/* Animated background shapes */}
        <div className="absolute inset-0 overflow-hidden">
          <motion.div
            className="absolute -top-20 -right-20 h-64 w-64 rounded-full bg-white/10 blur-3xl"
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.3, 0.5, 0.3],
            }}
            transition={{
              duration: 8,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
          <motion.div
            className="absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-white/10 blur-3xl"
            animate={{
              scale: [1.2, 1, 1.2],
              opacity: [0.5, 0.3, 0.5],
            }}
            transition={{
              duration: 8,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        </div>

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="flex items-center gap-2 mb-2"
            >
              <Flame className="h-5 w-5 text-accent" />
              <span className="text-sm font-medium text-primary-foreground/80" data-testid="text-hero-streak">Active streak: 7 days</span>
            </motion.div>
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-3xl lg:text-4xl font-bold mb-2"
              data-testid="text-welcome-greeting"
            >
              {getGreeting()}, {userName}!
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="text-primary-foreground/80 text-lg"
              data-testid="text-welcome-subtitle"
            >
              Your Living Nectar marketing command center is ready.
            </motion.p>

            {/* Quick Stats Row */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="flex flex-wrap items-center gap-6 mt-6"
              data-testid="hero-quick-stats"
            >
              <div className="flex items-center gap-2" data-testid="hero-stat-posts">
                <div className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-sm">
                  <span className="font-bold" data-testid="text-hero-posts-count">{publishedPosts.length}</span> posts this month
                </span>
              </div>
              <div className="flex items-center gap-2" data-testid="hero-stat-engagement">
                <TrendingUp className="h-4 w-4 text-emerald-400" />
                <span className="text-sm">
                  <span className="font-bold" data-testid="text-hero-engagement">+23%</span> engagement
                </span>
              </div>
              <div className="flex items-center gap-2" data-testid="hero-stat-automations">
                <Target className="h-4 w-4 text-accent" />
                <span className="text-sm">
                  <span className="font-bold" data-testid="text-hero-automations-count">{activeRules.length}</span> automations active
                </span>
              </div>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.6 }}
            className="flex flex-wrap gap-3"
          >
            <Button
              asChild
              size="lg"
              className="gap-2 bg-white text-primary"
              data-testid="button-create-post"
            >
              <Link href="/dashboard/compose">
                <Sparkles className="h-4 w-4" />
                New Post
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="gap-2 border-white/30 text-white backdrop-blur-sm"
              data-testid="button-view-analytics"
            >
              <Link href="/dashboard/analytics">
                <BarChart3 className="h-4 w-4" />
                View Analytics
              </Link>
            </Button>
          </motion.div>
        </div>
      </motion.div>

      {/* Stats Grid with Animated Counters */}
      <motion.div
        variants={itemVariants}
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        {stats.map((stat, index) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 * index }}
            whileHover={{ scale: 1.02, transition: { duration: 0.2 } }}
          >
            <Card className="relative overflow-hidden border-0 shadow-lg" data-testid={`stat-card-${stat.title.toLowerCase().replace(" ", "-")}`}>
              <div className={`absolute inset-0 bg-gradient-to-br ${stat.gradient}`} />
              <CardContent className="p-6 relative">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground" data-testid={`text-stat-label-${stat.title.toLowerCase().replace(" ", "-")}`}>{stat.title}</p>
                    <p className="text-3xl font-bold mt-1" data-testid={`text-stat-value-${stat.title.toLowerCase().replace(" ", "-")}`}>
                      {postsLoading && stat.title === "Scheduled" ? (
                        <Skeleton className="h-9 w-16" />
                      ) : (
                        <AnimatedCounter value={stat.value} duration={1500 + index * 200} />
                      )}
                    </p>
                  </div>
                  <motion.div
                    className={`h-12 w-12 rounded-xl ${stat.iconBg} flex items-center justify-center`}
                    whileHover={{ rotate: [0, -10, 10, 0] }}
                    transition={{ duration: 0.5 }}
                  >
                    <stat.icon className={`h-6 w-6 ${stat.iconColor}`} />
                  </motion.div>
                </div>
                <div className="flex items-center gap-1.5 mt-3">
                  {stat.change !== undefined ? (
                    <>
                      <div className={`flex items-center gap-1 ${stat.changeType === "increase" ? "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10" : "text-red-600 dark:text-red-400 bg-red-500/10"} px-2 py-0.5 rounded-full`} data-testid={`badge-stat-change-${stat.title.toLowerCase().replace(" ", "-")}`}>
                        {stat.changeType === "increase" ? (
                          <TrendingUp className="h-3 w-3" />
                        ) : (
                          <TrendingDown className="h-3 w-3" />
                        )}
                        <span className="text-xs font-medium" data-testid={`text-stat-change-value-${stat.title.toLowerCase().replace(" ", "-")}`}>{stat.changeType === "increase" ? "+" : ""}{stat.change}%</span>
                      </div>
                      <span className="text-xs text-muted-foreground" data-testid={`text-stat-change-period-${stat.title.toLowerCase().replace(" ", "-")}`}>this week</span>
                    </>
                  ) : (
                    <span className="text-xs text-muted-foreground" data-testid={`text-stat-subtitle-${stat.title.toLowerCase().replace(" ", "-")}`}>{stat.subtitle}</span>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </motion.div>

      {/* Feature Cards Grid with Hover Effects */}
      <motion.div variants={itemVariants}>
        <h2 className="text-xl font-semibold mb-4" data-testid="text-quick-actions-title">Quick Actions</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {featureCards.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 * index }}
              whileHover={{ y: -4 }}
            >
              <Link href={feature.href}>
                <Card
                  className="group cursor-pointer h-full overflow-visible border-0 shadow-lg hover-elevate"
                  data-testid={`feature-card-${feature.title.toLowerCase().replace(" ", "-")}`}
                >
                  <CardContent className="p-6 h-full">
                    <div className={`h-12 w-12 rounded-xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center mb-4 shadow-lg`}>
                      <feature.icon className="h-6 w-6 text-white" />
                    </div>
                    <h3 className="font-semibold mb-1" data-testid={`text-feature-title-${feature.title.toLowerCase().replace(" ", "-")}`}>{feature.title}</h3>
                    <p className="text-sm text-muted-foreground" data-testid={`text-feature-desc-${feature.title.toLowerCase().replace(" ", "-")}`}>{feature.description}</p>
                    <div className="flex items-center gap-1 mt-4 text-sm font-medium text-primary">
                      <ChevronRight className="h-4 w-4" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Charts and AI Insights Row */}
      <motion.div variants={itemVariants} className="grid gap-6 lg:grid-cols-3">
        {/* Engagement Chart */}
        <Card className="lg:col-span-2 border-0 shadow-lg">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between gap-4">
              <div>
                <CardTitle data-testid="text-engagement-chart-title">Engagement Overview</CardTitle>
                <p className="text-sm text-muted-foreground mt-1" data-testid="text-engagement-chart-subtitle">Weekly performance across platforms</p>
              </div>
              <Badge variant="secondary" className="gap-1" data-testid="badge-engagement-trend">
                <TrendingUp className="h-3 w-3" />
                <span data-testid="text-engagement-trend-value">+12% this week</span>
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-[280px] mt-4" data-testid="chart-engagement-container">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={engagementData}>
                  <defs>
                    <linearGradient id="engagementGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="name" className="text-xs" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                  <YAxis className="text-xs" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                    }}
                    labelStyle={{ color: 'hsl(var(--foreground))' }}
                  />
                  <Area
                    type="monotone"
                    dataKey="engagement"
                    stroke="hsl(var(--primary))"
                    strokeWidth={2}
                    fill="url(#engagementGradient)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* AI Insights Card */}
        <Card className="border-0 shadow-lg">
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                <Sparkles className="h-4 w-4 text-white" />
              </div>
              <CardTitle data-testid="text-ai-insights-title">AI Insights</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {aiInsights.map((insight, index) => (
              <motion.button
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 * index }}
                whileHover={{ scale: 1.02 }}
                onClick={() => setSelectedInsight(selectedInsight === index ? null : index)}
                className={`w-full text-left p-3 rounded-xl cursor-pointer ${insight.bgColor} hover-elevate`}
                data-testid={`button-insight-${index}`}
                aria-expanded={selectedInsight === index}
              >
                <div className="flex items-start gap-3">
                  <div className={`h-8 w-8 rounded-lg ${insight.bgColor} flex items-center justify-center shrink-0`}>
                    <insight.icon className={`h-4 w-4 ${insight.color}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm" data-testid={`text-insight-title-${index}`}>{insight.title}</p>
                    <AnimatePresence>
                      {selectedInsight === index && (
                        <motion.p
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          className="text-xs text-muted-foreground mt-1"
                          data-testid={`text-insight-description-${index}`}
                        >
                          {insight.description}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>
                  <ChevronRight className={`h-4 w-4 text-muted-foreground transition-transform ${selectedInsight === index ? "rotate-90" : ""}`} data-testid={`icon-insight-chevron-${index}`} />
                </div>
              </motion.button>
            ))}
          </CardContent>
        </Card>
      </motion.div>

      {/* Platform Distribution and Activity Feed */}
      <motion.div variants={itemVariants} className="grid gap-6 lg:grid-cols-3">
        {/* Platform Distribution */}
        <Card className="border-0 shadow-lg">
          <CardHeader className="pb-2">
            <CardTitle data-testid="text-platform-distribution-title">Platform Distribution</CardTitle>
            <p className="text-sm text-muted-foreground" data-testid="text-platform-distribution-subtitle">Engagement by platform</p>
          </CardHeader>
          <CardContent>
            <div className="h-[200px]" data-testid="chart-platform-container">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={platformData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {platformData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-2 gap-2 mt-4" data-testid="platform-legend">
              {platformData.map((platform) => (
                <div key={platform.name} className="flex items-center gap-2" data-testid={`platform-legend-${platform.name.toLowerCase()}`}>
                  <div className="h-3 w-3 rounded-full" style={{ backgroundColor: platform.color }} />
                  <span className="text-xs text-muted-foreground" data-testid={`text-platform-name-${platform.name.toLowerCase()}`}>{platform.name}</span>
                  <span className="text-xs font-medium ml-auto" data-testid={`text-platform-value-${platform.name.toLowerCase()}`}>{platform.value}%</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Activity Timeline */}
        <Card className="lg:col-span-2 border-0 shadow-lg">
          <CardHeader className="flex flex-row items-center justify-between gap-4 pb-2">
            <div>
              <CardTitle data-testid="text-activity-title">Recent Activity</CardTitle>
              <p className="text-sm text-muted-foreground mt-1" data-testid="text-activity-subtitle">Your latest updates and interactions</p>
            </div>
            <Button variant="outline" size="sm" data-testid="button-view-all-activity">
              View All
              <ArrowRight className="h-4 w-4 ml-1" />
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {activityFeed.map((activity, index) => (
                <motion.div
                  key={activity.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 * index }}
                  className="flex items-start gap-4 p-3 rounded-xl bg-muted/30 hover-elevate"
                  data-testid={`activity-item-${activity.id}`}
                >
                  <div className={`h-10 w-10 rounded-lg bg-background flex items-center justify-center shrink-0 shadow-sm`}>
                    <activity.icon className={`h-5 w-5 ${activity.color}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium" data-testid={`text-activity-text-${activity.id}`}>{activity.text}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <Clock className="h-3 w-3 text-muted-foreground" />
                      <span className="text-xs text-muted-foreground" data-testid={`text-activity-time-${activity.id}`}>{activity.time}</span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Recent Posts Section */}
      <motion.div variants={itemVariants}>
        <Card className="border-0 shadow-lg">
          <CardHeader className="flex flex-row items-center justify-between gap-4 pb-4">
            <div>
              <CardTitle data-testid="text-recent-posts-title">Recent Posts</CardTitle>
              <p className="text-sm text-muted-foreground mt-1" data-testid="text-recent-posts-subtitle">Your latest content across platforms</p>
            </div>
            <Button variant="outline" size="sm" asChild data-testid="button-view-all-posts">
              <Link href="/dashboard/schedule">
                View All
                <ArrowRight className="h-4 w-4 ml-1" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {postsLoading ? (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {[...Array(3)].map((_, i) => (
                  <Skeleton key={i} className="h-32 w-full rounded-xl" />
                ))}
              </div>
            ) : posts && posts.length > 0 ? (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {posts.slice(0, 6).map((post, index) => {
                  const PlatformIcon = platformIcons[post.platform as keyof typeof platformIcons];
                  const platformColor = platformColors[post.platform as keyof typeof platformColors] || "text-foreground";
                  return (
                    <Link key={post.id} href="/dashboard/schedule">
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.05 * index }}
                        whileHover={{ y: -4 }}
                        className="p-4 rounded-xl bg-muted/30 overflow-visible hover-elevate transition-all"
                        data-testid={`post-item-${post.id}`}
                      >
                        <div className="flex items-center gap-3 mb-3">
                          <div className="h-8 w-8 rounded-lg bg-background flex items-center justify-center shadow-sm">
                            {PlatformIcon && <PlatformIcon className={`h-4 w-4 ${platformColor}`} />}
                          </div>
                          <Badge
                            variant={post.status === "published" ? "default" : post.status === "scheduled" ? "secondary" : "outline"}
                            className="text-xs"
                            data-testid={`badge-post-status-${post.id}`}
                          >
                            {post.status}
                          </Badge>
                        </div>
                        <p className="text-sm text-foreground line-clamp-2 font-medium" data-testid={`text-post-content-${post.id}`}>{post.content}</p>
                        {post.scheduledFor && (
                          <div className="flex items-center gap-1 mt-3 text-xs text-muted-foreground" data-testid={`text-post-date-${post.id}`}>
                            <Calendar className="h-3 w-3" />
                            {new Date(post.scheduledFor).toLocaleDateString()}
                          </div>
                        )}
                      </motion.div>
                    </Link>
                  );
                })}
              </div>
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-12 rounded-xl bg-muted/30"
              >
                <div className="h-16 w-16 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4">
                  <PenSquare className="h-8 w-8 text-muted-foreground" />
                </div>
                <h3 className="font-medium mb-1" data-testid="text-empty-posts-title">No posts yet</h3>
                <p className="text-sm text-muted-foreground mb-4" data-testid="text-empty-posts-description">Get started by creating your first post</p>
                <Button asChild data-testid="button-create-first-post">
                  <Link href="/dashboard/compose">Create Post</Link>
                </Button>
              </motion.div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";
import {
  BarChart3,
  Calendar,
  Hash,
  PenSquare,
  TrendingUp,
  Users,
  Zap,
  Eye,
  Heart,
  ArrowRight,
  Sparkles,
  Target,
  Activity,
} from "lucide-react";
import { SiInstagram, SiFacebook, SiX, SiLinkedin } from "react-icons/si";
import type { SocialPost, AutomationRule, Keyword } from "@shared/schema";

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

export default function DashboardHome() {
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

  const mockStats = {
    totalFollowers: 12450,
    weeklyGrowth: 3.2,
    totalEngagement: 8920,
    impressions: 45600,
  };

  const featureCards = [
    {
      title: "Create Post",
      description: "Compose and publish content across all platforms",
      icon: PenSquare,
      href: "/dashboard/compose",
      gradient: "from-orange-500/20 to-amber-500/20",
      iconColor: "text-orange-500",
    },
    {
      title: "Schedule",
      description: "Plan and schedule your content calendar",
      icon: Calendar,
      href: "/dashboard/schedule",
      gradient: "from-blue-500/20 to-cyan-500/20",
      iconColor: "text-blue-500",
    },
    {
      title: "Automation",
      description: "Set up auto-posting and engagement rules",
      icon: Zap,
      href: "/dashboard/automation",
      gradient: "from-purple-500/20 to-pink-500/20",
      iconColor: "text-purple-500",
    },
    {
      title: "Analytics",
      description: "Track performance and growth metrics",
      icon: BarChart3,
      href: "/dashboard/analytics",
      gradient: "from-emerald-500/20 to-teal-500/20",
      iconColor: "text-emerald-500",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Welcome back</h1>
          <p className="text-muted-foreground mt-1">
            Your Living Nectar marketing command center
          </p>
        </div>
        <Button asChild size="lg" className="gap-2" data-testid="button-create-post">
          <Link href="/dashboard/compose">
            <Sparkles className="h-4 w-4" />
            New Post
          </Link>
        </Button>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent" />
          <CardContent className="p-6 relative">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Followers</p>
                <p className="text-3xl font-bold mt-1" data-testid="stat-followers">
                  {mockStats.totalFollowers.toLocaleString()}
                </p>
              </div>
              <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <Users className="h-6 w-6 text-primary" />
              </div>
            </div>
            <div className="flex items-center gap-1.5 mt-3">
              <div className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                <TrendingUp className="h-3 w-3" />
                <span className="text-xs font-medium">+{mockStats.weeklyGrowth}%</span>
              </div>
              <span className="text-xs text-muted-foreground">this week</span>
            </div>
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-pink-500/5 to-transparent" />
          <CardContent className="p-6 relative">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Engagement</p>
                <p className="text-3xl font-bold mt-1" data-testid="stat-engagement">
                  {mockStats.totalEngagement.toLocaleString()}
                </p>
              </div>
              <div className="h-12 w-12 rounded-xl bg-pink-500/10 flex items-center justify-center">
                <Heart className="h-6 w-6 text-pink-500" />
              </div>
            </div>
            <div className="flex items-center gap-2 mt-3">
              <span className="text-xs text-muted-foreground">Likes, comments & shares</span>
            </div>
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent" />
          <CardContent className="p-6 relative">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Impressions</p>
                <p className="text-3xl font-bold mt-1" data-testid="stat-impressions">
                  {mockStats.impressions.toLocaleString()}
                </p>
              </div>
              <div className="h-12 w-12 rounded-xl bg-blue-500/10 flex items-center justify-center">
                <Eye className="h-6 w-6 text-blue-500" />
              </div>
            </div>
            <div className="flex items-center gap-2 mt-3">
              <span className="text-xs text-muted-foreground">Total reach this month</span>
            </div>
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-transparent" />
          <CardContent className="p-6 relative">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Scheduled</p>
                <p className="text-3xl font-bold mt-1" data-testid="stat-scheduled">
                  {postsLoading ? "..." : scheduledPosts.length}
                </p>
              </div>
              <div className="h-12 w-12 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                <Calendar className="h-6 w-6 text-emerald-500" />
              </div>
            </div>
            <div className="flex items-center gap-2 mt-3">
              <span className="text-xs text-muted-foreground">Posts ready to publish</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Feature Cards Grid */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {featureCards.map((feature) => (
            <Link key={feature.title} href={feature.href}>
              <Card className="group cursor-pointer h-full hover-elevate transition-all duration-200" data-testid={`feature-card-${feature.title.toLowerCase().replace(" ", "-")}`}>
                <CardContent className={`p-6 h-full bg-gradient-to-br ${feature.gradient}`}>
                  <div className={`h-10 w-10 rounded-lg bg-background/80 flex items-center justify-center mb-4`}>
                    <feature.icon className={`h-5 w-5 ${feature.iconColor}`} />
                  </div>
                  <h3 className="font-semibold mb-1">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground">{feature.description}</p>
                  <div className="flex items-center gap-1 mt-4 text-sm font-medium text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                    Open <ArrowRight className="h-4 w-4" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>

      {/* Two Column Layout */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recent Posts - Takes 2 columns */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between gap-4 pb-4">
            <div>
              <CardTitle>Recent Posts</CardTitle>
              <p className="text-sm text-muted-foreground mt-1">Your latest content across platforms</p>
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
              <div className="space-y-3">
                {[...Array(3)].map((_, i) => (
                  <Skeleton key={i} className="h-20 w-full" />
                ))}
              </div>
            ) : posts && posts.length > 0 ? (
              <div className="space-y-3">
                {posts.slice(0, 4).map((post) => {
                  const PlatformIcon = platformIcons[post.platform as keyof typeof platformIcons];
                  const platformColor = platformColors[post.platform as keyof typeof platformColors] || "text-foreground";
                  return (
                    <div
                      key={post.id}
                      className="flex items-start gap-4 p-4 rounded-xl bg-muted/30 border border-transparent hover:border-border hover:bg-muted/50 transition-colors"
                      data-testid={`post-item-${post.id}`}
                    >
                      <div className="h-10 w-10 rounded-lg bg-background flex items-center justify-center shrink-0">
                        {PlatformIcon && <PlatformIcon className={`h-5 w-5 ${platformColor}`} />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-foreground line-clamp-2 font-medium">{post.content}</p>
                        <div className="flex items-center gap-2 mt-2">
                          <Badge
                            variant={post.status === "published" ? "default" : post.status === "scheduled" ? "secondary" : "outline"}
                            className="text-xs"
                          >
                            {post.status}
                          </Badge>
                          {post.scheduledFor && (
                            <span className="text-xs text-muted-foreground">
                              {new Date(post.scheduledFor).toLocaleDateString()}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-12 rounded-xl bg-muted/30">
                <div className="h-16 w-16 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4">
                  <PenSquare className="h-8 w-8 text-muted-foreground" />
                </div>
                <h3 className="font-medium mb-1">No posts yet</h3>
                <p className="text-sm text-muted-foreground mb-4">Get started by creating your first post</p>
                <Button asChild>
                  <Link href="/dashboard/compose">Create Post</Link>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* System Status - Takes 1 column */}
        <div className="space-y-6">
          {/* Connected Platforms */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Platforms</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-pink-500 to-purple-600 flex items-center justify-center">
                    <SiInstagram className="h-4 w-4 text-white" />
                  </div>
                  <span className="text-sm font-medium">Instagram</span>
                </div>
                <Badge variant="outline" className="text-emerald-600 border-emerald-200 bg-emerald-50 dark:bg-emerald-950 dark:border-emerald-800">Connected</Badge>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-lg bg-blue-600 flex items-center justify-center">
                    <SiFacebook className="h-4 w-4 text-white" />
                  </div>
                  <span className="text-sm font-medium">Facebook</span>
                </div>
                <Badge variant="outline" className="text-emerald-600 border-emerald-200 bg-emerald-50 dark:bg-emerald-950 dark:border-emerald-800">Connected</Badge>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-lg bg-foreground flex items-center justify-center">
                    <SiX className="h-4 w-4 text-background" />
                  </div>
                  <span className="text-sm font-medium">X / Twitter</span>
                </div>
                <Badge variant="outline" className="text-emerald-600 border-emerald-200 bg-emerald-50 dark:bg-emerald-950 dark:border-emerald-800">Connected</Badge>
              </div>
            </CardContent>
          </Card>

          {/* Quick Stats */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Status</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-lg bg-purple-500/10 flex items-center justify-center">
                    <Zap className="h-4 w-4 text-purple-500" />
                  </div>
                  <span className="text-sm">Active Rules</span>
                </div>
                {rulesLoading ? (
                  <Skeleton className="h-6 w-8" />
                ) : (
                  <span className="text-sm font-bold" data-testid="badge-active-rules">
                    {activeRules.length}
                  </span>
                )}
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-lg bg-amber-500/10 flex items-center justify-center">
                    <Hash className="h-4 w-4 text-amber-500" />
                  </div>
                  <span className="text-sm">Keywords</span>
                </div>
                {keywordsLoading ? (
                  <Skeleton className="h-6 w-8" />
                ) : (
                  <span className="text-sm font-bold" data-testid="badge-tracked-keywords">
                    {activeKeywords.length}
                  </span>
                )}
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                    <Activity className="h-4 w-4 text-emerald-500" />
                  </div>
                  <span className="text-sm">Published</span>
                </div>
                {postsLoading ? (
                  <Skeleton className="h-6 w-8" />
                ) : (
                  <span className="text-sm font-bold" data-testid="badge-published-posts">
                    {publishedPosts.length}
                  </span>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

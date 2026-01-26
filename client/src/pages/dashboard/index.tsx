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
  MessageCircle,
  Share2,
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

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground">
            Manage your social media presence for Living Nectar
          </p>
        </div>
        <Button asChild data-testid="button-create-post">
          <Link href="/dashboard/compose">
            <PenSquare className="h-4 w-4 mr-2" />
            Create Post
          </Link>
        </Button>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Total Followers</p>
                <p className="text-2xl font-bold" data-testid="stat-followers">
                  {mockStats.totalFollowers.toLocaleString()}
                </p>
              </div>
              <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                <Users className="h-5 w-5 text-primary" />
              </div>
            </div>
            <div className="flex items-center gap-1 mt-2">
              <TrendingUp className="h-3 w-3 text-green-500" />
              <span className="text-xs text-green-500">+{mockStats.weeklyGrowth}%</span>
              <span className="text-xs text-muted-foreground">this week</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Engagement</p>
                <p className="text-2xl font-bold" data-testid="stat-engagement">
                  {mockStats.totalEngagement.toLocaleString()}
                </p>
              </div>
              <div className="h-10 w-10 rounded-full bg-accent/10 flex items-center justify-center">
                <Heart className="h-5 w-5 text-accent" />
              </div>
            </div>
            <div className="flex items-center gap-2 mt-2">
              <span className="text-xs text-muted-foreground">Likes, comments & shares</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Impressions</p>
                <p className="text-2xl font-bold" data-testid="stat-impressions">
                  {mockStats.impressions.toLocaleString()}
                </p>
              </div>
              <div className="h-10 w-10 rounded-full bg-blue-500/10 flex items-center justify-center">
                <Eye className="h-5 w-5 text-blue-500" />
              </div>
            </div>
            <div className="flex items-center gap-2 mt-2">
              <span className="text-xs text-muted-foreground">Total reach this month</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Scheduled Posts</p>
                <p className="text-2xl font-bold" data-testid="stat-scheduled">
                  {postsLoading ? "..." : scheduledPosts.length}
                </p>
              </div>
              <div className="h-10 w-10 rounded-full bg-green-500/10 flex items-center justify-center">
                <Calendar className="h-5 w-5 text-green-500" />
              </div>
            </div>
            <div className="flex items-center gap-2 mt-2">
              <span className="text-xs text-muted-foreground">Ready to publish</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions & Status */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Quick Actions */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-4 pb-2">
            <CardTitle className="text-lg">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button variant="outline" className="w-full justify-start gap-2" asChild data-testid="button-quick-schedule">
              <Link href="/dashboard/schedule">
                <Calendar className="h-4 w-4" />
                View Schedule
              </Link>
            </Button>
            <Button variant="outline" className="w-full justify-start gap-2" asChild data-testid="button-quick-automation">
              <Link href="/dashboard/automation">
                <Zap className="h-4 w-4" />
                Manage Automation
              </Link>
            </Button>
            <Button variant="outline" className="w-full justify-start gap-2" asChild data-testid="button-quick-keywords">
              <Link href="/dashboard/keywords">
                <Hash className="h-4 w-4" />
                Keyword Targeting
              </Link>
            </Button>
            <Button variant="outline" className="w-full justify-start gap-2" asChild data-testid="button-quick-analytics">
              <Link href="/dashboard/analytics">
                <BarChart3 className="h-4 w-4" />
                View Analytics
              </Link>
            </Button>
          </CardContent>
        </Card>

        {/* System Status */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-4 pb-2">
            <CardTitle className="text-lg">System Status</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Zap className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">Active Automation Rules</span>
              </div>
              {rulesLoading ? (
                <Skeleton className="h-5 w-8" />
              ) : (
                <Badge variant="secondary" data-testid="badge-active-rules">
                  {activeRules.length}
                </Badge>
              )}
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Hash className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">Tracked Keywords</span>
              </div>
              {keywordsLoading ? (
                <Skeleton className="h-5 w-8" />
              ) : (
                <Badge variant="secondary" data-testid="badge-tracked-keywords">
                  {activeKeywords.length}
                </Badge>
              )}
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <PenSquare className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">Published Posts</span>
              </div>
              {postsLoading ? (
                <Skeleton className="h-5 w-8" />
              ) : (
                <Badge variant="secondary" data-testid="badge-published-posts">
                  {publishedPosts.length}
                </Badge>
              )}
            </div>
            <div className="pt-2 border-t">
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium">Connected Platforms</span>
              </div>
              <div className="flex items-center gap-3 mt-2">
                <Badge variant="outline" className="gap-1">
                  <SiInstagram className="h-3 w-3 text-pink-500" />
                  Instagram
                </Badge>
                <Badge variant="outline" className="gap-1">
                  <SiFacebook className="h-3 w-3 text-blue-600" />
                  Facebook
                </Badge>
                <Badge variant="outline" className="gap-1">
                  <SiX className="h-3 w-3" />
                  X
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Posts */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-4 pb-2">
          <CardTitle className="text-lg">Recent Posts</CardTitle>
          <Button variant="ghost" size="sm" asChild data-testid="button-view-all-posts">
            <Link href="/dashboard/schedule">View All</Link>
          </Button>
        </CardHeader>
        <CardContent>
          {postsLoading ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : posts && posts.length > 0 ? (
            <div className="space-y-3">
              {posts.slice(0, 5).map((post) => {
                const PlatformIcon = platformIcons[post.platform as keyof typeof platformIcons] || MessageCircle;
                const platformColor = platformColors[post.platform as keyof typeof platformColors] || "text-foreground";
                return (
                  <div
                    key={post.id}
                    className="flex items-start gap-3 p-3 rounded-md bg-muted/50"
                    data-testid={`post-item-${post.id}`}
                  >
                    <PlatformIcon className={`h-5 w-5 mt-0.5 ${platformColor}`} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-foreground line-clamp-2">{post.content}</p>
                      <div className="flex items-center gap-2 mt-1">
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
            <div className="text-center py-8">
              <PenSquare className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">No posts yet</p>
              <Button variant="outline" size="sm" className="mt-3" asChild>
                <Link href="/dashboard/compose">Create Your First Post</Link>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

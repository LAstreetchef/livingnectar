import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { useState } from "react";
import {
  TrendingUp,
  TrendingDown,
  Users,
  Eye,
  Heart,
  MessageCircle,
  Share2,
  Calendar,
} from "lucide-react";
import { SiInstagram, SiFacebook, SiX, SiLinkedin } from "react-icons/si";

const engagementData = [
  { name: "Mon", likes: 245, comments: 42, shares: 18 },
  { name: "Tue", likes: 312, comments: 58, shares: 24 },
  { name: "Wed", likes: 287, comments: 51, shares: 21 },
  { name: "Thu", likes: 395, comments: 72, shares: 35 },
  { name: "Fri", likes: 468, comments: 89, shares: 42 },
  { name: "Sat", likes: 521, comments: 95, shares: 48 },
  { name: "Sun", likes: 498, comments: 88, shares: 44 },
];

const followersData = [
  { name: "Week 1", followers: 11200 },
  { name: "Week 2", followers: 11450 },
  { name: "Week 3", followers: 11800 },
  { name: "Week 4", followers: 12150 },
  { name: "Week 5", followers: 12450 },
];

const platformData = [
  { name: "Instagram", value: 45, color: "#E1306C" },
  { name: "Facebook", value: 30, color: "#1877F2" },
  { name: "X", value: 15, color: "#000000" },
  { name: "LinkedIn", value: 10, color: "#0A66C2" },
];

const topPosts = [
  {
    id: 1,
    content: "Discover the ancient secret of Living Nectar - natural sweetness that heals...",
    platform: "instagram",
    likes: 1245,
    comments: 89,
    shares: 45,
  },
  {
    id: 2,
    content: "Say goodbye to energy crashes! Living Nectar's low GI keeps you balanced all day...",
    platform: "facebook",
    likes: 892,
    comments: 56,
    shares: 32,
  },
  {
    id: 3,
    content: "B12 in a sweetener? Yes! Living Nectar is nature's multivitamin disguised as sugar...",
    platform: "twitter",
    likes: 678,
    comments: 42,
    shares: 28,
  },
];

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

export default function AnalyticsPage() {
  const [timeRange, setTimeRange] = useState("7days");

  const stats = {
    followers: { value: 12450, change: 3.2, trend: "up" },
    engagement: { value: 8920, change: 5.8, trend: "up" },
    impressions: { value: 45600, change: -2.1, trend: "down" },
    reach: { value: 28400, change: 4.5, trend: "up" },
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Analytics</h1>
          <p className="text-muted-foreground mt-1">
            Track your social media performance
          </p>
        </div>
        <Select value={timeRange} onValueChange={setTimeRange}>
          <SelectTrigger className="w-40" data-testid="select-time-range">
            <Calendar className="h-4 w-4 mr-2" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="7days">Last 7 days</SelectItem>
            <SelectItem value="30days">Last 30 days</SelectItem>
            <SelectItem value="90days">Last 90 days</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Stats Overview */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent" />
          <CardContent className="p-6 relative">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Followers</p>
                <p className="text-3xl font-bold mt-1" data-testid="analytics-followers">
                  {stats.followers.value.toLocaleString()}
                </p>
              </div>
              <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <Users className="h-6 w-6 text-primary" />
              </div>
            </div>
            <div className="flex items-center gap-1.5 mt-3">
              <div className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                <TrendingUp className="h-3 w-3" />
                <span className="text-xs font-medium">+{stats.followers.change}%</span>
              </div>
              <span className="text-xs text-muted-foreground">vs last period</span>
            </div>
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-pink-500/5 to-transparent" />
          <CardContent className="p-6 relative">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Engagement</p>
                <p className="text-3xl font-bold mt-1" data-testid="analytics-engagement">
                  {stats.engagement.value.toLocaleString()}
                </p>
              </div>
              <div className="h-12 w-12 rounded-xl bg-pink-500/10 flex items-center justify-center">
                <Heart className="h-6 w-6 text-pink-500" />
              </div>
            </div>
            <div className="flex items-center gap-1.5 mt-3">
              <div className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                <TrendingUp className="h-3 w-3" />
                <span className="text-xs font-medium">+{stats.engagement.change}%</span>
              </div>
              <span className="text-xs text-muted-foreground">vs last period</span>
            </div>
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent" />
          <CardContent className="p-6 relative">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Impressions</p>
                <p className="text-3xl font-bold mt-1" data-testid="analytics-impressions">
                  {stats.impressions.value.toLocaleString()}
                </p>
              </div>
              <div className="h-12 w-12 rounded-xl bg-blue-500/10 flex items-center justify-center">
                <Eye className="h-6 w-6 text-blue-500" />
              </div>
            </div>
            <div className="flex items-center gap-1.5 mt-3">
              <div className="flex items-center gap-1 text-red-600 dark:text-red-400 bg-red-500/10 px-2 py-0.5 rounded-full">
                <TrendingDown className="h-3 w-3" />
                <span className="text-xs font-medium">{stats.impressions.change}%</span>
              </div>
              <span className="text-xs text-muted-foreground">vs last period</span>
            </div>
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-transparent" />
          <CardContent className="p-6 relative">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Reach</p>
                <p className="text-3xl font-bold mt-1" data-testid="analytics-reach">
                  {stats.reach.value.toLocaleString()}
                </p>
              </div>
              <div className="h-12 w-12 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                <Share2 className="h-6 w-6 text-emerald-500" />
              </div>
            </div>
            <div className="flex items-center gap-1.5 mt-3">
              <div className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                <TrendingUp className="h-3 w-3" />
                <span className="text-xs font-medium">+{stats.reach.change}%</span>
              </div>
              <span className="text-xs text-muted-foreground">vs last period</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Engagement Chart */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Daily Engagement</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={engagementData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" />
                  <YAxis tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                    }}
                  />
                  <Bar dataKey="likes" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="comments" fill="hsl(var(--accent))" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="shares" fill="hsl(var(--muted))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="flex items-center justify-center gap-6 mt-4">
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-primary" />
                <span className="text-sm text-muted-foreground">Likes</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-accent" />
                <span className="text-sm text-muted-foreground">Comments</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-muted" />
                <span className="text-sm text-muted-foreground">Shares</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Followers Growth */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Follower Growth</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={followersData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" />
                  <YAxis tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" domain={["auto", "auto"]} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="followers"
                    stroke="hsl(var(--primary))"
                    strokeWidth={3}
                    dot={{ fill: "hsl(var(--primary))", strokeWidth: 2 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Platform Distribution & Top Posts */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Platform Distribution */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Platform Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={platformData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={70}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {platformData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-2 gap-2 mt-4">
              {platformData.map((platform) => (
                <div key={platform.name} className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full" style={{ backgroundColor: platform.color }} />
                  <span className="text-xs text-muted-foreground">{platform.name}</span>
                  <span className="text-xs font-medium ml-auto">{platform.value}%</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Top Posts */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Top Performing Posts</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {topPosts.map((post, index) => {
                const PlatformIcon = platformIcons[post.platform as keyof typeof platformIcons];
                const platformColor = platformColors[post.platform as keyof typeof platformColors];
                return (
                  <div
                    key={post.id}
                    className="flex items-start gap-3 p-3 rounded-md bg-muted/50"
                    data-testid={`top-post-${post.id}`}
                  >
                    <div className="flex items-center justify-center h-8 w-8 rounded-full bg-background">
                      <span className="text-sm font-bold text-muted-foreground">#{index + 1}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <PlatformIcon className={`h-4 w-4 ${platformColor}`} />
                        <span className="text-xs text-muted-foreground capitalize">{post.platform}</span>
                      </div>
                      <p className="text-sm text-foreground line-clamp-2">{post.content}</p>
                      <div className="flex items-center gap-4 mt-2">
                        <div className="flex items-center gap-1">
                          <Heart className="h-3 w-3 text-muted-foreground" />
                          <span className="text-xs text-muted-foreground">{post.likes.toLocaleString()}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <MessageCircle className="h-3 w-3 text-muted-foreground" />
                          <span className="text-xs text-muted-foreground">{post.comments}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Share2 className="h-3 w-3 text-muted-foreground" />
                          <span className="text-xs text-muted-foreground">{post.shares}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

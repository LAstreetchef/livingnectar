import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar } from "@/components/ui/calendar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";
import { format } from "date-fns";
import {
  Calendar as CalendarIcon,
  List,
  PenSquare,
  Trash2,
  Edit,
  Clock,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { SiInstagram, SiFacebook, SiX, SiLinkedin } from "react-icons/si";
import type { SocialPost } from "@shared/schema";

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

const statusConfig = {
  draft: { label: "Draft", variant: "outline" as const, icon: Edit },
  scheduled: { label: "Scheduled", variant: "secondary" as const, icon: Clock },
  published: { label: "Published", variant: "default" as const, icon: CheckCircle2 },
  failed: { label: "Failed", variant: "destructive" as const, icon: AlertCircle },
};

export default function SchedulePage() {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [view, setView] = useState<"calendar" | "list">("list");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: posts, isLoading } = useQuery<SocialPost[]>({
    queryKey: ["/api/social-posts"],
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/social-posts/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/social-posts"] });
      toast({ title: "Post deleted successfully" });
    },
    onError: () => {
      toast({ title: "Failed to delete post", variant: "destructive" });
    },
  });

  const publishMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("PATCH", `/api/social-posts/${id}`, { status: "published" });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/social-posts"] });
      toast({ title: "Post published successfully" });
    },
    onError: () => {
      toast({ title: "Failed to publish post", variant: "destructive" });
    },
  });

  const scheduledPosts = posts?.filter((p) => p.status === "scheduled") || [];
  const draftPosts = posts?.filter((p) => p.status === "draft") || [];
  const publishedPosts = posts?.filter((p) => p.status === "published") || [];

  const getPostsForDate = (date: Date) => {
    return posts?.filter((post) => {
      if (!post.scheduledFor) return false;
      const postDate = new Date(post.scheduledFor);
      return (
        postDate.getDate() === date.getDate() &&
        postDate.getMonth() === date.getMonth() &&
        postDate.getFullYear() === date.getFullYear()
      );
    }) || [];
  };

  const scheduledDates = posts
    ?.filter((p) => p.scheduledFor)
    .map((p) => new Date(p.scheduledFor!)) || [];

  const renderPostCard = (post: SocialPost) => {
    const PlatformIcon = platformIcons[post.platform as keyof typeof platformIcons];
    const platformColor = platformColors[post.platform as keyof typeof platformColors];
    const status = statusConfig[post.status as keyof typeof statusConfig] || statusConfig.draft;
    const StatusIcon = status.icon;

    return (
      <Card key={post.id} className="hover:shadow-md transition-shadow" data-testid={`post-card-${post.id}`}>
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            {PlatformIcon && (
              <div className={`mt-1 ${platformColor}`}>
                <PlatformIcon className="h-5 w-5" />
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p className="text-sm text-foreground line-clamp-3">{post.content}</p>
              <div className="flex flex-wrap items-center gap-2 mt-3">
                <Badge variant={status.variant} className="gap-1">
                  <StatusIcon className="h-3 w-3" />
                  {status.label}
                </Badge>
                {post.scheduledFor && (
                  <span className="text-xs text-muted-foreground">
                    {format(new Date(post.scheduledFor), "MMM d, yyyy 'at' h:mm a")}
                  </span>
                )}
              </div>
              {post.hashtags && post.hashtags.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2">
                  {post.hashtags.slice(0, 5).map((tag, i) => (
                    <Badge key={i} variant="outline" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                  {post.hashtags.length > 5 && (
                    <Badge variant="outline" className="text-xs">
                      +{post.hashtags.length - 5}
                    </Badge>
                  )}
                </div>
              )}
            </div>
            <div className="flex items-center gap-1">
              {(post.status === "draft" || post.status === "scheduled") && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => publishMutation.mutate(post.id)}
                  disabled={publishMutation.isPending}
                  data-testid={`button-publish-${post.id}`}
                >
                  <CheckCircle2 className="h-4 w-4" />
                </Button>
              )}
              <Button
                variant="ghost"
                size="icon"
                onClick={() => deleteMutation.mutate(post.id)}
                disabled={deleteMutation.isPending}
                data-testid={`button-delete-${post.id}`}
              >
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Content Schedule</h1>
          <p className="text-muted-foreground mt-1">
            Manage and schedule your social media posts
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center border rounded-md">
            <Button
              variant={view === "list" ? "secondary" : "ghost"}
              size="sm"
              onClick={() => setView("list")}
              data-testid="button-view-list"
            >
              <List className="h-4 w-4" />
            </Button>
            <Button
              variant={view === "calendar" ? "secondary" : "ghost"}
              size="sm"
              onClick={() => setView("calendar")}
              data-testid="button-view-calendar"
            >
              <CalendarIcon className="h-4 w-4" />
            </Button>
          </div>
          <Button asChild data-testid="button-new-post">
            <Link href="/dashboard/compose">
              <PenSquare className="h-4 w-4 mr-2" />
              New Post
            </Link>
          </Button>
        </div>
      </div>

      {view === "calendar" ? (
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-1">
            <CardContent className="p-4">
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={setSelectedDate}
                modifiers={{
                  scheduled: scheduledDates,
                }}
                modifiersStyles={{
                  scheduled: { backgroundColor: "hsl(var(--primary) / 0.1)" },
                }}
                className="rounded-md"
              />
            </CardContent>
          </Card>
          <Card className="lg:col-span-2">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">
                {selectedDate ? format(selectedDate, "MMMM d, yyyy") : "Select a date"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-3">
                  {[...Array(2)].map((_, i) => (
                    <Skeleton key={i} className="h-24 w-full" />
                  ))}
                </div>
              ) : selectedDate ? (
                <div className="space-y-3">
                  {getPostsForDate(selectedDate).length > 0 ? (
                    getPostsForDate(selectedDate).map(renderPostCard)
                  ) : (
                    <div className="text-center py-8">
                      <CalendarIcon className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
                      <p className="text-muted-foreground">No posts scheduled for this date</p>
                      <Button variant="outline" size="sm" className="mt-3" asChild>
                        <Link href="/dashboard/compose">Schedule a Post</Link>
                      </Button>
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-muted-foreground text-center py-8">
                  Select a date to view scheduled posts
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      ) : (
        <Tabs defaultValue="scheduled" className="space-y-6">
          <TabsList>
            <TabsTrigger value="scheduled" data-testid="tab-scheduled">
              Scheduled ({scheduledPosts.length})
            </TabsTrigger>
            <TabsTrigger value="drafts" data-testid="tab-drafts">
              Drafts ({draftPosts.length})
            </TabsTrigger>
            <TabsTrigger value="published" data-testid="tab-published">
              Published ({publishedPosts.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="scheduled" className="space-y-4">
            {isLoading ? (
              <div className="space-y-3">
                {[...Array(3)].map((_, i) => (
                  <Skeleton key={i} className="h-24 w-full" />
                ))}
              </div>
            ) : scheduledPosts.length > 0 ? (
              scheduledPosts.map(renderPostCard)
            ) : (
              <Card>
                <CardContent className="py-12 text-center">
                  <Clock className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
                  <p className="text-muted-foreground">No scheduled posts</p>
                  <Button variant="outline" size="sm" className="mt-3" asChild>
                    <Link href="/dashboard/compose">Create and Schedule</Link>
                  </Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="drafts" className="space-y-4">
            {isLoading ? (
              <div className="space-y-3">
                {[...Array(3)].map((_, i) => (
                  <Skeleton key={i} className="h-24 w-full" />
                ))}
              </div>
            ) : draftPosts.length > 0 ? (
              draftPosts.map(renderPostCard)
            ) : (
              <Card>
                <CardContent className="py-12 text-center">
                  <Edit className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
                  <p className="text-muted-foreground">No draft posts</p>
                  <Button variant="outline" size="sm" className="mt-3" asChild>
                    <Link href="/dashboard/compose">Create a Draft</Link>
                  </Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="published" className="space-y-4">
            {isLoading ? (
              <div className="space-y-3">
                {[...Array(3)].map((_, i) => (
                  <Skeleton key={i} className="h-24 w-full" />
                ))}
              </div>
            ) : publishedPosts.length > 0 ? (
              publishedPosts.map(renderPostCard)
            ) : (
              <Card>
                <CardContent className="py-12 text-center">
                  <CheckCircle2 className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
                  <p className="text-muted-foreground">No published posts yet</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}

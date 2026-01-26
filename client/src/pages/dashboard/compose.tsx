import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useLocation, Link } from "wouter";
import { format } from "date-fns";
import {
  CalendarIcon,
  Image,
  Hash,
  Send,
  Clock,
  X,
  CheckCircle2,
  AlertCircle,
  Settings,
} from "lucide-react";
import { SiInstagram, SiFacebook, SiX, SiLinkedin } from "react-icons/si";

type SocialConnection = {
  id: string;
  platform: string;
  isConnected: boolean;
  platformUsername?: string;
};

const platforms = [
  { id: "instagram", name: "Instagram", icon: SiInstagram, color: "text-pink-500" },
  { id: "facebook", name: "Facebook", icon: SiFacebook, color: "text-blue-600" },
  { id: "twitter", name: "X (Twitter)", icon: SiX, color: "text-foreground" },
  { id: "linkedin", name: "LinkedIn", icon: SiLinkedin, color: "text-blue-500" },
];

const suggestedHashtags = [
  "#livingnectar",
  "#ancientsweetner",
  "#healthysugar",
  "#naturalsugar",
  "#guthealth",
  "#b12",
  "#prebiotics",
  "#wellness",
  "#healthyfood",
  "#ketofriendly",
  "#lowgi",
  "#palmyra",
];

export default function ComposePage() {
  const [content, setContent] = useState("");
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([]);
  const [hashtags, setHashtags] = useState<string[]>([]);
  const [newHashtag, setNewHashtag] = useState("");
  const [isScheduled, setIsScheduled] = useState(false);
  const [scheduledDate, setScheduledDate] = useState<Date>();
  const [scheduledTime, setScheduledTime] = useState("09:00");
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();

  const { data: connections } = useQuery<SocialConnection[]>({
    queryKey: ["/api/social-connections"],
  });

  const isConnected = (platformId: string) => {
    return connections?.some((c) => c.platform === platformId && c.isConnected) || false;
  };

  const connectedCount = connections?.filter((c) => c.isConnected).length || 0;

  const createPostMutation = useMutation({
    mutationFn: async (data: {
      platform: string;
      content: string;
      hashtags: string[];
      status: string;
      scheduledFor?: string;
    }) => {
      return apiRequest("POST", "/api/social-posts", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/social-posts"] });
    },
  });

  const togglePlatform = (platformId: string) => {
    setSelectedPlatforms((prev) =>
      prev.includes(platformId)
        ? prev.filter((p) => p !== platformId)
        : [...prev, platformId]
    );
  };

  const addHashtag = (tag: string) => {
    const formattedTag = tag.startsWith("#") ? tag : `#${tag}`;
    if (!hashtags.includes(formattedTag)) {
      setHashtags([...hashtags, formattedTag]);
    }
    setNewHashtag("");
  };

  const removeHashtag = (tag: string) => {
    setHashtags(hashtags.filter((h) => h !== tag));
  };

  const handleSubmit = async () => {
    if (!content.trim()) {
      toast({ title: "Error", description: "Please enter post content", variant: "destructive" });
      return;
    }
    if (selectedPlatforms.length === 0) {
      toast({ title: "Error", description: "Please select at least one platform", variant: "destructive" });
      return;
    }

    let scheduledFor: string | undefined;
    if (isScheduled && scheduledDate) {
      const [hours, minutes] = scheduledTime.split(":");
      const dateTime = new Date(scheduledDate);
      dateTime.setHours(parseInt(hours), parseInt(minutes));
      scheduledFor = dateTime.toISOString();
    }

    try {
      for (const platform of selectedPlatforms) {
        await createPostMutation.mutateAsync({
          platform,
          content: content + (hashtags.length > 0 ? "\n\n" + hashtags.join(" ") : ""),
          hashtags,
          status: isScheduled ? "scheduled" : "draft",
          scheduledFor,
        });
      }
      toast({
        title: "Success!",
        description: isScheduled ? "Posts scheduled successfully" : "Posts saved as drafts",
      });
      navigate("/dashboard/schedule");
    } catch (error) {
      toast({ title: "Error", description: "Failed to create posts", variant: "destructive" });
    }
  };

  const characterCount = content.length;
  const maxCharacters = 280;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Create Post</h1>
        <p className="text-muted-foreground mt-1">
          Compose and schedule social media content
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Composer */}
        <div className="lg:col-span-2 space-y-6">
          {/* Platform Selection */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <CardTitle className="text-base">Select Platforms</CardTitle>
                  <CardDescription>
                    {connectedCount === 0 ? (
                      <span className="text-amber-600 dark:text-amber-400">No platforms connected</span>
                    ) : (
                      <span>{connectedCount} of {platforms.length} connected</span>
                    )}
                  </CardDescription>
                </div>
                <Link href="/dashboard/settings">
                  <Button variant="ghost" size="sm" className="gap-2">
                    <Settings className="h-4 w-4" />
                    Connect
                  </Button>
                </Link>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-3">
                {platforms.map((platform) => {
                  const isSelected = selectedPlatforms.includes(platform.id);
                  const connected = isConnected(platform.id);
                  return (
                    <Tooltip key={platform.id}>
                      <TooltipTrigger asChild>
                        <Button
                          variant={isSelected ? "default" : "outline"}
                          className="gap-2 relative"
                          onClick={() => togglePlatform(platform.id)}
                          data-testid={`button-platform-${platform.id}`}
                        >
                          <platform.icon className={`h-4 w-4 ${isSelected ? "" : platform.color}`} />
                          {platform.name}
                          {connected ? (
                            <CheckCircle2 className="h-3 w-3 text-emerald-500 absolute -top-1 -right-1" />
                          ) : (
                            <AlertCircle className="h-3 w-3 text-amber-500 absolute -top-1 -right-1" />
                          )}
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        {connected ? "Connected" : "Not connected - posts will be saved as drafts"}
                      </TooltipContent>
                    </Tooltip>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Content */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Post Content</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Textarea
                  placeholder="What's happening with Living Nectar today? Share your story..."
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="min-h-[150px] resize-none"
                  data-testid="textarea-post-content"
                />
                <div className="flex items-center justify-between mt-2">
                  <div className="flex items-center gap-2">
                    <Button variant="ghost" size="icon" disabled>
                      <Image className="h-4 w-4" />
                    </Button>
                  </div>
                  <span className={`text-sm ${characterCount > maxCharacters ? "text-destructive" : "text-muted-foreground"}`}>
                    {characterCount}/{maxCharacters}
                  </span>
                </div>
              </div>

              {/* Hashtags */}
              <div className="space-y-3">
                <Label className="flex items-center gap-2">
                  <Hash className="h-4 w-4" />
                  Hashtags
                </Label>
                <div className="flex flex-wrap gap-2">
                  {hashtags.map((tag) => (
                    <Badge key={tag} variant="secondary" className="gap-1">
                      {tag}
                      <button onClick={() => removeHashtag(tag)} className="ml-1">
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
                <div className="flex gap-2">
                  <Input
                    placeholder="Add hashtag..."
                    value={newHashtag}
                    onChange={(e) => setNewHashtag(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && newHashtag.trim()) {
                        e.preventDefault();
                        addHashtag(newHashtag);
                      }
                    }}
                    data-testid="input-hashtag"
                  />
                  <Button
                    variant="outline"
                    onClick={() => newHashtag.trim() && addHashtag(newHashtag)}
                    data-testid="button-add-hashtag"
                  >
                    Add
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Schedule */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">Schedule Post</CardTitle>
                <Switch
                  checked={isScheduled}
                  onCheckedChange={setIsScheduled}
                  data-testid="switch-schedule"
                />
              </div>
            </CardHeader>
            {isScheduled && (
              <CardContent className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Date</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button variant="outline" className="w-full justify-start gap-2" data-testid="button-schedule-date">
                          <CalendarIcon className="h-4 w-4" />
                          {scheduledDate ? format(scheduledDate, "PPP") : "Pick a date"}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={scheduledDate}
                          onSelect={setScheduledDate}
                          disabled={(date) => date < new Date()}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                  </div>
                  <div className="space-y-2">
                    <Label>Time</Label>
                    <Select value={scheduledTime} onValueChange={setScheduledTime}>
                      <SelectTrigger data-testid="select-schedule-time">
                        <Clock className="h-4 w-4 mr-2" />
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {Array.from({ length: 24 }, (_, i) => {
                          const hour = i.toString().padStart(2, "0");
                          return (
                            <SelectItem key={`${hour}:00`} value={`${hour}:00`}>
                              {hour}:00
                            </SelectItem>
                          );
                        })}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            )}
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Suggested Hashtags */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Suggested Hashtags</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {suggestedHashtags.map((tag) => (
                  <Badge
                    key={tag}
                    variant="outline"
                    className="cursor-pointer hover-elevate"
                    onClick={() => addHashtag(tag)}
                    data-testid={`badge-suggested-${tag.replace("#", "")}`}
                  >
                    {tag}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Preview */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Preview</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="p-4 bg-muted/50 rounded-md min-h-[120px]">
                {content ? (
                  <p className="text-sm whitespace-pre-wrap">
                    {content}
                    {hashtags.length > 0 && (
                      <span className="block mt-2 text-primary">
                        {hashtags.join(" ")}
                      </span>
                    )}
                  </p>
                ) : (
                  <p className="text-sm text-muted-foreground italic">
                    Your post preview will appear here...
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Submit */}
          <Button
            className="w-full gap-2"
            size="lg"
            onClick={handleSubmit}
            disabled={createPostMutation.isPending || !content.trim() || selectedPlatforms.length === 0}
            data-testid="button-submit-post"
          >
            {createPostMutation.isPending ? (
              "Creating..."
            ) : isScheduled ? (
              <>
                <Clock className="h-4 w-4" />
                Schedule Post
              </>
            ) : (
              <>
                <Send className="h-4 w-4" />
                Save Draft
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}

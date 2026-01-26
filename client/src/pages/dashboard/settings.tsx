import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { 
  Link2, 
  Link2Off, 
  ExternalLink,
  CheckCircle2,
  XCircle,
  AlertCircle,
} from "lucide-react";
import { SiInstagram, SiFacebook, SiX, SiLinkedin } from "react-icons/si";
import { useLocation } from "wouter";
import { useEffect } from "react";

type SocialConnection = {
  id: string;
  platform: string;
  isConnected: boolean;
  platformUsername?: string;
  profileImageUrl?: string;
  connectedAt?: string;
};

const platforms = [
  {
    id: "twitter",
    name: "Twitter / X",
    icon: SiX,
    color: "bg-black text-white",
    description: "Post tweets and engage with your audience",
    authEndpoint: "/api/auth/twitter",
  },
  {
    id: "facebook",
    name: "Facebook",
    icon: SiFacebook,
    color: "bg-[#1877F2] text-white",
    description: "Manage your Facebook pages and posts",
    authEndpoint: "/api/auth/facebook",
  },
  {
    id: "instagram",
    name: "Instagram",
    icon: SiInstagram,
    color: "bg-gradient-to-br from-[#833AB4] via-[#FD1D1D] to-[#F77737] text-white",
    description: "Share visual content with your followers",
    authEndpoint: "/api/auth/facebook",
  },
  {
    id: "linkedin",
    name: "LinkedIn",
    icon: SiLinkedin,
    color: "bg-[#0A66C2] text-white",
    description: "Professional networking and business content",
    authEndpoint: "/api/auth/linkedin",
  },
];

export default function SettingsPage() {
  const { toast } = useToast();
  const [location] = useLocation();

  const { data: connections, isLoading } = useQuery<SocialConnection[]>({
    queryKey: ["/api/social-connections"],
  });

  const disconnectMutation = useMutation({
    mutationFn: async (platform: string) => {
      await apiRequest("POST", `/api/social-connections/${platform}/disconnect`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/social-connections"] });
      toast({
        title: "Disconnected",
        description: "Platform has been disconnected successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to disconnect platform. Please try again.",
        variant: "destructive",
      });
    },
  });

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const connected = urlParams.get("connected");
    const error = urlParams.get("error");

    if (connected) {
      toast({
        title: "Connected!",
        description: `Successfully connected to ${connected}.`,
      });
      window.history.replaceState({}, "", "/dashboard/settings");
    }

    if (error) {
      toast({
        title: "Connection Failed",
        description: `Failed to connect: ${error.replace(/_/g, " ")}`,
        variant: "destructive",
      });
      window.history.replaceState({}, "", "/dashboard/settings");
    }
  }, [toast]);

  const getConnectionStatus = (platformId: string): SocialConnection | undefined => {
    return connections?.find((c) => c.platform === platformId && c.isConnected);
  };

  const handleConnect = async (authEndpoint: string) => {
    try {
      const response = await fetch(authEndpoint, { credentials: "include" });
      const data = await response.json();

      if (response.status === 503) {
        toast({
          title: "Not Configured",
          description: data.message || "This platform integration is not configured yet.",
          variant: "destructive",
        });
        return;
      }

      if (data.authUrl) {
        window.location.href = data.authUrl;
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to initiate connection. Please try again.",
        variant: "destructive",
      });
    }
  };

  const connectedCount = connections?.filter((c) => c.isConnected).length || 0;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground mt-1">
          Manage your social media connections
        </p>
      </div>

      {/* Connection Summary */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-transparent" />
          <CardContent className="p-6 relative">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Connected</p>
                <p className="text-3xl font-bold mt-1" data-testid="stat-connected-count">
                  {connectedCount}
                </p>
              </div>
              <div className="h-12 w-12 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                <CheckCircle2 className="h-6 w-6 text-emerald-500" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 to-transparent" />
          <CardContent className="p-6 relative">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Available</p>
                <p className="text-3xl font-bold mt-1">
                  {platforms.length - connectedCount}
                </p>
              </div>
              <div className="h-12 w-12 rounded-xl bg-amber-500/10 flex items-center justify-center">
                <AlertCircle className="h-6 w-6 text-amber-500" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent" />
          <CardContent className="p-6 relative">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Platforms</p>
                <p className="text-3xl font-bold mt-1">{platforms.length}</p>
              </div>
              <div className="h-12 w-12 rounded-xl bg-blue-500/10 flex items-center justify-center">
                <Link2 className="h-6 w-6 text-blue-500" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Platform Connections */}
      <Card>
        <CardHeader>
          <CardTitle>Social Media Platforms</CardTitle>
          <CardDescription>
            Connect your social media accounts to publish content directly
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {isLoading ? (
            <>
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-4">
                    <Skeleton className="h-12 w-12 rounded-xl" />
                    <div className="space-y-2">
                      <Skeleton className="h-4 w-24" />
                      <Skeleton className="h-3 w-40" />
                    </div>
                  </div>
                  <Skeleton className="h-9 w-24" />
                </div>
              ))}
            </>
          ) : (
            platforms.map((platform) => {
              const connection = getConnectionStatus(platform.id);
              const isConnected = !!connection;

              return (
                <div
                  key={platform.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover-elevate"
                  data-testid={`platform-card-${platform.id}`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`h-12 w-12 rounded-xl ${platform.color} flex items-center justify-center`}>
                      <platform.icon className="h-6 w-6" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold">{platform.name}</h3>
                        {isConnected && (
                          <Badge variant="secondary" className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                            Connected
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {isConnected && connection.platformUsername
                          ? `@${connection.platformUsername}`
                          : platform.description}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {isConnected ? (
                      <>
                        {connection.profileImageUrl && (
                          <Avatar className="h-8 w-8">
                            <AvatarImage src={connection.profileImageUrl} />
                            <AvatarFallback>
                              {connection.platformUsername?.charAt(0).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                        )}
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => disconnectMutation.mutate(platform.id)}
                          disabled={disconnectMutation.isPending}
                          data-testid={`button-disconnect-${platform.id}`}
                        >
                          <Link2Off className="h-4 w-4 mr-2" />
                          Disconnect
                        </Button>
                      </>
                    ) : (
                      <Button
                        size="sm"
                        onClick={() => handleConnect(platform.authEndpoint)}
                        data-testid={`button-connect-${platform.id}`}
                      >
                        <Link2 className="h-4 w-4 mr-2" />
                        Connect
                      </Button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </CardContent>
      </Card>

      {/* Instructions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-amber-500" />
            Setup Required
          </CardTitle>
          <CardDescription>
            To connect social media platforms, you'll need to set up developer apps and add API credentials
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="p-4 border rounded-lg space-y-2">
              <div className="flex items-center gap-2">
                <SiX className="h-4 w-4" />
                <span className="font-medium">Twitter / X</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Create an app at developer.twitter.com with OAuth 2.0 enabled
              </p>
              <p className="text-xs text-muted-foreground">
                Required secrets: TWITTER_CLIENT_ID, TWITTER_CLIENT_SECRET
              </p>
            </div>
            <div className="p-4 border rounded-lg space-y-2">
              <div className="flex items-center gap-2">
                <SiFacebook className="h-4 w-4 text-[#1877F2]" />
                <span className="font-medium">Facebook & Instagram</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Create an app at developers.facebook.com with Instagram Graph API
              </p>
              <p className="text-xs text-muted-foreground">
                Required secrets: FACEBOOK_APP_ID, FACEBOOK_APP_SECRET
              </p>
            </div>
            <div className="p-4 border rounded-lg space-y-2">
              <div className="flex items-center gap-2">
                <SiLinkedin className="h-4 w-4 text-[#0A66C2]" />
                <span className="font-medium">LinkedIn</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Create an app at linkedin.com/developers with Sign In permissions
              </p>
              <p className="text-xs text-muted-foreground">
                Required secrets: LINKEDIN_CLIENT_ID, LINKEDIN_CLIENT_SECRET
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

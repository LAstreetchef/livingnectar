import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Zap,
  Plus,
  Clock,
  Hash,
  TrendingUp,
  Send,
  Heart,
  Share2,
  Trash2,
  Settings,
} from "lucide-react";
import { SiInstagram, SiFacebook, SiX, SiLinkedin } from "react-icons/si";
import type { AutomationRule } from "@shared/schema";

const triggerTypes = [
  { id: "time", name: "Time-Based", icon: Clock, description: "Schedule automated posts at specific times" },
  { id: "keyword", name: "Keyword Match", icon: Hash, description: "Trigger when specific keywords are detected" },
  { id: "engagement", name: "Engagement Threshold", icon: TrendingUp, description: "Respond when engagement reaches a threshold" },
];

const actionTypes = [
  { id: "post", name: "Auto Post", icon: Send },
  { id: "like", name: "Auto Like", icon: Heart },
  { id: "share", name: "Auto Share", icon: Share2 },
];

const platforms = [
  { id: "instagram", name: "Instagram", icon: SiInstagram },
  { id: "facebook", name: "Facebook", icon: SiFacebook },
  { id: "twitter", name: "X", icon: SiX },
  { id: "linkedin", name: "LinkedIn", icon: SiLinkedin },
];

export default function AutomationPage() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newRule, setNewRule] = useState({
    name: "",
    triggerType: "time",
    actionType: "post",
    platforms: [] as string[],
    triggerConfig: {} as Record<string, unknown>,
    actionConfig: {} as Record<string, unknown>,
  });
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: rules, isLoading } = useQuery<AutomationRule[]>({
    queryKey: ["/api/automation-rules"],
  });

  const createMutation = useMutation({
    mutationFn: async (data: typeof newRule) => {
      return apiRequest("POST", "/api/automation-rules", {
        ...data,
        isActive: true,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/automation-rules"] });
      toast({ title: "Automation rule created successfully" });
      setIsDialogOpen(false);
      setNewRule({
        name: "",
        triggerType: "time",
        actionType: "post",
        platforms: [],
        triggerConfig: {},
        actionConfig: {},
      });
    },
    onError: () => {
      toast({ title: "Failed to create rule", variant: "destructive" });
    },
  });

  const toggleMutation = useMutation({
    mutationFn: async ({ id, isActive }: { id: string; isActive: boolean }) => {
      return apiRequest("PATCH", `/api/automation-rules/${id}`, { isActive });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/automation-rules"] });
    },
    onError: () => {
      toast({ title: "Failed to update rule", variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/automation-rules/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/automation-rules"] });
      toast({ title: "Rule deleted successfully" });
    },
    onError: () => {
      toast({ title: "Failed to delete rule", variant: "destructive" });
    },
  });

  const togglePlatform = (platformId: string) => {
    setNewRule((prev) => ({
      ...prev,
      platforms: prev.platforms.includes(platformId)
        ? prev.platforms.filter((p) => p !== platformId)
        : [...prev.platforms, platformId],
    }));
  };

  const handleCreate = () => {
    if (!newRule.name.trim()) {
      toast({ title: "Please enter a rule name", variant: "destructive" });
      return;
    }
    if (newRule.platforms.length === 0) {
      toast({ title: "Please select at least one platform", variant: "destructive" });
      return;
    }
    createMutation.mutate(newRule);
  };

  const activeRules = rules?.filter((r) => r.isActive) || [];
  const inactiveRules = rules?.filter((r) => !r.isActive) || [];

  const getTriggerIcon = (type: string) => {
    const trigger = triggerTypes.find((t) => t.id === type);
    return trigger?.icon || Zap;
  };

  const getActionIcon = (type: string) => {
    const action = actionTypes.find((a) => a.id === type);
    return action?.icon || Send;
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Automation</h1>
          <p className="text-muted-foreground mt-1">
            Set up automated rules for your social media
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-create-rule">
              <Plus className="h-4 w-4 mr-2" />
              Create Rule
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>Create Automation Rule</DialogTitle>
              <DialogDescription>
                Set up a new automated action for your social media accounts
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="name">Rule Name</Label>
                <Input
                  id="name"
                  placeholder="e.g., Daily Morning Post"
                  value={newRule.name}
                  onChange={(e) => setNewRule({ ...newRule, name: e.target.value })}
                  data-testid="input-rule-name"
                />
              </div>

              <div className="space-y-2">
                <Label>Trigger Type</Label>
                <Select
                  value={newRule.triggerType}
                  onValueChange={(value) => setNewRule({ ...newRule, triggerType: value })}
                >
                  <SelectTrigger data-testid="select-trigger-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {triggerTypes.map((trigger) => (
                      <SelectItem key={trigger.id} value={trigger.id}>
                        <div className="flex items-center gap-2">
                          <trigger.icon className="h-4 w-4" />
                          {trigger.name}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">
                  {triggerTypes.find((t) => t.id === newRule.triggerType)?.description}
                </p>
              </div>

              {newRule.triggerType === "time" && (
                <div className="space-y-2">
                  <Label>Post Time</Label>
                  <Select
                    value={(newRule.triggerConfig.time as string) || "09:00"}
                    onValueChange={(value) =>
                      setNewRule({
                        ...newRule,
                        triggerConfig: { ...newRule.triggerConfig, time: value },
                      })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {["06:00", "09:00", "12:00", "15:00", "18:00", "21:00"].map((time) => (
                        <SelectItem key={time} value={time}>
                          {time}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {newRule.triggerType === "keyword" && (
                <div className="space-y-2">
                  <Label>Keywords to Monitor</Label>
                  <Input
                    placeholder="Enter keywords separated by commas"
                    value={(newRule.triggerConfig.keywords as string) || ""}
                    onChange={(e) =>
                      setNewRule({
                        ...newRule,
                        triggerConfig: { ...newRule.triggerConfig, keywords: e.target.value },
                      })
                    }
                    data-testid="input-trigger-keywords"
                  />
                </div>
              )}

              <div className="space-y-2">
                <Label>Action Type</Label>
                <Select
                  value={newRule.actionType}
                  onValueChange={(value) => setNewRule({ ...newRule, actionType: value })}
                >
                  <SelectTrigger data-testid="select-action-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {actionTypes.map((action) => (
                      <SelectItem key={action.id} value={action.id}>
                        <div className="flex items-center gap-2">
                          <action.icon className="h-4 w-4" />
                          {action.name}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {newRule.actionType === "post" && (
                <div className="space-y-2">
                  <Label>Post Template</Label>
                  <Textarea
                    placeholder="Enter your post template..."
                    value={(newRule.actionConfig.template as string) || ""}
                    onChange={(e) =>
                      setNewRule({
                        ...newRule,
                        actionConfig: { ...newRule.actionConfig, template: e.target.value },
                      })
                    }
                    data-testid="textarea-post-template"
                  />
                </div>
              )}

              <div className="space-y-2">
                <Label>Platforms</Label>
                <div className="flex flex-wrap gap-2">
                  {platforms.map((platform) => {
                    const isSelected = newRule.platforms.includes(platform.id);
                    return (
                      <Button
                        key={platform.id}
                        type="button"
                        variant={isSelected ? "default" : "outline"}
                        size="sm"
                        onClick={() => togglePlatform(platform.id)}
                        data-testid={`button-platform-${platform.id}`}
                      >
                        <platform.icon className="h-4 w-4 mr-1" />
                        {platform.name}
                      </Button>
                    );
                  })}
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreate} disabled={createMutation.isPending} data-testid="button-save-rule">
                {createMutation.isPending ? "Creating..." : "Create Rule"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Trigger Types Overview */}
      <div className="grid gap-4 sm:grid-cols-3">
        {triggerTypes.map((trigger, i) => {
          const gradients = [
            "from-purple-500/10 to-pink-500/10",
            "from-amber-500/10 to-orange-500/10",
            "from-emerald-500/10 to-teal-500/10",
          ];
          const colors = ["text-purple-500", "text-amber-500", "text-emerald-500"];
          return (
            <Card key={trigger.id} className="relative overflow-hidden">
              <div className={`absolute inset-0 bg-gradient-to-br ${gradients[i]}`} />
              <CardContent className="p-6 relative">
                <div className="flex items-start gap-4">
                  <div className={`h-12 w-12 rounded-xl bg-background/80 flex items-center justify-center`}>
                    <trigger.icon className={`h-6 w-6 ${colors[i]}`} />
                  </div>
                  <div>
                    <h3 className="font-semibold">{trigger.name}</h3>
                    <p className="text-sm text-muted-foreground mt-1">{trigger.description}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Active Rules */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <Zap className="h-5 w-5 text-primary" />
            Active Rules ({activeRules.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[...Array(2)].map((_, i) => (
                <Skeleton key={i} className="h-20 w-full" />
              ))}
            </div>
          ) : activeRules.length > 0 ? (
            <div className="space-y-3">
              {activeRules.map((rule) => {
                const TriggerIcon = getTriggerIcon(rule.triggerType);
                const ActionIcon = getActionIcon(rule.actionType);
                return (
                  <div
                    key={rule.id}
                    className="flex items-center justify-between p-4 rounded-md bg-muted/50"
                    data-testid={`rule-card-${rule.id}`}
                  >
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-10 rounded-full bg-background flex items-center justify-center">
                        <TriggerIcon className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <h4 className="font-medium text-foreground">{rule.name}</h4>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="outline" className="text-xs gap-1">
                            <TriggerIcon className="h-3 w-3" />
                            {triggerTypes.find((t) => t.id === rule.triggerType)?.name}
                          </Badge>
                          <Badge variant="outline" className="text-xs gap-1">
                            <ActionIcon className="h-3 w-3" />
                            {actionTypes.find((a) => a.id === rule.actionType)?.name}
                          </Badge>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Switch
                        checked={rule.isActive || false}
                        onCheckedChange={(checked) =>
                          toggleMutation.mutate({ id: rule.id, isActive: checked })
                        }
                        data-testid={`switch-rule-${rule.id}`}
                      />
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => deleteMutation.mutate(rule.id)}
                        data-testid={`button-delete-rule-${rule.id}`}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-8">
              <Zap className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">No active automation rules</p>
              <p className="text-sm text-muted-foreground mt-1">
                Create your first rule to automate your social media management
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Inactive Rules */}
      {inactiveRules.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <Settings className="h-5 w-5 text-muted-foreground" />
              Inactive Rules ({inactiveRules.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {inactiveRules.map((rule) => {
                const TriggerIcon = getTriggerIcon(rule.triggerType);
                return (
                  <div
                    key={rule.id}
                    className="flex items-center justify-between p-4 rounded-md bg-muted/30 opacity-60"
                    data-testid={`rule-card-inactive-${rule.id}`}
                  >
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-10 rounded-full bg-background flex items-center justify-center">
                        <TriggerIcon className="h-5 w-5 text-muted-foreground" />
                      </div>
                      <div>
                        <h4 className="font-medium text-foreground">{rule.name}</h4>
                        <p className="text-xs text-muted-foreground">Paused</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Switch
                        checked={false}
                        onCheckedChange={(checked) =>
                          toggleMutation.mutate({ id: rule.id, isActive: checked })
                        }
                      />
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => deleteMutation.mutate(rule.id)}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

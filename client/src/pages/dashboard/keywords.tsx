import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
  Hash,
  Plus,
  Trash2,
  TrendingUp,
  Target,
  Tag,
  Building,
  Star,
} from "lucide-react";
import type { Keyword } from "@shared/schema";

const categories = [
  { id: "hashtag", name: "Hashtag", icon: Hash, color: "text-blue-500" },
  { id: "topic", name: "Topic", icon: TrendingUp, color: "text-green-500" },
  { id: "competitor", name: "Competitor", icon: Target, color: "text-red-500" },
  { id: "brand", name: "Brand Mention", icon: Building, color: "text-purple-500" },
];

const priorityLevels = [
  { value: 1, label: "Low", color: "bg-muted" },
  { value: 2, label: "Medium", color: "bg-yellow-500/20" },
  { value: 3, label: "High", color: "bg-primary/20" },
];

export default function KeywordsPage() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newKeyword, setNewKeyword] = useState({
    keyword: "",
    category: "hashtag",
    priority: 2,
  });
  const [bulkInput, setBulkInput] = useState("");
  const [isBulkMode, setIsBulkMode] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: keywords, isLoading } = useQuery<Keyword[]>({
    queryKey: ["/api/keywords"],
  });

  const createMutation = useMutation({
    mutationFn: async (data: { keyword: string; category: string; priority: number }) => {
      return apiRequest("POST", "/api/keywords", {
        ...data,
        isActive: true,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/keywords"] });
    },
    onError: () => {
      toast({ title: "Failed to add keyword", variant: "destructive" });
    },
  });

  const toggleMutation = useMutation({
    mutationFn: async ({ id, isActive }: { id: string; isActive: boolean }) => {
      return apiRequest("PATCH", `/api/keywords/${id}`, { isActive });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/keywords"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/keywords/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/keywords"] });
      toast({ title: "Keyword deleted" });
    },
  });

  const handleAddSingle = async () => {
    if (!newKeyword.keyword.trim()) {
      toast({ title: "Please enter a keyword", variant: "destructive" });
      return;
    }
    await createMutation.mutateAsync(newKeyword);
    toast({ title: "Keyword added successfully" });
    setNewKeyword({ keyword: "", category: "hashtag", priority: 2 });
    setIsDialogOpen(false);
  };

  const handleAddBulk = async () => {
    const keywordList = bulkInput
      .split(/[,\n]/)
      .map((k) => k.trim())
      .filter((k) => k);
    
    if (keywordList.length === 0) {
      toast({ title: "Please enter keywords", variant: "destructive" });
      return;
    }

    for (const keyword of keywordList) {
      await createMutation.mutateAsync({
        keyword,
        category: newKeyword.category,
        priority: newKeyword.priority,
      });
    }
    toast({ title: `${keywordList.length} keywords added successfully` });
    setBulkInput("");
    setIsDialogOpen(false);
  };

  const getCategoryInfo = (categoryId: string | null) => {
    return categories.find((c) => c.id === categoryId) || categories[0];
  };

  const getPriorityInfo = (priority: number | null) => {
    return priorityLevels.find((p) => p.value === priority) || priorityLevels[1];
  };

  const groupedKeywords = keywords?.reduce((acc, keyword) => {
    const category = keyword.category || "hashtag";
    if (!acc[category]) acc[category] = [];
    acc[category].push(keyword);
    return acc;
  }, {} as Record<string, Keyword[]>) || {};

  const activeCount = keywords?.filter((k) => k.isActive).length || 0;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Keyword Targeting</h1>
          <p className="text-muted-foreground mt-1">
            Track keywords, hashtags, and topics
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-keyword">
              <Plus className="h-4 w-4 mr-2" />
              Add Keywords
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Add Keywords</DialogTitle>
              <DialogDescription>
                Track specific keywords to monitor trends and engagement
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="flex items-center gap-2">
                <Button
                  variant={!isBulkMode ? "secondary" : "outline"}
                  size="sm"
                  onClick={() => setIsBulkMode(false)}
                >
                  Single
                </Button>
                <Button
                  variant={isBulkMode ? "secondary" : "outline"}
                  size="sm"
                  onClick={() => setIsBulkMode(true)}
                >
                  Bulk Add
                </Button>
              </div>

              {isBulkMode ? (
                <div className="space-y-2">
                  <Label>Keywords (one per line or comma-separated)</Label>
                  <textarea
                    className="flex min-h-[120px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    placeholder="keyword1&#10;keyword2&#10;keyword3"
                    value={bulkInput}
                    onChange={(e) => setBulkInput(e.target.value)}
                    data-testid="textarea-bulk-keywords"
                  />
                </div>
              ) : (
                <div className="space-y-2">
                  <Label>Keyword</Label>
                  <Input
                    placeholder="e.g., #livingnectar"
                    value={newKeyword.keyword}
                    onChange={(e) => setNewKeyword({ ...newKeyword, keyword: e.target.value })}
                    data-testid="input-keyword"
                  />
                </div>
              )}

              <div className="space-y-2">
                <Label>Category</Label>
                <Select
                  value={newKeyword.category}
                  onValueChange={(value) => setNewKeyword({ ...newKeyword, category: value })}
                >
                  <SelectTrigger data-testid="select-category">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id}>
                        <div className="flex items-center gap-2">
                          <cat.icon className={`h-4 w-4 ${cat.color}`} />
                          {cat.name}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Priority</Label>
                <Select
                  value={newKeyword.priority.toString()}
                  onValueChange={(value) => setNewKeyword({ ...newKeyword, priority: parseInt(value) })}
                >
                  <SelectTrigger data-testid="select-priority">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {priorityLevels.map((level) => (
                      <SelectItem key={level.value} value={level.value.toString()}>
                        <div className="flex items-center gap-2">
                          <div className={`h-2 w-2 rounded-full ${level.color}`} />
                          {level.label}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancel
              </Button>
              <Button
                onClick={isBulkMode ? handleAddBulk : handleAddSingle}
                disabled={createMutation.isPending}
                data-testid="button-save-keywords"
              >
                {createMutation.isPending ? "Adding..." : "Add Keywords"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats Overview */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent" />
          <CardContent className="p-6 relative">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Keywords</p>
                <p className="text-3xl font-bold mt-1" data-testid="stat-total-keywords">
                  {keywords?.length || 0}
                </p>
              </div>
              <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <Hash className="h-6 w-6 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-transparent" />
          <CardContent className="p-6 relative">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Active Tracking</p>
                <p className="text-3xl font-bold mt-1" data-testid="stat-active-keywords">
                  {activeCount}
                </p>
              </div>
              <div className="h-12 w-12 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                <Target className="h-6 w-6 text-emerald-500" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 to-transparent" />
          <CardContent className="p-6 relative">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground">High Priority</p>
                <p className="text-3xl font-bold mt-1">
                  {keywords?.filter((k) => k.priority === 3).length || 0}
                </p>
              </div>
              <div className="h-12 w-12 rounded-xl bg-amber-500/10 flex items-center justify-center">
                <Star className="h-6 w-6 text-amber-500" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-transparent" />
          <CardContent className="p-6 relative">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Categories</p>
                <p className="text-3xl font-bold mt-1">
                  {Object.keys(groupedKeywords).length}
                </p>
              </div>
              <div className="h-12 w-12 rounded-xl bg-purple-500/10 flex items-center justify-center">
                <Tag className="h-6 w-6 text-purple-500" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Keywords by Category */}
      {isLoading ? (
        <div className="space-y-4">
          {[...Array(2)].map((_, i) => (
            <Skeleton key={i} className="h-48 w-full" />
          ))}
        </div>
      ) : keywords && keywords.length > 0 ? (
        <div className="space-y-6">
          {categories.map((category) => {
            const categoryKeywords = groupedKeywords[category.id] || [];
            if (categoryKeywords.length === 0) return null;

            return (
              <Card key={category.id}>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <category.icon className={`h-5 w-5 ${category.color}`} />
                    {category.name} ({categoryKeywords.length})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {categoryKeywords.map((keyword) => {
                      const priority = getPriorityInfo(keyword.priority);
                      return (
                        <div
                          key={keyword.id}
                          className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-md border ${
                            keyword.isActive ? "bg-background" : "bg-muted/50 opacity-60"
                          }`}
                          data-testid={`keyword-item-${keyword.id}`}
                        >
                          <span className={`h-2 w-2 rounded-full ${priority.color}`} />
                          <span className="text-sm font-medium">{keyword.keyword}</span>
                          <Switch
                            checked={keyword.isActive || false}
                            onCheckedChange={(checked) =>
                              toggleMutation.mutate({ id: keyword.id, isActive: checked })
                            }
                            className="h-4 w-7"
                            data-testid={`switch-keyword-${keyword.id}`}
                          />
                          <button
                            onClick={() => deleteMutation.mutate(keyword.id)}
                            className="text-muted-foreground hover:text-destructive transition-colors"
                            data-testid={`button-delete-keyword-${keyword.id}`}
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card>
          <CardContent className="py-12 text-center">
            <Hash className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium text-foreground mb-2">No keywords yet</h3>
            <p className="text-muted-foreground mb-4">
              Start tracking keywords to monitor trends and engagement
            </p>
            <Button onClick={() => setIsDialogOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Add Your First Keyword
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

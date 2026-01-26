import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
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
  Users,
  Plus,
  Trash2,
  MapPin,
  Heart,
  Calendar,
  Target,
  X,
} from "lucide-react";
import type { DemographicTarget } from "@shared/schema";

const suggestedInterests = [
  "Health & Wellness",
  "Organic Food",
  "Fitness",
  "Yoga",
  "Mindfulness",
  "Clean Eating",
  "Nutrition",
  "Natural Products",
  "Sustainability",
  "Holistic Health",
  "Vegan",
  "Keto",
  "Paleo",
  "Cooking",
  "Lifestyle",
];

const suggestedLocations = [
  "United States",
  "California",
  "New York",
  "Texas",
  "Florida",
  "Los Angeles",
  "San Francisco",
  "New York City",
  "Austin",
  "Miami",
  "Chicago",
  "Seattle",
  "Portland",
  "Denver",
  "Boston",
];

export default function TargetingPage() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newTarget, setNewTarget] = useState({
    name: "",
    ageMin: 25,
    ageMax: 55,
    locations: [] as string[],
    interests: [] as string[],
  });
  const [locationInput, setLocationInput] = useState("");
  const [interestInput, setInterestInput] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: targets, isLoading } = useQuery<DemographicTarget[]>({
    queryKey: ["/api/demographic-targets"],
  });

  const createMutation = useMutation({
    mutationFn: async (data: typeof newTarget) => {
      return apiRequest("POST", "/api/demographic-targets", {
        ...data,
        isActive: true,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/demographic-targets"] });
      toast({ title: "Target audience created successfully" });
      setIsDialogOpen(false);
      setNewTarget({
        name: "",
        ageMin: 25,
        ageMax: 55,
        locations: [],
        interests: [],
      });
    },
    onError: () => {
      toast({ title: "Failed to create target", variant: "destructive" });
    },
  });

  const toggleMutation = useMutation({
    mutationFn: async ({ id, isActive }: { id: string; isActive: boolean }) => {
      return apiRequest("PATCH", `/api/demographic-targets/${id}`, { isActive });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/demographic-targets"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/demographic-targets/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/demographic-targets"] });
      toast({ title: "Target deleted successfully" });
    },
  });

  const addLocation = (loc: string) => {
    if (loc.trim() && !newTarget.locations.includes(loc.trim())) {
      setNewTarget({ ...newTarget, locations: [...newTarget.locations, loc.trim()] });
    }
    setLocationInput("");
  };

  const removeLocation = (loc: string) => {
    setNewTarget({ ...newTarget, locations: newTarget.locations.filter((l) => l !== loc) });
  };

  const addInterest = (interest: string) => {
    if (interest.trim() && !newTarget.interests.includes(interest.trim())) {
      setNewTarget({ ...newTarget, interests: [...newTarget.interests, interest.trim()] });
    }
    setInterestInput("");
  };

  const removeInterest = (interest: string) => {
    setNewTarget({ ...newTarget, interests: newTarget.interests.filter((i) => i !== interest) });
  };

  const handleCreate = () => {
    if (!newTarget.name.trim()) {
      toast({ title: "Please enter a target name", variant: "destructive" });
      return;
    }
    createMutation.mutate(newTarget);
  };

  const activeTargets = targets?.filter((t) => t.isActive) || [];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Demographic Targeting</h1>
          <p className="text-muted-foreground mt-1">
            Define your target audiences
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-create-target">
              <Plus className="h-4 w-4 mr-2" />
              Create Audience
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create Target Audience</DialogTitle>
              <DialogDescription>
                Define demographic criteria for your ideal audience
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-6 py-4">
              <div className="space-y-2">
                <Label htmlFor="name">Audience Name</Label>
                <Input
                  id="name"
                  placeholder="e.g., Health-Conscious Millennials"
                  value={newTarget.name}
                  onChange={(e) => setNewTarget({ ...newTarget, name: e.target.value })}
                  data-testid="input-target-name"
                />
              </div>

              <div className="space-y-4">
                <Label className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  Age Range
                </Label>
                <div className="px-2">
                  <Slider
                    value={[newTarget.ageMin, newTarget.ageMax]}
                    onValueChange={([min, max]) => setNewTarget({ ...newTarget, ageMin: min, ageMax: max })}
                    min={18}
                    max={75}
                    step={1}
                    data-testid="slider-age-range"
                  />
                  <div className="flex justify-between mt-2 text-sm text-muted-foreground">
                    <span>{newTarget.ageMin} years</span>
                    <span>{newTarget.ageMax} years</span>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <Label className="flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  Locations
                </Label>
                <div className="flex gap-2">
                  <Input
                    placeholder="Add location..."
                    value={locationInput}
                    onChange={(e) => setLocationInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addLocation(locationInput);
                      }
                    }}
                    data-testid="input-location"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => addLocation(locationInput)}
                    data-testid="button-add-location"
                  >
                    Add
                  </Button>
                </div>
                {newTarget.locations.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {newTarget.locations.map((loc) => (
                      <Badge key={loc} variant="secondary" className="gap-1">
                        {loc}
                        <button onClick={() => removeLocation(loc)}>
                          <X className="h-3 w-3" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                )}
                <div className="flex flex-wrap gap-1">
                  {suggestedLocations.slice(0, 8).map((loc) => (
                    <Badge
                      key={loc}
                      variant="outline"
                      className="cursor-pointer text-xs"
                      onClick={() => addLocation(loc)}
                    >
                      + {loc}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <Label className="flex items-center gap-2">
                  <Heart className="h-4 w-4" />
                  Interests
                </Label>
                <div className="flex gap-2">
                  <Input
                    placeholder="Add interest..."
                    value={interestInput}
                    onChange={(e) => setInterestInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addInterest(interestInput);
                      }
                    }}
                    data-testid="input-interest"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => addInterest(interestInput)}
                    data-testid="button-add-interest"
                  >
                    Add
                  </Button>
                </div>
                {newTarget.interests.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {newTarget.interests.map((interest) => (
                      <Badge key={interest} variant="secondary" className="gap-1">
                        {interest}
                        <button onClick={() => removeInterest(interest)}>
                          <X className="h-3 w-3" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                )}
                <div className="flex flex-wrap gap-1">
                  {suggestedInterests.slice(0, 10).map((interest) => (
                    <Badge
                      key={interest}
                      variant="outline"
                      className="cursor-pointer text-xs"
                      onClick={() => addInterest(interest)}
                    >
                      + {interest}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancel
              </Button>
              <Button
                onClick={handleCreate}
                disabled={createMutation.isPending}
                data-testid="button-save-target"
              >
                {createMutation.isPending ? "Creating..." : "Create Audience"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent" />
          <CardContent className="p-6 relative">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Target Audiences</p>
                <p className="text-3xl font-bold mt-1" data-testid="stat-total-audiences">
                  {targets?.length || 0}
                </p>
              </div>
              <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <Users className="h-6 w-6 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-transparent" />
          <CardContent className="p-6 relative">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Active Targeting</p>
                <p className="text-3xl font-bold mt-1" data-testid="stat-active-audiences">
                  {activeTargets.length}
                </p>
              </div>
              <div className="h-12 w-12 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                <Target className="h-6 w-6 text-emerald-500" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent" />
          <CardContent className="p-6 relative">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Est. Reach</p>
                <p className="text-3xl font-bold mt-1">~125K</p>
              </div>
              <div className="h-12 w-12 rounded-xl bg-blue-500/10 flex items-center justify-center">
                <Users className="h-6 w-6 text-blue-500" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Target Audiences */}
      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2">
          {[...Array(2)].map((_, i) => (
            <Skeleton key={i} className="h-48 w-full" />
          ))}
        </div>
      ) : targets && targets.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2">
          {targets.map((target) => (
            <Card
              key={target.id}
              className={target.isActive ? "" : "opacity-60"}
              data-testid={`target-card-${target.id}`}
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <CardTitle className="text-base">{target.name}</CardTitle>
                    <CardDescription>
                      Ages {target.ageMin || 18} - {target.ageMax || 65}
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={target.isActive || false}
                      onCheckedChange={(checked) =>
                        toggleMutation.mutate({ id: target.id, isActive: checked })
                      }
                      data-testid={`switch-target-${target.id}`}
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => deleteMutation.mutate(target.id)}
                      data-testid={`button-delete-target-${target.id}`}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {target.locations && target.locations.length > 0 && (
                  <div>
                    <p className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      Locations
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {target.locations.map((loc) => (
                        <Badge key={loc} variant="outline" className="text-xs">
                          {loc}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
                {target.interests && target.interests.length > 0 && (
                  <div>
                    <p className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
                      <Heart className="h-3 w-3" />
                      Interests
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {target.interests.map((interest) => (
                        <Badge key={interest} variant="secondary" className="text-xs">
                          {interest}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="py-12 text-center">
            <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium text-foreground mb-2">No target audiences yet</h3>
            <p className="text-muted-foreground mb-4">
              Create your first audience to improve social media targeting
            </p>
            <Button onClick={() => setIsDialogOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Create Your First Audience
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

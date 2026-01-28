import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import { useCodeAuth } from "@/hooks/use-code-auth";
import { tasks as presetTasks, weekInfo, categoryColors, type Task } from "@/lib/progressTasks";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { Label } from "@/components/ui/label";
import { 
  ChevronDown, 
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  Search, 
  Filter, 
  RotateCcw, 
  CheckCircle2,
  Calendar,
  Target,
  Users,
  Zap,
  ArrowLeft,
  Leaf,
  Rocket,
  Mail,
  DollarSign,
  PartyPopper,
  Flag,
  Plus,
  Trash2,
  List,
  LayoutGrid,
  FileText,
  Check,
  type LucideIcon
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";

const STORAGE_KEY = 'living-nectar-progress';
const CUSTOM_TASKS_KEY = 'living-nectar-custom-tasks';
const SOCIAL_CREDENTIALS_KEY = 'living-nectar-social-credentials';
const AGREEMENT_KEY = 'living-nectar-campaign-agreement';

type FilterType = 'all' | 'week1' | 'week2' | 'week3' | 'critical' | 'you' | 'client' | 'completed' | 'pending';

interface NewTaskForm {
  title: string;
  week: 1 | 2 | 3;
  priority: 'critical' | 'high' | 'medium';
  owner: 'you' | 'client' | 'both';
  category: string;
}

interface SocialCredentials {
  instagram: string;
  facebook: string;
  tiktok: string;
  twitter: string;
  linkedin: string;
}

interface CampaignAgreement {
  agreed: boolean;
  signature: string;
  agreedAt: string | null;
}

const defaultAgreement: CampaignAgreement = {
  agreed: false,
  signature: '',
  agreedAt: null,
};

const defaultNewTask: NewTaskForm = {
  title: '',
  week: 1,
  priority: 'medium',
  owner: 'you',
  category: 'Custom',
};

const defaultCredentials: SocialCredentials = {
  instagram: '',
  facebook: '',
  tiktok: '',
  twitter: '',
  linkedin: '',
};

export default function ProgressPage() {
  const { isAuthenticated, isLoading } = useCodeAuth();
  const [, setLocation] = useLocation();
  const [completedTasks, setCompletedTasks] = useState<Set<string>>(new Set());
  const [expandedWeeks, setExpandedWeeks] = useState<Set<number>>(new Set([1, 2, 3]));
  const [filter, setFilter] = useState<FilterType>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showConfetti, setShowConfetti] = useState(false);
  const [customTasks, setCustomTasks] = useState<Task[]>([]);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newTask, setNewTask] = useState<NewTaskForm>(defaultNewTask);
  const [isCredentialsDialogOpen, setIsCredentialsDialogOpen] = useState(false);
  const [socialCredentials, setSocialCredentials] = useState<SocialCredentials>(defaultCredentials);
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
  const [isAgreementDialogOpen, setIsAgreementDialogOpen] = useState(false);
  const [campaignAgreement, setCampaignAgreement] = useState<CampaignAgreement>(defaultAgreement);
  const [pendingSignature, setPendingSignature] = useState('');
  const [calendarMonth, setCalendarMonth] = useState(new Date(2025, 1, 1)); // February 2025

  const allTasks = useMemo(() => [...presetTasks, ...customTasks], [customTasks]);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      setLocation('/access');
    }
  }, [isAuthenticated, isLoading, setLocation]);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setCompletedTasks(new Set(parsed));
      } catch (e) {
        console.error('Failed to parse saved progress');
      }
    }
    
    const savedCustom = localStorage.getItem(CUSTOM_TASKS_KEY);
    if (savedCustom) {
      try {
        setCustomTasks(JSON.parse(savedCustom));
      } catch (e) {
        console.error('Failed to parse custom tasks');
      }
    }
    
    const savedCredentials = localStorage.getItem(SOCIAL_CREDENTIALS_KEY);
    if (savedCredentials) {
      try {
        setSocialCredentials(JSON.parse(savedCredentials));
      } catch (e) {
        console.error('Failed to parse social credentials');
      }
    }
    
    const savedAgreement = localStorage.getItem(AGREEMENT_KEY);
    if (savedAgreement) {
      try {
        const parsed = JSON.parse(savedAgreement);
        setCampaignAgreement(parsed);
        setPendingSignature(parsed.signature || '');
      } catch (e) {
        console.error('Failed to parse campaign agreement');
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(completedTasks)));
    if (completedTasks.size === allTasks.length && allTasks.length > 0) {
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 5000);
    }
  }, [completedTasks, allTasks.length]);
  
  useEffect(() => {
    localStorage.setItem(CUSTOM_TASKS_KEY, JSON.stringify(customTasks));
  }, [customTasks]);

  const handleAddTask = () => {
    if (!newTask.title.trim()) return;
    
    const weekStartDates: Record<1 | 2 | 3, string> = {
      1: '2025-02-03',
      2: '2025-02-10',
      3: '2025-02-17',
    };
    
    const task: Task = {
      id: `custom-${Date.now()}`,
      title: newTask.title.trim(),
      week: newTask.week,
      priority: newTask.priority,
      owner: newTask.owner,
      category: newTask.category || 'Custom',
      date: weekStartDates[newTask.week],
    };
    
    setCustomTasks(prev => [...prev, task]);
    setNewTask(defaultNewTask);
    setIsAddDialogOpen(false);
  };

  const handleDeleteTask = (taskId: string) => {
    if (!taskId.startsWith('custom-')) return;
    setCustomTasks(prev => prev.filter(t => t.id !== taskId));
    setCompletedTasks(prev => {
      const next = new Set(prev);
      next.delete(taskId);
      return next;
    });
  };

  const handleSaveCredentials = () => {
    localStorage.setItem(SOCIAL_CREDENTIALS_KEY, JSON.stringify(socialCredentials));
    setIsCredentialsDialogOpen(false);
  };

  const handleSignAgreement = () => {
    if (!pendingSignature.trim()) return;
    
    const agreement: CampaignAgreement = {
      agreed: true,
      signature: pendingSignature.trim(),
      agreedAt: new Date().toISOString(),
    };
    setCampaignAgreement(agreement);
    localStorage.setItem(AGREEMENT_KEY, JSON.stringify(agreement));
    setIsAgreementDialogOpen(false);
  };

  const handleTaskClick = (taskId: string) => {
    if (taskId === '1-3') {
      setIsCredentialsDialogOpen(true);
    }
  };

  const toggleTask = (taskId: string) => {
    setCompletedTasks(prev => {
      const next = new Set(prev);
      if (next.has(taskId)) {
        next.delete(taskId);
      } else {
        next.add(taskId);
      }
      return next;
    });
  };

  const toggleWeek = (week: number) => {
    setExpandedWeeks(prev => {
      const next = new Set(prev);
      if (next.has(week)) {
        next.delete(week);
      } else {
        next.add(week);
      }
      return next;
    });
  };

  const markWeekComplete = (week: number) => {
    const weekTasksToComplete = allTasks.filter((t: Task) => t.week === week);
    setCompletedTasks(prev => {
      const next = new Set(prev);
      weekTasksToComplete.forEach((t: Task) => next.add(t.id));
      return next;
    });
  };

  const resetProgress = () => {
    if (confirm('Are you sure you want to reset all progress?')) {
      setCompletedTasks(new Set());
    }
  };

  const filteredTasks = useMemo(() => {
    return allTasks.filter((task: Task) => {
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        if (!task.title.toLowerCase().includes(query) && 
            !task.category.toLowerCase().includes(query)) {
          return false;
        }
      }

      switch (filter) {
        case 'week1': return task.week === 1;
        case 'week2': return task.week === 2;
        case 'week3': return task.week === 3;
        case 'critical': return task.priority === 'critical';
        case 'you': return task.owner === 'you';
        case 'client': return task.owner === 'client';
        case 'completed': return completedTasks.has(task.id);
        case 'pending': return !completedTasks.has(task.id);
        default: return true;
      }
    });
  }, [filter, searchQuery, completedTasks, allTasks]);

  const stats = useMemo(() => {
    const total = allTasks.length;
    const completed = completedTasks.size;
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
    
    const byWeek = [1, 2, 3].map(week => {
      const weekTasksList = allTasks.filter((t: Task) => t.week === week);
      const weekCompleted = weekTasksList.filter((t: Task) => completedTasks.has(t.id)).length;
      return { week, total: weekTasksList.length, completed: weekCompleted };
    });

    return { total, completed, percentage, byWeek };
  }, [completedTasks, allTasks]);

  // Calendar helpers
  const calendarDays = useMemo(() => {
    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDayOfWeek = firstDay.getDay(); // 0 = Sunday
    const daysInMonth = lastDay.getDate();
    
    const days: (Date | null)[] = [];
    
    // Add empty slots for days before the first of the month
    for (let i = 0; i < startDayOfWeek; i++) {
      days.push(null);
    }
    
    // Add all days in the month
    for (let d = 1; d <= daysInMonth; d++) {
      days.push(new Date(year, month, d));
    }
    
    // Pad to complete the last week
    while (days.length % 7 !== 0) {
      days.push(null);
    }
    
    return days;
  }, [calendarMonth]);

  const getTasksForDate = (date: Date | null) => {
    if (!date) return [];
    const dateStr = date.toISOString().split('T')[0];
    return filteredTasks.filter(t => t.date === dateStr);
  };

  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 
                      'July', 'August', 'September', 'October', 'November', 'December'];
  const dayNames = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

  const goToPrevMonth = () => {
    setCalendarMonth(prev => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
  };

  const goToNextMonth = () => {
    setCalendarMonth(prev => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
  };

  const isToday = (date: Date | null) => {
    if (!date) return false;
    const today = new Date();
    return date.getDate() === today.getDate() && 
           date.getMonth() === today.getMonth() && 
           date.getFullYear() === today.getFullYear();
  };

  const getPriorityBadge = (priority: Task['priority']) => {
    switch (priority) {
      case 'critical':
        return <Badge variant="destructive" className="text-xs" data-testid={`badge-priority-critical`}>Critical</Badge>;
      case 'high':
        return <Badge className="bg-orange-500 text-white text-xs" data-testid={`badge-priority-high`}>High</Badge>;
      case 'medium':
        return <Badge variant="secondary" className="text-xs" data-testid={`badge-priority-medium`}>Medium</Badge>;
    }
  };

  const getOwnerBadge = (owner: Task['owner']) => {
    switch (owner) {
      case 'you':
        return <Badge variant="outline" className="text-xs border-blue-500 text-blue-600" data-testid={`badge-owner-you`}>You</Badge>;
      case 'client':
        return <Badge variant="outline" className="text-xs border-purple-500 text-purple-600" data-testid={`badge-owner-client`}>Client</Badge>;
      case 'both':
        return <Badge variant="outline" className="text-xs border-green-500 text-green-600" data-testid={`badge-owner-both`}>Both</Badge>;
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-50 flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-50">
      {showConfetti && (
        <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
          {[...Array(50)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-3 h-3 rounded-full"
              style={{
                backgroundColor: ['#FFD700', '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4'][i % 5],
                left: `${Math.random() * 100}%`,
              }}
              initial={{ y: -20, opacity: 1, rotate: 0 }}
              animate={{ 
                y: window.innerHeight + 20, 
                opacity: 0,
                rotate: Math.random() * 360
              }}
              transition={{ 
                duration: 3 + Math.random() * 2,
                delay: Math.random() * 0.5,
                ease: "easeOut"
              }}
            />
          ))}
        </div>
      )}

      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-amber-200">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-3">
              <Button 
                variant="ghost" 
                size="icon"
                onClick={() => setLocation('/dashboard')}
                data-testid="button-back-dashboard"
              >
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-green-600 flex items-center justify-center">
                <Leaf className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900" data-testid="text-page-title">Project Progress</h1>
                <p className="text-sm text-muted-foreground">Living Nectar Launch Timeline</p>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                <DialogTrigger asChild>
                  <Button 
                    size="sm"
                    data-testid="button-add-task"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add Task
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add New Task</DialogTitle>
                    <DialogDescription>
                      Create a custom task to track in your project timeline.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label htmlFor="task-title">Task Title</Label>
                      <Input
                        id="task-title"
                        placeholder="Enter task description..."
                        value={newTask.title}
                        onChange={(e) => setNewTask(prev => ({ ...prev, title: e.target.value }))}
                        data-testid="input-task-title"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Week</Label>
                        <Select 
                          value={String(newTask.week)} 
                          onValueChange={(v) => setNewTask(prev => ({ ...prev, week: parseInt(v) as 1 | 2 | 3 }))}
                        >
                          <SelectTrigger data-testid="select-task-week">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="1" data-testid="option-week-1">Week 1</SelectItem>
                            <SelectItem value="2" data-testid="option-week-2">Week 2</SelectItem>
                            <SelectItem value="3" data-testid="option-week-3">Week 3</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Priority</Label>
                        <Select 
                          value={newTask.priority} 
                          onValueChange={(v) => setNewTask(prev => ({ ...prev, priority: v as 'critical' | 'high' | 'medium' }))}
                        >
                          <SelectTrigger data-testid="select-task-priority">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="critical" data-testid="option-priority-critical">Critical</SelectItem>
                            <SelectItem value="high" data-testid="option-priority-high">High</SelectItem>
                            <SelectItem value="medium" data-testid="option-priority-medium">Medium</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Owner</Label>
                        <Select 
                          value={newTask.owner} 
                          onValueChange={(v) => setNewTask(prev => ({ ...prev, owner: v as 'you' | 'client' | 'both' }))}
                        >
                          <SelectTrigger data-testid="select-task-owner">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="you" data-testid="option-owner-you">You</SelectItem>
                            <SelectItem value="client" data-testid="option-owner-client">Client</SelectItem>
                            <SelectItem value="both" data-testid="option-owner-both">Both</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="task-category">Category</Label>
                        <Input
                          id="task-category"
                          placeholder="e.g., Design, Content..."
                          value={newTask.category}
                          onChange={(e) => setNewTask(prev => ({ ...prev, category: e.target.value }))}
                          data-testid="input-task-category"
                        />
                      </div>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setIsAddDialogOpen(false)} data-testid="button-cancel-task">
                      Cancel
                    </Button>
                    <Button onClick={handleAddTask} disabled={!newTask.title.trim()} data-testid="button-save-task">
                      Add Task
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
              <Button 
                variant="outline" 
                size="sm"
                onClick={resetProgress}
                className="text-gray-700 dark:text-gray-200 border-gray-400 dark:border-gray-600"
                data-testid="button-reset-progress"
              >
                <RotateCcw className="w-4 h-4 mr-2" />
                Reset
              </Button>
            </div>
            
            <Dialog open={isCredentialsDialogOpen} onOpenChange={setIsCredentialsDialogOpen}>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Social Media Accounts</DialogTitle>
                  <DialogDescription>
                    Enter your social media account usernames or handles. These will be saved for the project.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="instagram-handle">Instagram</Label>
                    <div className="flex items-center gap-2">
                      <span className="text-muted-foreground">@</span>
                      <Input
                        id="instagram-handle"
                        placeholder="your_instagram_handle"
                        value={socialCredentials.instagram}
                        onChange={(e) => setSocialCredentials(prev => ({ ...prev, instagram: e.target.value }))}
                        data-testid="input-instagram"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="facebook-handle">Facebook Page</Label>
                    <Input
                      id="facebook-handle"
                      placeholder="Your Facebook Page Name"
                      value={socialCredentials.facebook}
                      onChange={(e) => setSocialCredentials(prev => ({ ...prev, facebook: e.target.value }))}
                      data-testid="input-facebook"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="tiktok-handle">TikTok</Label>
                    <div className="flex items-center gap-2">
                      <span className="text-muted-foreground">@</span>
                      <Input
                        id="tiktok-handle"
                        placeholder="your_tiktok_handle"
                        value={socialCredentials.tiktok}
                        onChange={(e) => setSocialCredentials(prev => ({ ...prev, tiktok: e.target.value }))}
                        data-testid="input-tiktok"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="twitter-handle">Twitter / X</Label>
                    <div className="flex items-center gap-2">
                      <span className="text-muted-foreground">@</span>
                      <Input
                        id="twitter-handle"
                        placeholder="your_twitter_handle"
                        value={socialCredentials.twitter}
                        onChange={(e) => setSocialCredentials(prev => ({ ...prev, twitter: e.target.value }))}
                        data-testid="input-twitter"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="linkedin-handle">LinkedIn</Label>
                    <Input
                      id="linkedin-handle"
                      placeholder="Your LinkedIn Company Page"
                      value={socialCredentials.linkedin}
                      onChange={(e) => setSocialCredentials(prev => ({ ...prev, linkedin: e.target.value }))}
                      data-testid="input-linkedin"
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsCredentialsDialogOpen(false)} data-testid="button-cancel-credentials">
                    Cancel
                  </Button>
                  <Button onClick={handleSaveCredentials} data-testid="button-save-credentials">
                    Save Accounts
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
            
            <HoverCard>
              <HoverCardTrigger asChild>
                <Button 
                  variant={campaignAgreement.agreed ? "default" : "outline"}
                  onClick={() => setIsAgreementDialogOpen(true)}
                  className={campaignAgreement.agreed ? "" : "text-gray-700 dark:text-gray-200 border-gray-400 dark:border-gray-600"}
                  data-testid="button-view-agreement"
                >
                  <FileText className="w-4 h-4 mr-2" />
                  {campaignAgreement.agreed ? 'Agreement Signed' : 'View Agreement'}
                  {campaignAgreement.agreed && <Check className="w-4 h-4 ml-2" />}
                </Button>
              </HoverCardTrigger>
              <HoverCardContent className="w-80" align="end" data-testid="popup-campaign-summary">
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Leaf className="w-5 h-5 text-green-600" />
                    <h4 className="font-semibold">6-Month Growth Campaign</h4>
                  </div>
                  
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div className="text-center p-2 rounded bg-blue-50 dark:bg-blue-950">
                      <p className="font-semibold text-blue-700 dark:text-blue-300">M 1-2</p>
                      <p className="text-blue-600 dark:text-blue-400">Build</p>
                    </div>
                    <div className="text-center p-2 rounded bg-amber-50 dark:bg-amber-950">
                      <p className="font-semibold text-amber-700 dark:text-amber-300">M 3-4</p>
                      <p className="text-amber-600 dark:text-amber-400">Scale</p>
                    </div>
                    <div className="text-center p-2 rounded bg-green-50 dark:bg-green-950">
                      <p className="font-semibold text-green-700 dark:text-green-300">M 5-6</p>
                      <p className="text-green-600 dark:text-green-400">Expand</p>
                    </div>
                  </div>
                  
                  <div className="border-t pt-2 space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Setup Fee:</span>
                      <span className="font-medium">$8,000</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Monthly:</span>
                      <span className="font-medium">$4,200/mo</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Ad Budget:</span>
                      <span className="font-medium">$48K-72K</span>
                    </div>
                  </div>
                  
                  {campaignAgreement.agreed && (
                    <div className="flex items-center gap-1 text-xs text-green-600 dark:text-green-400 pt-1 border-t">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>Signed by {campaignAgreement.signature}</span>
                    </div>
                  )}
                  
                  <p className="text-xs text-muted-foreground text-center">Click to view full details</p>
                </div>
              </HoverCardContent>
            </HoverCard>
            
            <Dialog open={isAgreementDialogOpen} onOpenChange={setIsAgreementDialogOpen}>
              <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="text-xl">Living Nectar | 6-Month Growth Campaign</DialogTitle>
                  <DialogDescription>
                    Build - Launch - Scale - Dominate
                  </DialogDescription>
                </DialogHeader>
                
                <div className="space-y-6 py-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Card className="p-4 bg-blue-50 dark:bg-blue-950 border-blue-200 dark:border-blue-800">
                      <div className="flex items-center gap-2 mb-2">
                        <Rocket className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                        <h4 className="font-semibold text-blue-900 dark:text-blue-100">Months 1-2</h4>
                      </div>
                      <p className="text-sm font-medium text-blue-800 dark:text-blue-200 mb-2">Foundation & Launch</p>
                      <ul className="text-xs text-blue-700 dark:text-blue-300 space-y-1">
                        <li className="flex items-center gap-1"><Check className="w-3 h-3" /> Shopify + subscriptions</li>
                        <li className="flex items-center gap-1"><Check className="w-3 h-3" /> Email automation</li>
                        <li className="flex items-center gap-1"><Check className="w-3 h-3" /> Google Ads launch</li>
                        <li className="flex items-center gap-1"><Check className="w-3 h-3" /> AI agents deployed</li>
                      </ul>
                    </Card>
                    
                    <Card className="p-4 bg-amber-50 dark:bg-amber-950 border-amber-200 dark:border-amber-800">
                      <div className="flex items-center gap-2 mb-2">
                        <Target className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                        <h4 className="font-semibold text-amber-900 dark:text-amber-100">Months 3-4</h4>
                      </div>
                      <p className="text-sm font-medium text-amber-800 dark:text-amber-200 mb-2">Scale & Optimize</p>
                      <ul className="text-xs text-amber-700 dark:text-amber-300 space-y-1">
                        <li className="flex items-center gap-1"><Check className="w-3 h-3" /> Meta ads expansion</li>
                        <li className="flex items-center gap-1"><Check className="w-3 h-3" /> Geo-market expansion</li>
                        <li className="flex items-center gap-1"><Check className="w-3 h-3" /> A/B testing at scale</li>
                        <li className="flex items-center gap-1"><Check className="w-3 h-3" /> Backlink acceleration</li>
                      </ul>
                    </Card>
                    
                    <Card className="p-4 bg-green-50 dark:bg-green-950 border-green-200 dark:border-green-800">
                      <div className="flex items-center gap-2 mb-2">
                        <Flag className="w-5 h-5 text-green-600 dark:text-green-400" />
                        <h4 className="font-semibold text-green-900 dark:text-green-100">Months 5-6</h4>
                      </div>
                      <p className="text-sm font-medium text-green-800 dark:text-green-200 mb-2">Expand & Refine</p>
                      <ul className="text-xs text-green-700 dark:text-green-300 space-y-1">
                        <li className="flex items-center gap-1"><Check className="w-3 h-3" /> YouTube campaigns</li>
                        <li className="flex items-center gap-1"><Check className="w-3 h-3" /> Advanced segmentation</li>
                        <li className="flex items-center gap-1"><Check className="w-3 h-3" /> Influencer partnerships</li>
                        <li className="flex items-center gap-1"><Check className="w-3 h-3" /> ROI maximization</li>
                      </ul>
                    </Card>
                  </div>
                  
                  <Card className="p-4">
                    <h4 className="font-semibold mb-4 text-center">Investment Breakdown</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <h5 className="font-medium text-sm text-muted-foreground">Service Fees</h5>
                        <div className="space-y-1 text-sm">
                          <p>Initial Setup & Build (30 days): <span className="font-semibold">$8,000</span></p>
                          <p>Monthly Management (6 months):</p>
                          <p className="pl-4">$4,200/mo x 6 = <span className="font-semibold">$25,200</span></p>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <h5 className="font-medium text-sm text-muted-foreground">Recommended Ad Budget</h5>
                        <div className="space-y-1 text-sm">
                          <p>Month 1-2: $3K-5K/mo</p>
                          <p>Month 3-4: $8K-12K/mo</p>
                          <p>Month 5-6: $10K-15K/mo</p>
                          <p>Total Ad Spend: <span className="font-semibold">$48K-72K</span></p>
                          <p className="text-xs text-muted-foreground">(Paid to platforms)</p>
                        </div>
                      </div>
                    </div>
                  </Card>
                  
                  <div className="text-center text-sm text-muted-foreground">
                    <p>100% Asset Ownership | No Lock-In | Flexible Scaling</p>
                  </div>
                  
                  {campaignAgreement.agreed ? (
                    <Card className="p-4 bg-green-50 dark:bg-green-950 border-green-200 dark:border-green-800">
                      <div className="flex items-center gap-2 text-green-700 dark:text-green-300">
                        <CheckCircle2 className="w-5 h-5" />
                        <span className="font-medium">Agreement Signed</span>
                      </div>
                      <p className="text-sm mt-2">
                        Signature: <span className="font-semibold italic">{campaignAgreement.signature}</span>
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Signed on: {campaignAgreement.agreedAt ? new Date(campaignAgreement.agreedAt).toLocaleDateString('en-US', { 
                          year: 'numeric', 
                          month: 'long', 
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        }) : 'N/A'}
                      </p>
                    </Card>
                  ) : (
                    <Card className="p-4 border-2 border-dashed">
                      <h4 className="font-semibold mb-4">Sign Agreement</h4>
                      <div className="space-y-4">
                        <div className="flex items-start gap-3">
                          <Checkbox 
                            id="agree-terms" 
                            checked={pendingSignature.length > 0}
                            disabled
                            data-testid="checkbox-agree-terms"
                          />
                          <Label htmlFor="agree-terms" className="text-sm leading-relaxed">
                            I agree to the terms of the 6-Month Growth Campaign as outlined above. I understand the investment breakdown and am ready to proceed with the campaign.
                          </Label>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="signature">Type your full name as signature</Label>
                          <Input
                            id="signature"
                            placeholder="Your full name..."
                            value={pendingSignature}
                            onChange={(e) => setPendingSignature(e.target.value)}
                            className="font-serif italic text-lg"
                            data-testid="input-signature"
                          />
                        </div>
                      </div>
                    </Card>
                  )}
                </div>
                
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsAgreementDialogOpen(false)} data-testid="button-close-agreement">
                    Close
                  </Button>
                  {!campaignAgreement.agreed && (
                    <Button 
                      onClick={handleSignAgreement} 
                      disabled={!pendingSignature.trim()}
                      data-testid="button-sign-agreement"
                    >
                      <Check className="w-4 h-4 mr-2" />
                      Sign Agreement
                    </Button>
                  )}
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6 space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Card className="overflow-hidden">
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex-1">
                  <div className="flex items-baseline gap-3 mb-2">
                    <span className="text-5xl font-bold text-primary" data-testid="text-completed-count">
                      {stats.completed}
                    </span>
                    <span className="text-2xl text-muted-foreground">of {stats.total} tasks</span>
                  </div>
                  <Progress 
                    value={stats.percentage} 
                    className="h-3 mb-2"
                    data-testid="progress-bar-main"
                  />
                  <p className="text-sm text-muted-foreground" data-testid="text-percentage">
                    {stats.percentage}% complete
                  </p>
                </div>
                
                <div className="grid grid-cols-3 gap-4">
                  {stats.byWeek.map(({ week, total, completed }) => (
                    <div 
                      key={week}
                      className={`text-center p-3 rounded-lg ${
                        week === 3 ? 'bg-green-50' : 'bg-blue-50'
                      }`}
                      data-testid={`stat-week-${week}`}
                    >
                      <div className="text-2xl font-bold" style={{ color: week === 3 ? '#2E7D32' : '#1F4788' }}>
                        {completed}/{total}
                      </div>
                      <div className="text-xs text-muted-foreground">Week {week}</div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="flex flex-col sm:flex-row gap-4"
        >
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search tasks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
              data-testid="input-search-tasks"
            />
          </div>
          
          <Select value={filter} onValueChange={(v) => setFilter(v as FilterType)}>
            <SelectTrigger className="w-full sm:w-48" data-testid="select-filter">
              <Filter className="w-4 h-4 mr-2" />
              <SelectValue placeholder="Filter" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all" data-testid="option-filter-all">All Tasks</SelectItem>
              <SelectItem value="week1" data-testid="option-filter-week1">Week 1</SelectItem>
              <SelectItem value="week2" data-testid="option-filter-week2">Week 2</SelectItem>
              <SelectItem value="week3" data-testid="option-filter-week3">Week 3</SelectItem>
              <SelectItem value="critical" data-testid="option-filter-critical">Critical Only</SelectItem>
              <SelectItem value="you" data-testid="option-filter-you">Your Tasks</SelectItem>
              <SelectItem value="client" data-testid="option-filter-client">Client Tasks</SelectItem>
              <SelectItem value="completed" data-testid="option-filter-completed">Completed</SelectItem>
              <SelectItem value="pending" data-testid="option-filter-pending">Pending</SelectItem>
            </SelectContent>
          </Select>
          
          <div className="flex gap-1">
            <Button
              variant={viewMode === 'list' ? 'default' : 'outline'}
              onClick={() => setViewMode('list')}
              className={viewMode === 'list' ? "" : "text-gray-700 dark:text-gray-200 border-gray-400 dark:border-gray-600"}
              data-testid="button-view-list"
            >
              <List className="w-4 h-4 mr-2" />
              List
            </Button>
            <Button
              variant={viewMode === 'calendar' ? 'default' : 'outline'}
              onClick={() => setViewMode('calendar')}
              className={viewMode === 'calendar' ? "" : "text-gray-700 dark:text-gray-200 border-gray-400 dark:border-gray-600"}
              data-testid="button-view-calendar"
            >
              <LayoutGrid className="w-4 h-4 mr-2" />
              Calendar
            </Button>
          </div>
        </motion.div>

        {viewMode === 'calendar' ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <Card className="overflow-hidden" data-testid="calendar-view">
              <CardHeader className="pb-2 bg-gray-900 dark:bg-gray-950">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <Button 
                      variant="ghost" 
                      size="icon"
                      onClick={goToPrevMonth}
                      className="text-white"
                      data-testid="button-prev-month"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </Button>
                    <h2 className="text-lg font-semibold text-white" data-testid="text-current-month">
                      {monthNames[calendarMonth.getMonth()]} {calendarMonth.getFullYear()}
                    </h2>
                    <Button 
                      variant="ghost" 
                      size="icon"
                      onClick={goToNextMonth}
                      className="text-white"
                      data-testid="button-next-month"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </Button>
                  </div>
                  <div className="flex gap-1 overflow-x-auto">
                    {['Jan', 'Feb', 'Mar', 'Apr', 'May'].map((m, i) => (
                      <Button
                        key={m}
                        variant={calendarMonth.getMonth() === i ? 'default' : 'ghost'}
                        size="sm"
                        onClick={() => setCalendarMonth(new Date(2025, i, 1))}
                        className={calendarMonth.getMonth() === i ? '' : 'text-gray-400'}
                        data-testid={`button-month-${m.toLowerCase()}`}
                      >
                        {m}
                      </Button>
                    ))}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-0 bg-gray-900 dark:bg-gray-950">
                <div className="grid grid-cols-7 border-b border-gray-700">
                  {dayNames.map((day, i) => (
                    <div key={i} className="p-2 text-center text-xs font-medium text-gray-400">
                      {day}
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-7" data-testid="calendar-grid">
                  {calendarDays.map((day, index) => {
                    const dayTasks = getTasksForDate(day);
                    const isTodayDate = isToday(day);
                    
                    return (
                      <div
                        key={index}
                        className={`min-h-[100px] border-b border-r border-gray-800 p-1 ${
                          day ? 'bg-gray-900 dark:bg-gray-950' : 'bg-gray-950 dark:bg-black'
                        }`}
                        data-testid={day ? `calendar-day-${day.getDate()}` : `calendar-empty-${index}`}
                      >
                        {day && (
                          <>
                            <div className={`text-xs mb-1 ${
                              isTodayDate 
                                ? 'w-6 h-6 rounded-full bg-blue-500 text-white flex items-center justify-center font-bold' 
                                : 'text-gray-400'
                            }`}>
                              {day.getDate()}
                            </div>
                            <div className="space-y-0.5 overflow-hidden">
                              {dayTasks.slice(0, 3).map((task) => {
                                const colors = categoryColors[task.category] || categoryColors['Custom'];
                                const taskCompleted = completedTasks.has(task.id);
                                return (
                                  <div
                                    key={task.id}
                                    onClick={() => toggleTask(task.id)}
                                    className={`text-[10px] px-1 py-0.5 rounded truncate cursor-pointer border-l-2 ${colors.border} ${
                                      taskCompleted 
                                        ? 'bg-green-900/50 text-green-400 line-through' 
                                        : task.owner === 'client'
                                          ? 'bg-purple-900/50 text-purple-300'
                                          : task.owner === 'both'
                                            ? 'bg-cyan-900/50 text-cyan-300'
                                            : 'bg-blue-900/50 text-blue-300'
                                    }`}
                                    title={task.title}
                                    data-testid={`calendar-event-${task.id}`}
                                  >
                                    {task.title.length > 12 ? task.title.slice(0, 10) + '...' : task.title}
                                  </div>
                                );
                              })}
                              {dayTasks.length > 3 && (
                                <div className="text-[10px] text-gray-500 px-1">
                                  +{dayTasks.length - 3} more
                                </div>
                              )}
                            </div>
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ) : (
          [1, 2, 3].map((week, weekIndex) => {
          const weekTasks = filteredTasks.filter(t => t.week === week);
          if (weekTasks.length === 0) return null;
          
          const info = weekInfo[week as 1 | 2 | 3];
          const isExpanded = expandedWeeks.has(week);
          const weekCompleted = weekTasks.filter(t => completedTasks.has(t.id)).length;
          const weekPercentage = Math.round((weekCompleted / weekTasks.length) * 100);

          return (
            <motion.div
              key={week}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 + weekIndex * 0.1 }}
            >
              <Card className="overflow-hidden">
                <CardHeader 
                  className="cursor-pointer hover-elevate"
                  onClick={() => toggleWeek(week)}
                  data-testid={`header-week-${week}`}
                >
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div 
                        className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-xl"
                        style={{ backgroundColor: week === 3 ? '#2E7D32' : '#1F4788' }}
                      >
                        {week}
                      </div>
                      <div>
                        <CardTitle className="text-lg" data-testid={`text-week-${week}-title`}>
                          Week {week}: {info.name}
                        </CardTitle>
                        <p className="text-sm text-muted-foreground">{info.description}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-4">
                      <div className="text-right hidden sm:block">
                        <div className="text-sm font-medium" data-testid={`text-week-${week}-progress`}>
                          {weekCompleted} of {weekTasks.length}
                        </div>
                        <div className="text-xs text-muted-foreground">{weekPercentage}%</div>
                      </div>
                      
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          markWeekComplete(week);
                        }}
                        disabled={weekCompleted === weekTasks.length}
                        data-testid={`button-complete-week-${week}`}
                      >
                        <CheckCircle2 className="w-4 h-4 mr-2" />
                        Complete All
                      </Button>
                      
                      {isExpanded ? (
                        <ChevronUp className="w-5 h-5 text-muted-foreground" />
                      ) : (
                        <ChevronDown className="w-5 h-5 text-muted-foreground" />
                      )}
                    </div>
                  </div>
                </CardHeader>

                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <CardContent className="pt-0">
                        <div className="space-y-2">
                          {weekTasks.map((task, index) => {
                            const isCompleted = completedTasks.has(task.id);
                            
                            return (
                              <motion.div
                                key={task.id}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: index * 0.03 }}
                                className={`flex items-center gap-4 p-3 rounded-lg transition-colors ${
                                  isCompleted 
                                    ? 'bg-green-50' 
                                    : index % 2 === 0 
                                      ? 'bg-gray-50' 
                                      : 'bg-white'
                                }`}
                                data-testid={`task-${task.id}`}
                              >
                                <Checkbox
                                  checked={isCompleted}
                                  onCheckedChange={() => toggleTask(task.id)}
                                  className="w-5 h-5"
                                  data-testid={`checkbox-task-${task.id}`}
                                />
                                
                                <div className="flex-1 min-w-0 flex items-center gap-2">
                                  {task.iconType && (
                                    <span className="flex-shrink-0 text-primary">
                                      {task.iconType === 'search' && <Search className="w-4 h-4" />}
                                      {task.iconType === 'rocket' && <Rocket className="w-4 h-4" />}
                                      {task.iconType === 'mail' && <Mail className="w-4 h-4" />}
                                      {task.iconType === 'dollar' && <DollarSign className="w-4 h-4" />}
                                      {task.iconType === 'party' && <PartyPopper className="w-4 h-4" />}
                                      {task.iconType === 'flag' && <Flag className="w-4 h-4" />}
                                    </span>
                                  )}
                                  {task.id === '1-3' ? (
                                    <button 
                                      onClick={() => handleTaskClick(task.id)}
                                      className={`text-sm text-left underline decoration-dotted underline-offset-2 ${isCompleted ? 'line-through text-muted-foreground' : 'text-foreground'}`}
                                      data-testid="button-open-social-accounts"
                                    >
                                      {task.title}
                                    </button>
                                  ) : (
                                    <span 
                                      className={`text-sm ${isCompleted ? 'line-through text-muted-foreground' : ''}`}
                                      data-testid={`text-task-${task.id}`}
                                    >
                                      {task.title}
                                    </span>
                                  )}
                                </div>
                                
                                <div className="flex items-center gap-2 flex-shrink-0">
                                  <Badge variant="outline" className="text-xs hidden sm:inline-flex">
                                    {task.category}
                                  </Badge>
                                  {getPriorityBadge(task.priority)}
                                  {getOwnerBadge(task.owner)}
                                  {task.id.startsWith('custom-') && (
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      onClick={() => handleDeleteTask(task.id)}
                                      data-testid={`button-delete-task-${task.id}`}
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </Button>
                                  )}
                                </div>
                              </motion.div>
                            );
                          })}
                        </div>
                      </CardContent>
                    </motion.div>
                  )}
                </AnimatePresence>
              </Card>
            </motion.div>
          );
        })
        )}

        {filteredTasks.length === 0 && (
          <Card className="p-12 text-center">
            <p className="text-muted-foreground">No tasks match your filter criteria.</p>
          </Card>
        )}
      </main>
    </div>
  );
}

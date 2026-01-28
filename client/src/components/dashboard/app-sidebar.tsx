import { useLocation, Link } from "wouter";
import { motion } from "framer-motion";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  LayoutDashboard,
  PenSquare,
  Calendar,
  Hash,
  BarChart3,
  Zap,
  LogOut,
  Leaf,
  Target,
  ChevronRight,
  Settings,
  ClipboardList,
} from "lucide-react";
import { useCodeAuth } from "@/hooks/use-code-auth";

const menuItems = [
  {
    title: "Dashboard",
    url: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "Create Post",
    url: "/dashboard/compose",
    icon: PenSquare,
  },
  {
    title: "Schedule",
    url: "/dashboard/schedule",
    icon: Calendar,
  },
  {
    title: "Automation",
    url: "/dashboard/automation",
    icon: Zap,
  },
  {
    title: "Keywords",
    url: "/dashboard/keywords",
    icon: Hash,
  },
  {
    title: "Targeting",
    url: "/dashboard/targeting",
    icon: Target,
  },
  {
    title: "Analytics",
    url: "/dashboard/analytics",
    icon: BarChart3,
  },
  {
    title: "DEV TASKS",
    url: "/progress",
    icon: ClipboardList,
  },
  {
    title: "Settings",
    url: "/dashboard/settings",
    icon: Settings,
  },
];

const sidebarVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
      delayChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, x: -20 },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      duration: 0.3,
      ease: "easeOut",
    },
  },
};

export function AppSidebar() {
  const [location, setLocation] = useLocation();
  const { logout } = useCodeAuth();

  const handleLogout = async () => {
    await logout();
    setLocation("/access");
  };

  return (
    <Sidebar className="border-r-0">
      <SidebarHeader className="p-5 pb-6">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-primary to-amber-500 flex items-center justify-center shadow-lg">
            <Leaf className="h-5 w-5 text-white" />
          </div>
          <div>
            <span className="font-serif text-lg font-semibold block leading-tight" data-testid="text-brand-name">Living Nectar</span>
            <span className="text-xs text-muted-foreground" data-testid="text-brand-tagline">Marketing Hub</span>
          </div>
        </Link>
      </SidebarHeader>

      <SidebarContent className="px-3">
        <SidebarGroup>
          <SidebarGroupContent>
            <motion.div
              variants={sidebarVariants}
              initial="hidden"
              animate="visible"
            >
              <SidebarMenu className="space-y-1">
                {menuItems.map((item, index) => {
                  const isActive = location === item.url;
                  return (
                    <motion.div key={item.title} variants={itemVariants}>
                      <SidebarMenuItem>
                        <SidebarMenuButton
                          asChild
                          isActive={isActive}
                          className="rounded-xl relative overflow-visible"
                        >
                          <Link href={item.url} data-testid={`sidebar-link-${item.title.toLowerCase().replace(" ", "-")}`}>
                            {isActive && (
                              <motion.div
                                layoutId="activeIndicator"
                                className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-primary rounded-r-full"
                                initial={false}
                                transition={{ type: "spring", stiffness: 500, damping: 35 }}
                              />
                            )}
                            <item.icon className="h-4 w-4" />
                            <span className="font-medium">{item.title}</span>
                            {isActive && (
                              <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 0.7 }}
                                className="ml-auto"
                              >
                                <ChevronRight className="h-4 w-4" />
                              </motion.div>
                            )}
                          </Link>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    </motion.div>
                  );
                })}
              </SidebarMenu>
            </motion.div>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4 mt-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="p-3 rounded-xl bg-muted/50"
        >
          <div className="flex items-center gap-3 mb-3">
            <Avatar className="h-10 w-10 ring-2 ring-background">
              <AvatarFallback className="bg-gradient-to-br from-primary to-amber-500 text-white font-medium">
                LN
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate" data-testid="text-user-name">
                Admin
              </p>
              <p className="text-xs text-muted-foreground truncate" data-testid="text-user-role">
                Marketing Manager
              </p>
            </div>
          </div>
          <Button 
            variant="ghost" 
            size="sm" 
            className="w-full justify-start gap-2" 
            onClick={handleLogout}
            data-testid="button-logout"
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </Button>
        </motion.div>
      </SidebarFooter>
    </Sidebar>
  );
}

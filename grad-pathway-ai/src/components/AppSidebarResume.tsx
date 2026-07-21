import { Link, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  Bot,
  FileText,
  Target,
  Map,
  MessageSquare,
  Lightbulb,
  Trophy,
  BookOpen,
  Settings,
  Sparkles,
  Terminal,
} from "lucide-react";
                                        
import React from "react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar";

const items = [
  {
    title: "Dashboard",
    url: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "AI Career Coach",
    url: "/coach",
    icon: Bot,
  },
  {
    title: "Resume Analyzer",
    url: "/resume",
    icon: FileText,
  },
  {
    title: "Skill Gap Analysis",
    url: "/skills",
    icon: Target,
  },
  {
    title: "Learning Roadmap",
    url: "/roadmap",
    icon: Map,
  },
  {
    title: "Mock Interviews",
    url: "/interview",
    icon: MessageSquare,
  },
  { title: "Coding Practice", url: "/coding", icon:Terminal },
  {
    title: "Project Ideas",
    url: "/projects",
    icon: Lightbulb,
  },
  {
    title: "Aptitude Practice",
    url: "/aptitude",
    icon: Trophy,
  },
  {
    title: "Resources",
    url: "/resources",
    icon: BookOpen,
  },
];

export function AppSidebar() {
  const pathname = useRouterState({
    select: (s) => s.location.pathname,
  });

  const isActive = (url: string) => {
    if (!pathname) return false;
    return pathname === url || pathname.startsWith(url + "/");
  };

  return (
    <>
      <Sidebar collapsible="icon">
        <SidebarHeader className="border-b border-sidebar-border">
          <Link
            to="/"
            className="flex items-center gap-2 px-2 py-3"
          >
            <div className="h-9 w-9 rounded-xl gradient-bg flex items-center justify-center">
              <Bot className="h-5 w-5 text-white" />
            </div>

            <div className="group-data-[collapsible=icon]:hidden">
              <div className="font-bold">
                CareerPilot AI
              </div>

              <div className="text-xs text-muted-foreground">
                Your AI Placement Mentor
              </div>
            </div>
          </Link>
        </SidebarHeader>

        <SidebarContent>

          <SidebarGroup>

            <SidebarGroupLabel>
              Workspace
            </SidebarGroupLabel>

            <SidebarGroupContent>

              <SidebarMenu>

                {items.map((item) => (

                  <SidebarMenuItem key={item.title}>

                    <SidebarMenuButton
                      asChild
                      isActive={isActive(item.url)}
                    >
                      <Link to={item.url}>
                        {item.icon && React.createElement(item.icon, {
                          className: "h-4 w-4",
                        })}

                        <span>
                          {item.title}
                        </span>
                      </Link>
                    </SidebarMenuButton>

                  </SidebarMenuItem>

                ))}

              </SidebarMenu>

            </SidebarGroupContent>

          </SidebarGroup>

          <SidebarGroup>

            <SidebarGroupLabel>
              Account
            </SidebarGroupLabel>

            <SidebarGroupContent>

              <SidebarMenu>

                <SidebarMenuItem>

                  <SidebarMenuButton
                    asChild
                    isActive={isActive("/settings")}
                  >
                    <Link to="/settings">
                      <Settings className="h-4 w-4" />

                      <span>
                        Settings
                      </span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>

        <SidebarFooter className="border-t">

          <div className="glass rounded-xl p-3 group-data-[collapsible=icon]:hidden">

            <div className="flex items-center gap-2 text-xs">

              <Sparkles className="h-4 w-4 text-primary" />

              <span className="font-semibold">
                Pro Tip
              </span>

            </div>

            <p className="text-xs text-muted-foreground mt-2">
             Unlock your full potential with personalized career guidance, skill recommendations, and placement-focused insights.
            </p>

          </div>

        </SidebarFooter>

      </Sidebar>

    </>
  );
}
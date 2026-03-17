import { useState } from "react";
import { Link, useLocation, Outlet, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard, FileText, Users, MessageSquareWarning,
  Bell, BarChart3, Settings, LogOut, Menu, X, Shield, UserCog, Megaphone, CircleUser, Wrench
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useNotifications } from "@/hooks/useNotifications";

const adminNavItems = [
  { label: "Dashboard", icon: LayoutDashboard, path: "/admin" },
  { label: "Service Requests", icon: FileText, path: "/admin/requests" },
  { label: "Complaints", icon: MessageSquareWarning, path: "/admin/complaints" },
  { label: "Maintenance", icon: Wrench, path: "/admin/maintenance" },
  { label: "Announcements", icon: Megaphone, path: "/admin/announcements" },
  { label: "Notifications", icon: Bell, path: "/admin/notifications" },
  { label: "My Profile", icon: CircleUser, path: "/admin/profile" },
  { label: "Residents", icon: Users, path: "/admin/residents" },
  { label: "Reports", icon: BarChart3, path: "/admin/reports" },
  { label: "Staff Mgmt", icon: UserCog, path: "/admin/staff" },
  { label: "Settings", icon: Settings, path: "/admin/settings" },
];

const staffNavItems = [
  { label: "Dashboard", icon: LayoutDashboard, path: "/staff" },
  { label: "Service Requests", icon: FileText, path: "/staff/requests" },
  { label: "Complaints", icon: MessageSquareWarning, path: "/staff/complaints" },
  { label: "Maintenance", icon: Wrench, path: "/staff/maintenance" },
  { label: "Announcements", icon: Megaphone, path: "/staff/announcements" },
  { label: "Notifications", icon: Bell, path: "/staff/notifications" },
  { label: "My Profile", icon: CircleUser, path: "/staff/profile" },
  { label: "Residents", icon: Users, path: "/staff/residents" },
];

const residentNavItems = [
  { label: "Dashboard", icon: LayoutDashboard, path: "/dashboard" },
  { label: "Service Requests", icon: FileText, path: "/dashboard/requests" },
  { label: "Complaints", icon: MessageSquareWarning, path: "/dashboard/complaints" },
  { label: "Maintenance", icon: Wrench, path: "/dashboard/maintenance" },
  { label: "Announcements", icon: Megaphone, path: "/dashboard/announcements" },
  { label: "Notifications", icon: Bell, path: "/dashboard/notifications" },
  { label: "My Profile", icon: CircleUser, path: "/dashboard/profile" },
];

const DashboardLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const { user, userRole, signOut } = useAuth();
  const { unreadCount } = useNotifications();
  const navigate = useNavigate();

  const notifPath = userRole === "admin" ? "/admin/notifications" : userRole === "staff" ? "/staff/notifications" : "/dashboard/notifications";

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  const displayName = user?.user_metadata?.full_name || user?.email || "User";
  const initials = user?.user_metadata?.full_name
    ? user.user_metadata.full_name.split(" ").map((n: string) => n[0]).join("").toUpperCase().slice(0, 2)
    : user?.email?.slice(0, 2).toUpperCase() ?? "U";

  return (
    <div className="flex h-screen overflow-hidden">
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-30 bg-foreground/40 lg:hidden" onClick={() => setSidebarOpen(false)} />
        )}
      </AnimatePresence>

      <aside className={`fixed inset-y-0 left-0 z-40 w-64 gradient-civic text-sidebar-foreground transform transition-transform duration-200 lg:relative lg:translate-x-0 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex h-full flex-col">
          <div className="flex items-center gap-3 px-6 py-5 border-b border-sidebar-border">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sidebar-primary"><Shield className="h-5 w-5 text-sidebar-primary-foreground" /></div>
            <div>
              <h1 className="text-sm font-bold tracking-wide text-sidebar-foreground">Brgy. San Jose</h1>
              <p className="text-[10px] uppercase tracking-widest text-sidebar-foreground/60">Service Portal</p>
            </div>
            <button className="ml-auto lg:hidden" onClick={() => setSidebarOpen(false)}><X className="h-5 w-5" /></button>
          </div>

          <nav className="flex-1 space-y-1 px-3 py-4 overflow-y-auto">
            {(userRole === "admin" ? adminNavItems : userRole === "staff" ? staffNavItems : residentNavItems).map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link key={item.path} to={item.path} onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all ${isActive ? "bg-sidebar-accent text-sidebar-primary" : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"}`}>
                  <item.icon className="h-4 w-4" />{item.label}
                </Link>
              );
            })}
          </nav>

          <div className="border-t border-sidebar-border p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-sidebar-primary text-xs font-bold text-sidebar-primary-foreground">{initials}</div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{displayName}</p>
                <p className="text-[11px] text-sidebar-foreground/50 capitalize">{userRole || "resident"}</p>
              </div>
              <button onClick={handleSignOut}><LogOut className="h-4 w-4 text-sidebar-foreground/50 hover:text-sidebar-foreground" /></button>
            </div>
          </div>
        </div>
      </aside>

      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="flex h-14 items-center gap-4 border-b border-border bg-card px-4 lg:px-6">
          <button className="lg:hidden" onClick={() => setSidebarOpen(true)}><Menu className="h-5 w-5 text-muted-foreground" /></button>
          <div className="flex-1" />
          <Button variant="ghost" size="icon" className="relative" onClick={() => navigate(notifPath)}>
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-bold text-destructive-foreground">{unreadCount > 99 ? "99+" : unreadCount}</span>
            )}
          </Button>
        </header>
        <main className="flex-1 overflow-y-auto p-4 lg:p-6"><Outlet /></main>
      </div>
    </div>
  );
};

export default DashboardLayout;

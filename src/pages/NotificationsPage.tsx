import { Bell, CheckCheck, Megaphone } from "lucide-react";
import { motion } from "framer-motion";
import { useNotifications } from "@/hooks/useNotifications";
import { localDb } from "@/lib/localDb";
import { Button } from "@/components/ui/button";

const NotificationsPage = () => {
  const { notifications, isLoading, markAsRead, markAllAsRead, unreadCount } = useNotifications();

  const announcements = localDb.getAll('announcements')
    .sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 10);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Notifications</h1>
          <p className="text-sm text-muted-foreground">Stay updated with request changes and announcements</p>
        </div>
        {unreadCount > 0 && (
          <Button variant="outline" size="sm" onClick={markAllAsRead}>
            <CheckCheck className="mr-2 h-4 w-4" /> Mark all as read
          </Button>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div>
          <h2 className="text-sm font-semibold mb-3 flex items-center gap-2"><Bell className="h-4 w-4" /> Updates</h2>
          <div className="space-y-2">
            {notifications.length === 0 ? (
              <div className="rounded-xl border border-border bg-card p-6 text-center text-sm text-muted-foreground">No notifications yet.</div>
            ) : (
              notifications.map((n, i) => (
                <motion.div key={n.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
                  className={`rounded-xl border p-4 cursor-pointer transition-colors ${n.read ? "border-border bg-card" : "border-primary/20 bg-primary/5"}`}
                  onClick={() => !n.read && markAsRead(n.id)}>
                  <div className="flex items-start gap-3">
                    {!n.read && <span className="mt-1.5 h-2 w-2 rounded-full bg-primary flex-shrink-0" />}
                    <div>
                      <p className="text-sm font-medium">{n.title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{n.message}</p>
                      <p className="text-[11px] text-muted-foreground/60 mt-1">{new Date(n.created_at).toLocaleString()}</p>
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </div>

        <div>
          <h2 className="text-sm font-semibold mb-3 flex items-center gap-2"><Megaphone className="h-4 w-4" /> Announcements</h2>
          <div className="space-y-2">
            {announcements.map((a: any, i: number) => (
              <motion.div key={a.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }} className="rounded-xl border border-border bg-card p-4">
                <p className="text-sm font-medium">{a.title}</p>
                <p className="text-xs text-muted-foreground mt-1">{a.content}</p>
                <p className="text-[11px] text-muted-foreground/60 mt-1">{new Date(a.created_at).toLocaleString()}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotificationsPage;

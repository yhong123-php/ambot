import { motion } from "framer-motion";
import { FileText, Users, MessageSquareWarning, CheckCircle2, Clock, AlertTriangle } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import StatsCard from "@/components/StatsCard";
import StatusBadge from "@/components/StatusBadge";
import { useAuth } from "@/hooks/useAuth";
import { useDashboardData } from "@/hooks/useDashboardData";
import { localDb } from "@/lib/localDb";

const CHART_COLORS = ["hsl(215, 65%, 25%)", "hsl(175, 45%, 40%)", "hsl(205, 85%, 55%)", "hsl(38, 92%, 50%)", "hsl(145, 63%, 42%)"];

const DashboardHome = () => {
  const { userRole } = useAuth();
  const isAdmin = userRole === "admin";
  const isStaff = userRole === "staff";
  const isResident = !isAdmin && !isStaff;

  const { requestStats, complaintCount, residentCount, recentRequests } = useDashboardData();

  const announcements = localDb.getAll('announcements')
    .sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 5);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{isAdmin ? "Admin Dashboard" : isStaff ? "Staff Dashboard" : "My Dashboard"}</h1>
        <p className="text-sm text-muted-foreground">{isAdmin ? "Full overview of barangay operations and management" : isStaff ? "Your assigned tasks and service processing" : "Your requests and community updates"}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {isAdmin && (
          <>
            <StatsCard title="Total Requests" value={requestStats.total} icon={FileText} variant="primary" delay={0} />
            <StatsCard title="Pending" value={requestStats.pending} icon={Clock} variant="warning" delay={0.05} />
            <StatsCard title="Completed" value={requestStats.completed} icon={CheckCircle2} variant="success" delay={0.1} />
            <StatsCard title="Residents" value={residentCount.toLocaleString()} icon={Users} delay={0.15} />
          </>
        )}
        {isStaff && (
          <>
            <StatsCard title="Total Requests" value={requestStats.total} icon={FileText} variant="primary" delay={0} />
            <StatsCard title="Pending Review" value={requestStats.pending} icon={Clock} variant="warning" delay={0.05} />
            <StatsCard title="Completed" value={requestStats.completed} icon={CheckCircle2} variant="success" delay={0.1} />
            <StatsCard title="Total Complaints" value={complaintCount} icon={MessageSquareWarning} delay={0.15} />
          </>
        )}
        {isResident && (
          <>
            <StatsCard title="My Requests" value={requestStats.total} icon={FileText} variant="primary" delay={0} />
            <StatsCard title="Pending" value={requestStats.pending} icon={Clock} variant="warning" delay={0.05} />
            <StatsCard title="Completed" value={requestStats.completed} icon={CheckCircle2} variant="success" delay={0.1} />
            <StatsCard title="My Complaints" value={complaintCount} icon={MessageSquareWarning} delay={0.15} />
          </>
        )}
      </div>

      {isAdmin && (
        <div className="grid gap-4 lg:grid-cols-2">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="rounded-xl border border-border bg-card p-5">
            <h3 className="text-sm font-semibold mb-4">Monthly Requests</h3>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={requestStats.monthlyRequests}>
                <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="hsl(215, 15%, 47%)" />
                <YAxis tick={{ fontSize: 12 }} stroke="hsl(215, 15%, 47%)" />
                <Tooltip contentStyle={{ borderRadius: 8, border: "1px solid hsl(214, 20%, 88%)", fontSize: 12 }} />
                <Bar dataKey="count" fill="hsl(215, 65%, 25%)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="rounded-xl border border-border bg-card p-5">
            <h3 className="text-sm font-semibold mb-4">Requests by Category</h3>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={requestStats.requestsByType} dataKey="count" nameKey="type" cx="50%" cy="50%" outerRadius={80} innerRadius={45} paddingAngle={3} label={({ type, percent }) => `${type} ${(percent * 100).toFixed(0)}%`} labelLine={false} style={{ fontSize: 10 }}>
                  {requestStats.requestsByType.map((_: any, i: number) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: 8, border: "1px solid hsl(214, 20%, 88%)", fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </motion.div>
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="rounded-xl border border-border bg-card p-5">
          <h3 className="text-sm font-semibold mb-4">{isAdmin ? "Recent Requests" : isStaff ? "Requests to Process" : "My Recent Requests"}</h3>
          <div className="space-y-3">
            {recentRequests.length === 0 ? (
              <p className="text-sm text-muted-foreground">No requests yet.</p>
            ) : (
              recentRequests.map((req: any) => (
                <div key={req.id} className="flex items-center justify-between gap-3 rounded-lg bg-muted/50 p-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium truncate">{req.subject}</p>
                    <p className="text-xs text-muted-foreground">{req.type} · {new Date(req.created_at).toLocaleDateString()}</p>
                  </div>
                  <StatusBadge status={req.status} />
                </div>
              ))
            )}
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }} className="rounded-xl border border-border bg-card p-5">
          <h3 className="text-sm font-semibold mb-4">Announcements</h3>
          <div className="space-y-3">
            {announcements.length === 0 ? (
              <p className="text-sm text-muted-foreground">No announcements yet.</p>
            ) : (
              announcements.map((a: any) => (
                <div key={a.id} className="rounded-lg bg-muted/50 p-3">
                  <div className="flex items-start gap-2">
                    {a.priority === "Urgent" && <AlertTriangle className="h-4 w-4 text-warning mt-0.5 flex-shrink-0" />}
                    <div>
                      <p className="text-sm font-medium">{a.title}</p>
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{a.content}</p>
                      <p className="text-[11px] text-muted-foreground/70 mt-1">{new Date(a.created_at).toLocaleDateString()}</p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default DashboardHome;

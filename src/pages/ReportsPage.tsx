import { useRef } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import { useDashboardData } from "@/hooks/useDashboardData";
import { localDb } from "@/lib/localDb";

const COLORS = ["hsl(175, 45%, 40%)", "hsl(215, 65%, 45%)", "hsl(38, 92%, 50%)", "hsl(350, 65%, 50%)", "hsl(130, 45%, 40%)", "hsl(280, 45%, 50%)"];

const ReportsPage = () => {
  const reportRef = useRef<HTMLDivElement>(null);
  const { requestStats, complaintCount, residentCount } = useDashboardData();

  const maintenanceTasks = localDb.getAll('maintenance_tasks');
  const maintenanceStats = {
    total: maintenanceTasks.length,
    completed: maintenanceTasks.filter((r: any) => r.status === "Completed").length,
    inProgress: maintenanceTasks.filter((r: any) => r.status === "In Progress").length,
    reported: maintenanceTasks.filter((r: any) => r.status === "Reported").length,
    byCategory: Object.entries(
      maintenanceTasks.reduce((acc: Record<string, number>, r: any) => { acc[r.category] = (acc[r.category] || 0) + 1; return acc; }, {})
    ).map(([name, value]) => ({ name, value })),
  };

  const feedbackRows = localDb.getAll('service_request_feedback');
  const feedbackStats = {
    total: feedbackRows.length,
    avgRating: feedbackRows.length > 0 ? (feedbackRows.reduce((sum: number, r: any) => sum + r.rating, 0) / feedbackRows.length).toFixed(1) : "N/A",
    distribution: [1, 2, 3, 4, 5].map((star) => ({ star: `${star}★`, count: feedbackRows.filter((r: any) => r.rating === star).length })),
  };

  const handleExport = () => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;
    printWindow.document.write(`<html><head><title>Barangay Reports</title><style>body{font-family:system-ui,sans-serif;padding:2rem;color:#333}h1{font-size:1.5rem;margin-bottom:0.5rem}h3{font-size:1rem;margin:1.5rem 0 0.5rem}.grid{display:grid;grid-template-columns:repeat(4,1fr);gap:1rem;margin:1rem 0}.stat{background:#f5f5f5;padding:1rem;border-radius:8px;text-align:center}.stat p:first-child{font-size:1.5rem;font-weight:bold}.stat p:last-child{font-size:0.75rem;color:#666;margin-top:0.25rem}</style></head><body><h1>Barangay San Jose — Report Summary</h1><p style="color:#666">Generated: ${new Date().toLocaleDateString()}</p><h3>Service Requests</h3><div class="grid"><div class="stat"><p>${requestStats.total}</p><p>Total</p></div><div class="stat"><p>${requestStats.pending}</p><p>Pending</p></div><div class="stat"><p>${requestStats.inProgress}</p><p>In Progress</p></div><div class="stat"><p>${requestStats.completed}</p><p>Completed</p></div></div><h3>Other Stats</h3><div class="grid"><div class="stat"><p>${complaintCount}</p><p>Complaints</p></div><div class="stat"><p>${residentCount}</p><p>Residents</p></div><div class="stat"><p>${maintenanceStats.total}</p><p>Maintenance</p></div><div class="stat"><p>${feedbackStats.avgRating}</p><p>Avg. Rating</p></div></div></body></html>`);
    printWindow.document.close();
    printWindow.print();
  };

  return (
    <div className="space-y-6" ref={reportRef}>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div><h1 className="text-2xl font-bold">Reports</h1><p className="text-sm text-muted-foreground">Analytics, performance, and exportable reports</p></div>
        <Button variant="outline" onClick={handleExport}><Download className="mr-2 h-4 w-4" /> Export Report</Button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[{ label: "Total Requests", value: requestStats.total }, { label: "Complaints", value: complaintCount }, { label: "Residents", value: residentCount }, { label: "Maintenance Tasks", value: maintenanceStats.total }].map((s) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="rounded-lg border border-border bg-card p-4 text-center">
            <p className="text-2xl font-bold">{s.value}</p>
            <p className="text-[11px] text-muted-foreground mt-1">{s.label}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="rounded-xl border border-border bg-card p-5">
          <h3 className="text-sm font-semibold mb-4">Monthly Request Volume</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={requestStats.monthlyRequests}><XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="hsl(215, 15%, 47%)" /><YAxis tick={{ fontSize: 12 }} stroke="hsl(215, 15%, 47%)" /><Tooltip contentStyle={{ borderRadius: 8, fontSize: 12 }} /><Bar dataKey="count" fill="hsl(175, 45%, 40%)" radius={[4, 4, 0, 0]} /></BarChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="rounded-xl border border-border bg-card p-5">
          <h3 className="text-sm font-semibold mb-4">Requests by Type</h3>
          <ResponsiveContainer width="100%" height={240}>
            <PieChart><Pie data={requestStats.requestsByType} dataKey="count" nameKey="type" cx="50%" cy="50%" outerRadius={80} label>{requestStats.requestsByType.map((_: any, i: number) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}</Pie><Tooltip contentStyle={{ borderRadius: 8, fontSize: 12 }} /><Legend /></PieChart>
          </ResponsiveContainer>
        </motion.div>

        {maintenanceStats.byCategory.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="rounded-xl border border-border bg-card p-5">
            <h3 className="text-sm font-semibold mb-4">Maintenance by Category</h3>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={maintenanceStats.byCategory}><XAxis dataKey="name" tick={{ fontSize: 11 }} stroke="hsl(215, 15%, 47%)" /><YAxis tick={{ fontSize: 12 }} stroke="hsl(215, 15%, 47%)" /><Tooltip contentStyle={{ borderRadius: 8, fontSize: 12 }} /><Bar dataKey="value" fill="hsl(215, 65%, 45%)" radius={[4, 4, 0, 0]} name="Count" /></BarChart>
            </ResponsiveContainer>
          </motion.div>
        )}

        {feedbackStats.total > 0 && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="rounded-xl border border-border bg-card p-5">
            <h3 className="text-sm font-semibold mb-2">Feedback Ratings</h3>
            <p className="text-xs text-muted-foreground mb-4">Average: <span className="font-bold text-foreground">{feedbackStats.avgRating} / 5</span> ({feedbackStats.total} reviews)</p>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={feedbackStats.distribution}><XAxis dataKey="star" tick={{ fontSize: 12 }} stroke="hsl(215, 15%, 47%)" /><YAxis tick={{ fontSize: 12 }} stroke="hsl(215, 15%, 47%)" /><Tooltip contentStyle={{ borderRadius: 8, fontSize: 12 }} /><Bar dataKey="count" fill="hsl(38, 92%, 50%)" radius={[4, 4, 0, 0]} name="Reviews" /></BarChart>
            </ResponsiveContainer>
          </motion.div>
        )}
      </div>

      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="rounded-xl border border-border bg-card p-5">
        <h3 className="text-sm font-semibold mb-4">Performance Summary</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[{ label: "Pending Requests", value: requestStats.pending }, { label: "Completed Requests", value: requestStats.completed }, { label: "Active Maintenance", value: maintenanceStats.inProgress + maintenanceStats.reported }, { label: "Avg. Feedback Rating", value: feedbackStats.avgRating }].map((s) => (
            <div key={s.label} className="rounded-lg bg-muted/50 p-4 text-center"><p className="text-xl font-bold">{s.value}</p><p className="text-[11px] text-muted-foreground mt-1">{s.label}</p></div>
          ))}
        </div>
      </motion.div>
    </div>
  );
};

export default ReportsPage;

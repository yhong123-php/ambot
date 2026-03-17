import { useState } from "react";
import { motion } from "framer-motion";
import { Plus, Search, Filter, Wrench, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import StatusBadge from "@/components/StatusBadge";
import { useAuth } from "@/hooks/useAuth";
import { localDb } from "@/lib/localDb";
import { toast } from "sonner";

const CATEGORIES = ["Infrastructure", "Facility", "Road", "Drainage", "Streetlight", "Water System", "Other"];
const PRIORITIES = ["Low", "Normal", "High", "Urgent"];
const STATUS_OPTIONS = ["Reported", "Assessed", "In Progress", "Completed", "Deferred"];

const MaintenancePage = () => {
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<any>(null);
  const [newStatus, setNewStatus] = useState("");
  const [tick, setTick] = useState(0);
  const { user, userRole } = useAuth();

  const isAdmin = userRole === "admin";
  const isStaff = userRole === "staff";

  void tick;
  const tasks = localDb.getAll('maintenance_tasks').sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    localDb.insert('maintenance_tasks', {
      reported_by: user!.id,
      title: form.get("title") as string,
      description: form.get("description") as string,
      category: form.get("category") as string,
      location: form.get("location") as string,
      priority: form.get("priority") as string,
      status: "Reported",
    });
    setDialogOpen(false);
    setTick((t) => t + 1);
    toast.success("Maintenance issue reported");
  };

  const handleUpdateStatus = () => {
    if (!selectedTask) return;
    localDb.update('maintenance_tasks', selectedTask.id, { status: newStatus });
    setStatusDialogOpen(false);
    setTick((t) => t + 1);
    toast.success("Status updated");
  };

  const filtered = tasks.filter((t: any) => {
    const matchSearch = t.title.toLowerCase().includes(search.toLowerCase()) || (t.location ?? "").toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === "all" || t.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const priorityColor = (p: string) => {
    switch (p) {
      case "Urgent": return "text-destructive font-semibold";
      case "High": return "text-orange-600 dark:text-orange-400 font-medium";
      default: return "text-muted-foreground";
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2"><Wrench className="h-6 w-6" /> Maintenance Monitoring</h1>
          <p className="text-sm text-muted-foreground">Track and manage infrastructure and facility maintenance</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild><Button><Plus className="mr-2 h-4 w-4" /> Report Issue</Button></DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader><DialogTitle>Report Maintenance Issue</DialogTitle></DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 mt-2">
              <div className="space-y-2"><Label htmlFor="title">Title</Label><Input id="title" name="title" placeholder="e.g. Broken streetlight on Purok 3" required /></div>
              <div className="grid gap-4 grid-cols-2">
                <div className="space-y-2"><Label>Category</Label><Select name="category" defaultValue="Infrastructure"><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent></Select></div>
                <div className="space-y-2"><Label>Priority</Label><Select name="priority" defaultValue="Normal"><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{PRIORITIES.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent></Select></div>
              </div>
              <div className="space-y-2"><Label htmlFor="location">Location</Label><Input id="location" name="location" placeholder="e.g. Purok 5, near health center" /></div>
              <div className="space-y-2"><Label htmlFor="description">Description</Label><Textarea id="description" name="description" placeholder="Describe the issue..." rows={3} /></div>
              <Button type="submit" className="w-full">Submit Report</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1"><Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" /><Input placeholder="Search by title or location..." className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} /></div>
        <Select value={filterStatus} onValueChange={setFilterStatus}><SelectTrigger className="w-full sm:w-44"><Filter className="mr-2 h-4 w-4" /><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All Status</SelectItem>{STATUS_OPTIONS.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent></Select>
      </div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="rounded-xl border border-border bg-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-border bg-muted/50">
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Title</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground hidden sm:table-cell">Category</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground hidden md:table-cell">Location</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground hidden lg:table-cell">Priority</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Status</th>
              {(isAdmin || isStaff) && <th className="px-4 py-3 text-right font-medium text-muted-foreground">Actions</th>}
            </tr></thead>
            <tbody>
              {filtered.map((task: any) => (
                <tr key={task.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                  <td className="px-4 py-3 font-medium">{task.title}</td>
                  <td className="px-4 py-3 hidden sm:table-cell"><span className="inline-block rounded-md bg-muted px-2 py-0.5 text-xs">{task.category}</span></td>
                  <td className="px-4 py-3 hidden md:table-cell text-muted-foreground">{task.location && <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{task.location}</span>}</td>
                  <td className={`px-4 py-3 hidden lg:table-cell text-xs ${priorityColor(task.priority)}`}>{task.priority}</td>
                  <td className="px-4 py-3"><StatusBadge status={task.status} /></td>
                  {(isAdmin || isStaff) && (
                    <td className="px-4 py-3 text-right"><Button variant="ghost" size="sm" onClick={() => { setSelectedTask(task); setNewStatus(task.status); setStatusDialogOpen(true); }}>Update</Button></td>
                  )}
                </tr>
              ))}
              {filtered.length === 0 && <tr><td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">No maintenance tasks found</td></tr>}
            </tbody>
          </table>
        </div>
      </motion.div>

      <Dialog open={statusDialogOpen} onOpenChange={setStatusDialogOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Update Maintenance Status</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div><p className="text-sm font-medium">{selectedTask?.title}</p><p className="text-xs text-muted-foreground mt-1">{selectedTask?.description}</p></div>
            <div className="space-y-2"><Label>Status</Label><Select value={newStatus} onValueChange={setNewStatus}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{STATUS_OPTIONS.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent></Select></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setStatusDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleUpdateStatus}>Update</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default MaintenancePage;

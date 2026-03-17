import { useState } from "react";
import { motion } from "framer-motion";
import { Plus, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import StatusBadge from "@/components/StatusBadge";
import { useAuth } from "@/hooks/useAuth";
import { localDb } from "@/lib/localDb";
import { useToast } from "@/hooks/use-toast";

const COMPLAINT_STATUSES = ["Filed", "Under Review", "Resolved", "Dismissed"];

const ComplaintsPage = () => {
  const [search, setSearch] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [manageOpen, setManageOpen] = useState(false);
  const [selectedComplaint, setSelectedComplaint] = useState<any>(null);
  const [newStatus, setNewStatus] = useState("");
  const [resolution, setResolution] = useState("");
  const [tick, setTick] = useState(0);
  const { user, userRole } = useAuth();
  const { toast } = useToast();

  const isAdmin = userRole === "admin";
  const isStaff = userRole === "staff";
  const isResident = !isAdmin && !isStaff;

  void tick;
  const allComplaints = localDb.getAll('complaints').sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  const complaints = (isAdmin || isStaff) ? allComplaints : allComplaints.filter((c: any) => c.user_id === user?.id);

  const handleCreate = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    localDb.insert('complaints', {
      user_id: user!.id,
      subject: form.get("subject") as string,
      description: form.get("description") as string,
      status: "Filed",
      resolution: null,
      assigned_to: null,
    });
    setCreateOpen(false);
    setTick((t) => t + 1);
    toast({ title: "Complaint filed successfully" });
  };

  const handleUpdate = () => {
    if (!selectedComplaint) return;
    const updateData: any = { status: newStatus };
    if (resolution) updateData.resolution = resolution;
    if (isAdmin) updateData.assigned_to = user!.id;
    localDb.update('complaints', selectedComplaint.id, updateData);
    setManageOpen(false);
    setSelectedComplaint(null);
    setTick((t) => t + 1);
    toast({ title: "Complaint updated successfully" });
  };

  const filtered = complaints.filter((c: any) => c.subject.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Complaints</h1>
          <p className="text-sm text-muted-foreground">
            {isAdmin ? "Review, assign, and resolve all complaints" : isStaff ? "Review and update complaint statuses" : "File and track your complaints"}
          </p>
        </div>
        {isResident && (
          <Dialog open={createOpen} onOpenChange={setCreateOpen}>
            <DialogTrigger asChild><Button><Plus className="mr-2 h-4 w-4" /> File Complaint</Button></DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader><DialogTitle>File a Complaint</DialogTitle></DialogHeader>
              <form onSubmit={handleCreate} className="space-y-4 mt-2">
                <div className="space-y-2">
                  <Label htmlFor="subject">Subject</Label>
                  <Input id="subject" name="subject" placeholder="Brief subject" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea id="description" name="description" placeholder="Describe the complaint in detail..." rows={4} required />
                </div>
                <Button type="submit" className="w-full">Submit Complaint</Button>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input placeholder="Search complaints..." className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-8 text-center text-muted-foreground">
          {isResident ? "No complaints found. File a complaint using the button above." : "No complaints found."}
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((c: any, i: number) => (
            <motion.div key={c.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="rounded-xl border border-border bg-card p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold text-sm">{c.subject}</h3>
                    <StatusBadge status={c.status} />
                  </div>
                  <p className="text-sm text-muted-foreground">{c.description}</p>
                  <p className="text-xs text-muted-foreground/70 mt-2">{new Date(c.created_at).toLocaleDateString()}</p>
                  {c.resolution && (
                    <div className="mt-3 rounded-lg bg-success/5 border border-success/15 p-3">
                      <p className="text-xs font-medium text-success">Resolution</p>
                      <p className="text-xs text-muted-foreground mt-1">{c.resolution}</p>
                    </div>
                  )}
                </div>
                {(isAdmin || isStaff) && (
                  <Button variant="ghost" size="sm" onClick={() => { setSelectedComplaint(c); setNewStatus(c.status); setResolution(c.resolution || ""); setManageOpen(true); }}>Manage</Button>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <Dialog open={manageOpen} onOpenChange={setManageOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Manage Complaint</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div>
              <p className="text-sm font-medium">{selectedComplaint?.subject}</p>
              <p className="text-xs text-muted-foreground mt-1">{selectedComplaint?.description}</p>
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={newStatus} onValueChange={setNewStatus}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{COMPLAINT_STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Resolution Notes</Label>
              <Textarea value={resolution} onChange={(e) => setResolution(e.target.value)} placeholder="Describe the resolution..." rows={3} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setManageOpen(false)}>Cancel</Button>
            <Button onClick={handleUpdate}>Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ComplaintsPage;

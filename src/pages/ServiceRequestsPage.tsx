import { useState } from "react";
import { motion } from "framer-motion";
import { Plus, Search, Filter, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import StatusBadge from "@/components/StatusBadge";
import FeedbackDialog from "@/components/FeedbackDialog";
import { useAuth } from "@/hooks/useAuth";
import { localDb } from "@/lib/localDb";
import { useToast } from "@/hooks/use-toast";

const STATUS_OPTIONS = ["Pending", "Approved", "In Progress", "Completed", "Rejected", "Cancelled"];

const ServiceRequestsPage = () => {
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [feedbackRequest, setFeedbackRequest] = useState<any>(null);
  const [selectedRequest, setSelectedRequest] = useState<any>(null);
  const [newStatus, setNewStatus] = useState("");
  const [tick, setTick] = useState(0);
  const { user, userRole } = useAuth();
  const { toast } = useToast();

  const isAdmin = userRole === "admin";
  const isStaff = userRole === "staff";
  const isResident = !isAdmin && !isStaff;

  void tick;
  const allRequests = localDb.getAll('service_requests').sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  const requests = (isAdmin || isStaff) ? allRequests : allRequests.filter((r: any) => r.user_id === user?.id);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    localDb.insert('service_requests', {
      user_id: user!.id,
      type: form.get("type") as string,
      subject: form.get("subject") as string,
      description: form.get("description") as string,
      status: "Pending",
    });
    setDialogOpen(false);
    setTick((t) => t + 1);
    toast({ title: "Request submitted successfully" });
  };

  const handleUpdateStatus = () => {
    if (!selectedRequest) return;
    const updateData: any = { status: newStatus };
    if (isAdmin) updateData.assigned_to = user!.id;
    localDb.update('service_requests', selectedRequest.id, updateData);
    setStatusDialogOpen(false);
    setSelectedRequest(null);
    setTick((t) => t + 1);
    toast({ title: "Status updated successfully" });
  };

  const filtered = requests.filter((r: any) => {
    const matchSearch = r.subject.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === "all" || r.status === filterStatus;
    return matchSearch && matchStatus;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Service Requests</h1>
          <p className="text-sm text-muted-foreground">
            {isAdmin ? "Manage, assign, and update all service requests" : isStaff ? "Process and update assigned service requests" : "Submit and track your service requests"}
          </p>
        </div>
        {isResident && (
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button><Plus className="mr-2 h-4 w-4" /> New Request</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader><DialogTitle>Submit Service Request</DialogTitle></DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4 mt-2">
                <div className="space-y-2">
                  <Label>Request Type</Label>
                  <Select name="type" defaultValue="Clearance">
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {["Clearance", "Certificate", "Indigency", "Complaint", "Maintenance", "Other"].map((t) => (
                        <SelectItem key={t} value={t}>{t}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="subject">Subject</Label>
                  <Input id="subject" name="subject" placeholder="Brief description" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Details</Label>
                  <Textarea id="description" name="description" placeholder="Provide more details..." rows={3} required />
                </div>
                <Button type="submit" className="w-full">Submit Request</Button>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search requests..." className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-full sm:w-44"><Filter className="mr-2 h-4 w-4" /><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            {STATUS_OPTIONS.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="rounded-xl border border-border bg-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Subject</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground hidden sm:table-cell">Type</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground hidden lg:table-cell">Date</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Status</th>
                {(isAdmin || isStaff) && <th className="px-4 py-3 text-right font-medium text-muted-foreground">Actions</th>}
                {isResident && <th className="px-4 py-3 text-right font-medium text-muted-foreground">Feedback</th>}
              </tr>
            </thead>
            <tbody>
              {filtered.map((req: any) => (
                <tr key={req.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                  <td className="px-4 py-3 font-medium">{req.subject}</td>
                  <td className="px-4 py-3 hidden sm:table-cell"><span className="inline-block rounded-md bg-muted px-2 py-0.5 text-xs">{req.type}</span></td>
                  <td className="px-4 py-3 text-muted-foreground hidden lg:table-cell">{new Date(req.created_at).toLocaleDateString()}</td>
                  <td className="px-4 py-3"><StatusBadge status={req.status} /></td>
                  {(isAdmin || isStaff) && (
                    <td className="px-4 py-3 text-right">
                      <Button variant="ghost" size="sm" onClick={() => { setSelectedRequest(req); setNewStatus(req.status); setStatusDialogOpen(true); }}>Update</Button>
                    </td>
                  )}
                  {isResident && req.status === "Completed" && (
                    <td className="px-4 py-3 text-right">
                      <Button variant="ghost" size="sm" onClick={() => { setFeedbackRequest(req); setFeedbackOpen(true); }}><Star className="mr-1 h-3 w-3" /> Rate</Button>
                    </td>
                  )}
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">No requests found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </motion.div>

      <Dialog open={statusDialogOpen} onOpenChange={setStatusDialogOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Update Request Status</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div>
              <p className="text-sm font-medium">{selectedRequest?.subject}</p>
              <p className="text-xs text-muted-foreground mt-1">{selectedRequest?.description}</p>
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={newStatus} onValueChange={setNewStatus}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{STATUS_OPTIONS.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setStatusDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleUpdateStatus}>Update Status</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {feedbackRequest && (
        <FeedbackDialog open={feedbackOpen} onOpenChange={setFeedbackOpen} requestId={feedbackRequest.id} requestSubject={feedbackRequest.subject} />
      )}
    </div>
  );
};

export default ServiceRequestsPage;

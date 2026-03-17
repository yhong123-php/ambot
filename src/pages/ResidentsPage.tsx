import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { Search, CheckCircle2, XCircle, Filter, Plus, Pencil, Trash2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import { localDb } from "@/lib/localDb";
import ResidentFormDialog from "@/components/ResidentFormDialog";

type Resident = {
  id: string;
  first_name: string;
  last_name: string;
  address: string;
  contact_number: string | null;
  email: string | null;
  household_id: string | null;
  purok: string | null;
  resident_id_number: number;
  verified: boolean;
};

const ResidentsPage = () => {
  const [search, setSearch] = useState("");
  const [purokFilter, setPurokFilter] = useState("all");
  const [formOpen, setFormOpen] = useState(false);
  const [editResident, setEditResident] = useState<Resident | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Resident | null>(null);
  const [tick, setTick] = useState(0);

  const residents = useMemo(() => {
    void tick;
    return localDb.getAll('residents').sort((a: any, b: any) => a.last_name.localeCompare(b.last_name)) as Resident[];
  }, [tick]);

  const purokOptions = useMemo(() => {
    const puroks = residents.map((r) => r.purok).filter(Boolean) as string[];
    return [...new Set(puroks)].sort();
  }, [residents]);

  const filtered = residents.filter((r) => {
    const matchesSearch =
      `${r.first_name} ${r.last_name}`.toLowerCase().includes(search.toLowerCase()) ||
      r.address.toLowerCase().includes(search.toLowerCase());
    const matchesPurok = purokFilter === "all" || r.purok === purokFilter;
    return matchesSearch && matchesPurok;
  });

  const handleDelete = () => {
    if (!deleteTarget) return;
    localDb.delete('residents', deleteTarget.id);
    toast.success("Resident deleted.");
    setDeleteTarget(null);
    setTick((t) => t + 1);
  };

  const openEdit = (r: Resident) => {
    setEditResident(r);
    setFormOpen(true);
  };

  const openAdd = () => {
    setEditResident(null);
    setFormOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Residents Directory</h1>
          <p className="text-sm text-muted-foreground">View and manage resident records</p>
        </div>
        <Button onClick={openAdd}><Plus className="mr-2 h-4 w-4" /> Add Resident</Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative max-w-md flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search by name or address..." className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        {purokOptions.length > 0 && (
          <Select value={purokFilter} onValueChange={setPurokFilter}>
            <SelectTrigger className="w-full sm:w-[200px]">
              <Filter className="mr-2 h-4 w-4 text-muted-foreground" />
              <SelectValue placeholder="Filter by Purok" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Puroks</SelectItem>
              {purokOptions.map((p) => (
                <SelectItem key={p} value={p}>{p}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-8 text-center text-muted-foreground">
          No resident records found.
        </div>
      ) : (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((res, i) => (
            <motion.div key={res.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }} className="group rounded-xl border border-border bg-card p-4 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                    {res.first_name[0]}{res.last_name[0]}
                  </div>
                  <div>
                    <p className="font-semibold text-sm">{res.first_name} {res.last_name}</p>
                    <p className="text-[10px] text-muted-foreground font-mono">ID-{String(res.resident_id_number).padStart(4, '0')}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  {res.verified ? (
                    <Badge variant="outline" className="bg-success/10 text-success border-success/30 text-[10px]">
                      <CheckCircle2 className="mr-1 h-3 w-3" /> Verified
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="bg-warning/10 text-warning border-warning/30 text-[10px]">
                      <XCircle className="mr-1 h-3 w-3" /> Unverified
                    </Badge>
                  )}
                </div>
              </div>
              <div className="mt-3 space-y-1 text-xs text-muted-foreground">
                <p>{res.address}</p>
                {res.purok && <p>Purok/Street: {res.purok}</p>}
                {res.contact_number && <p>{res.contact_number}</p>}
                {res.email && <p>{res.email}</p>}
              </div>
              <div className="mt-3 flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button size="sm" variant="ghost" className="h-7 px-2 text-xs" onClick={() => openEdit(res)}>
                  <Pencil className="mr-1 h-3 w-3" /> Edit
                </Button>
                <Button size="sm" variant="ghost" className="h-7 px-2 text-xs text-destructive hover:text-destructive" onClick={() => setDeleteTarget(res)}>
                  <Trash2 className="mr-1 h-3 w-3" /> Delete
                </Button>
              </div>
            </motion.div>
          ))}
        </motion.div>
      )}

      <ResidentFormDialog open={formOpen} onOpenChange={(o) => { setFormOpen(o); if (!o) setTick((t) => t + 1); }} resident={editResident} />

      <AlertDialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Resident</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete <strong>{deleteTarget?.first_name} {deleteTarget?.last_name}</strong>? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default ResidentsPage;

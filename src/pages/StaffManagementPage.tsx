import { useState } from "react";
import { motion } from "framer-motion";
import { Plus, Pencil, UserCog, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { localDb } from "@/lib/localDb";

type UserRecord = { id: string; full_name: string | null; email: string | null; contact_number: string | null; role: string };

const roleBadgeVariant = (role: string) => {
  switch (role) { case "admin": return "destructive"; case "staff": return "default"; default: return "secondary"; }
};

const StaffManagementPage = () => {
  const [search, setSearch] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [editUser, setEditUser] = useState<UserRecord | null>(null);
  const [roleUser, setRoleUser] = useState<UserRecord | null>(null);
  const [newEmail, setNewEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newName, setNewName] = useState("");
  const [newRole, setNewRole] = useState("staff");
  const [editName, setEditName] = useState("");
  const [editContact, setEditContact] = useState("");
  const [selectedRole, setSelectedRole] = useState("");
  const [tick, setTick] = useState(0);

  void tick;
  const rawUsers = localDb.getAll('users');
  const users: UserRecord[] = rawUsers.map((u: any) => ({
    id: u.id, full_name: u.full_name, email: u.email, contact_number: u.contact_number || null, role: u.role,
  }));

  const handleCreate = () => {
    if (!newEmail || !newPassword) return;
    const existing = rawUsers.find((u: any) => u.email === newEmail);
    if (existing) { toast.error("User with this email already exists"); return; }
    const id = crypto.randomUUID?.() ?? Math.random().toString(36).slice(2);
    localDb.insert('users', { id, email: newEmail, password: newPassword, full_name: newName, role: newRole });
    localDb.insert('profiles', { id, email: newEmail, full_name: newName, avatar_url: null, contact_number: null, birthdate: null, birthplace: null, gender: null, civil_status: null });
    toast.success("User created successfully");
    setCreateOpen(false);
    setNewEmail(""); setNewPassword(""); setNewName(""); setNewRole("staff");
    setTick((t) => t + 1);
  };

  const handleUpdateProfile = () => {
    if (!editUser) return;
    // Update in users table
    const allUsers = localDb.getAll('users');
    const idx = allUsers.findIndex((u: any) => u.id === editUser.id);
    if (idx >= 0) {
      allUsers[idx] = { ...allUsers[idx], full_name: editName, contact_number: editContact };
      localStorage.setItem('db_users', JSON.stringify(allUsers));
    }
    localDb.update('profiles', editUser.id, { full_name: editName, contact_number: editContact });
    toast.success("Profile updated");
    setEditUser(null);
    setTick((t) => t + 1);
  };

  const handleUpdateRole = () => {
    if (!roleUser) return;
    const allUsers = localDb.getAll('users');
    const idx = allUsers.findIndex((u: any) => u.id === roleUser.id);
    if (idx >= 0) {
      allUsers[idx] = { ...allUsers[idx], role: selectedRole };
      localStorage.setItem('db_users', JSON.stringify(allUsers));
    }
    toast.success("Role updated");
    setRoleUser(null);
    setTick((t) => t + 1);
  };

  const filtered = users.filter((u) =>
    (u.full_name?.toLowerCase().includes(search.toLowerCase()) ?? false) ||
    (u.email?.toLowerCase().includes(search.toLowerCase()) ?? false)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div><h1 className="text-2xl font-bold">Staff Management</h1><p className="text-sm text-muted-foreground">Add, edit, and assign roles to users</p></div>
        <Button onClick={() => setCreateOpen(true)}><Plus className="h-4 w-4 mr-2" /> Add User</Button>
      </div>

      <div className="relative max-w-sm"><Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" /><Input placeholder="Search users..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" /></div>

      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="rounded-xl border border-border bg-card">
        <Table>
          <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Email</TableHead><TableHead>Role</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow><TableCell colSpan={4} className="text-center text-muted-foreground py-8">No users found</TableCell></TableRow>
            ) : (
              filtered.map((u) => (
                <TableRow key={u.id}>
                  <TableCell className="font-medium">{u.full_name || "—"}</TableCell>
                  <TableCell>{u.email || "—"}</TableCell>
                  <TableCell><Badge variant={roleBadgeVariant(u.role)} className="capitalize">{u.role}</Badge></TableCell>
                  <TableCell className="text-right space-x-1">
                    <Button variant="ghost" size="icon" onClick={() => { setEditUser(u); setEditName(u.full_name || ""); setEditContact(u.contact_number || ""); }}><Pencil className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon" onClick={() => { setRoleUser(u); setSelectedRole(u.role); }}><UserCog className="h-4 w-4" /></Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </motion.div>

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Add New User</DialogTitle><DialogDescription>Create a new staff or admin account</DialogDescription></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2"><Label>Full Name</Label><Input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Juan Dela Cruz" /></div>
            <div className="space-y-2"><Label>Email</Label><Input type="email" value={newEmail} onChange={(e) => setNewEmail(e.target.value)} placeholder="juan@example.com" /></div>
            <div className="space-y-2"><Label>Password</Label><Input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="Min 6 characters" /></div>
            <div className="space-y-2"><Label>Role</Label><Select value={newRole} onValueChange={setNewRole}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="admin">Admin</SelectItem><SelectItem value="staff">Staff</SelectItem><SelectItem value="resident">Resident</SelectItem></SelectContent></Select></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button onClick={handleCreate} disabled={!newEmail || !newPassword}>Create User</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!editUser} onOpenChange={(open) => !open && setEditUser(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Edit User Profile</DialogTitle><DialogDescription>Update name and contact info for {editUser?.email}</DialogDescription></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2"><Label>Full Name</Label><Input value={editName} onChange={(e) => setEditName(e.target.value)} /></div>
            <div className="space-y-2"><Label>Contact Number</Label><Input value={editContact} onChange={(e) => setEditContact(e.target.value)} placeholder="09XX-XXX-XXXX" /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditUser(null)}>Cancel</Button>
            <Button onClick={handleUpdateProfile}>Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!roleUser} onOpenChange={(open) => !open && setRoleUser(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Change User Role</DialogTitle><DialogDescription>Assign a new role to {roleUser?.full_name || roleUser?.email}</DialogDescription></DialogHeader>
          <div className="space-y-2"><Label>Role</Label><Select value={selectedRole} onValueChange={setSelectedRole}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="admin">Admin</SelectItem><SelectItem value="staff">Staff</SelectItem><SelectItem value="resident">Resident</SelectItem></SelectContent></Select></div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRoleUser(null)}>Cancel</Button>
            <Button onClick={handleUpdateRole}>Update Role</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default StaffManagementPage;

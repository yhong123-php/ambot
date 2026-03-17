import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { useAuth } from "@/hooks/useAuth";
import { localDb } from "@/lib/localDb";
import { toast } from "sonner";
import { User, Lock, MapPin, CalendarIcon } from "lucide-react";
import { format, differenceInYears } from "date-fns";
import { cn } from "@/lib/utils";

const ProfilePage = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [profile, setProfile] = useState({
    full_name: "", email: "", contact_number: "", avatar_url: "",
    birthdate: null as Date | null, birthplace: "", gender: "", civil_status: "",
  });
  const [residentInfo, setResidentInfo] = useState<any>(null);
  const [passwords, setPasswords] = useState({ newPassword: "", confirmPassword: "" });

  useEffect(() => {
    if (!user) return;
    const p = localDb.query('profiles', { id: user.id })[0];
    if (p) {
      setProfile({
        full_name: p.full_name || "", email: p.email || user.email || "",
        contact_number: p.contact_number || "", avatar_url: p.avatar_url || "",
        birthdate: p.birthdate ? new Date(p.birthdate) : null,
        birthplace: p.birthplace || "", gender: p.gender || "", civil_status: p.civil_status || "",
      });
    }
    const r = localDb.query('residents', { user_id: user.id })[0];
    if (r) setResidentInfo(r);
  }, [user]);

  const handleSaveProfile = () => {
    if (!user) return;
    setLoading(true);
    localDb.update('profiles', user.id, {
      full_name: profile.full_name, contact_number: profile.contact_number, avatar_url: profile.avatar_url,
      birthdate: profile.birthdate ? format(profile.birthdate, "yyyy-MM-dd") : null,
      birthplace: profile.birthplace, gender: profile.gender, civil_status: profile.civil_status,
    });
    // Also update user record
    const allUsers = localDb.getAll('users');
    const idx = allUsers.findIndex((u: any) => u.id === user.id);
    if (idx >= 0) {
      allUsers[idx] = { ...allUsers[idx], full_name: profile.full_name };
      localStorage.setItem('db_users', JSON.stringify(allUsers));
    }
    setLoading(false);
    toast.success("Profile updated successfully");
  };

  const handleChangePassword = () => {
    if (passwords.newPassword !== passwords.confirmPassword) { toast.error("Passwords do not match"); return; }
    if (passwords.newPassword.length < 6) { toast.error("Password must be at least 6 characters"); return; }
    if (!user) return;
    const allUsers = localDb.getAll('users');
    const idx = allUsers.findIndex((u: any) => u.id === user.id);
    if (idx >= 0) {
      allUsers[idx] = { ...allUsers[idx], password: passwords.newPassword };
      localStorage.setItem('db_users', JSON.stringify(allUsers));
    }
    toast.success("Password updated successfully");
    setPasswords({ newPassword: "", confirmPassword: "" });
  };

  const age = profile.birthdate ? differenceInYears(new Date(), profile.birthdate) : null;
  const initials = profile.full_name
    ? profile.full_name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
    : profile.email?.slice(0, 2).toUpperCase() ?? "U";

  return (
    <div className="space-y-6 max-w-2xl">
      <div><h1 className="text-2xl font-bold">My Profile</h1><p className="text-sm text-muted-foreground">Manage your personal information</p></div>

      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="rounded-xl border border-border bg-card p-6 space-y-6">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary text-lg font-bold text-primary-foreground">{initials}</div>
          <div>
            <p className="font-semibold">{profile.full_name || "Your Name"}</p>
            <p className="text-sm text-muted-foreground">{profile.email}</p>
            {age !== null && <p className="text-xs text-muted-foreground">{age} years old</p>}
          </div>
        </div>

        <Separator />

        <div>
          <h3 className="text-sm font-semibold mb-4 flex items-center gap-2"><User className="h-4 w-4" /> Personal Information</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2"><Label>Full Name</Label><Input value={profile.full_name} onChange={(e) => setProfile({ ...profile, full_name: e.target.value })} placeholder="Enter your full name" /></div>
            <div className="space-y-2"><Label>Email</Label><Input value={profile.email} disabled className="opacity-60" /></div>
            <div className="space-y-2"><Label>Contact Number</Label><Input value={profile.contact_number} onChange={(e) => setProfile({ ...profile, contact_number: e.target.value })} placeholder="Enter contact number" /></div>
            <div className="space-y-2">
              <Label>Birthdate</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className={cn("w-full justify-start text-left font-normal", !profile.birthdate && "text-muted-foreground")}>
                    <CalendarIcon className="mr-2 h-4 w-4" />{profile.birthdate ? format(profile.birthdate, "PPP") : "Pick your birthdate"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar mode="single" selected={profile.birthdate ?? undefined} onSelect={(date) => setProfile({ ...profile, birthdate: date ?? null })} disabled={(date) => date > new Date() || date < new Date("1900-01-01")} initialFocus className={cn("p-3 pointer-events-auto")} captionLayout="dropdown-buttons" fromYear={1920} toYear={new Date().getFullYear()} />
                </PopoverContent>
              </Popover>
            </div>
            <div className="space-y-2"><Label>Birthplace</Label><Input value={profile.birthplace} onChange={(e) => setProfile({ ...profile, birthplace: e.target.value })} placeholder="Enter birthplace" /></div>
            <div className="space-y-2"><Label>Gender</Label><Select value={profile.gender} onValueChange={(v) => setProfile({ ...profile, gender: v })}><SelectTrigger><SelectValue placeholder="Select gender" /></SelectTrigger><SelectContent><SelectItem value="Male">Male</SelectItem><SelectItem value="Female">Female</SelectItem></SelectContent></Select></div>
            <div className="space-y-2"><Label>Civil Status</Label><Select value={profile.civil_status} onValueChange={(v) => setProfile({ ...profile, civil_status: v })}><SelectTrigger><SelectValue placeholder="Select civil status" /></SelectTrigger><SelectContent><SelectItem value="Single">Single</SelectItem><SelectItem value="Married">Married</SelectItem><SelectItem value="Widowed">Widowed</SelectItem><SelectItem value="Separated">Separated</SelectItem></SelectContent></Select></div>
            <div className="space-y-2"><Label>Avatar URL</Label><Input value={profile.avatar_url} onChange={(e) => setProfile({ ...profile, avatar_url: e.target.value })} placeholder="https://example.com/avatar.jpg" /></div>
          </div>
        </div>

        {residentInfo && (
          <>
            <Separator />
            <div>
              <h3 className="text-sm font-semibold mb-4 flex items-center gap-2"><MapPin className="h-4 w-4" /> Resident Information</h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2"><Label>Resident ID</Label><Input value={`ID-${String(residentInfo.resident_id_number).padStart(4, "0")}`} disabled className="opacity-60" /></div>
                <div className="space-y-2"><Label>Purok / Street</Label><Input value={residentInfo.purok || "Not assigned"} disabled className="opacity-60" /></div>
                <div className="space-y-2"><Label>Household Number</Label><Input value={residentInfo.household_id || "Not assigned"} disabled className="opacity-60" /></div>
                <div className="space-y-2"><Label>Address</Label><Input value={residentInfo.address} disabled className="opacity-60" /></div>
              </div>
            </div>
          </>
        )}

        <Button onClick={handleSaveProfile} disabled={loading}>{loading ? "Saving..." : "Save Profile"}</Button>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="rounded-xl border border-border bg-card p-6 space-y-6">
        <h3 className="text-sm font-semibold flex items-center gap-2"><Lock className="h-4 w-4" /> Change Password</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2"><Label>New Password</Label><Input type="password" value={passwords.newPassword} onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })} placeholder="••••••••" /></div>
          <div className="space-y-2"><Label>Confirm Password</Label><Input type="password" value={passwords.confirmPassword} onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })} placeholder="••••••••" /></div>
        </div>
        <Button variant="outline" onClick={handleChangePassword}>Update Password</Button>
      </motion.div>
    </div>
  );
};

export default ProfilePage;

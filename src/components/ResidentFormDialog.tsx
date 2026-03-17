import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { localDb } from "@/lib/localDb";
import { useAuth } from "@/hooks/useAuth";

type Resident = {
  id: string;
  first_name: string;
  last_name: string;
  address: string;
  contact_number: string | null;
  email: string | null;
  household_id: string | null;
  purok: string | null;
  verified: boolean;
};

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  resident?: Resident | null;
};

const ResidentFormDialog = ({ open, onOpenChange, resident }: Props) => {
  const { user } = useAuth();
  const isEditing = !!resident;

  const [form, setForm] = useState({
    first_name: "", last_name: "", address: "", contact_number: "", email: "", household_id: "", purok: "", verified: false,
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (resident) {
      setForm({
        first_name: resident.first_name, last_name: resident.last_name, address: resident.address,
        contact_number: resident.contact_number ?? "", email: resident.email ?? "",
        household_id: resident.household_id ?? "", purok: resident.purok ?? "", verified: resident.verified,
      });
    } else {
      setForm({ first_name: "", last_name: "", address: "", contact_number: "", email: "", household_id: "", purok: "", verified: false });
    }
  }, [resident, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.first_name || !form.last_name || !form.address) {
      toast.error("First name, last name, and address are required.");
      return;
    }
    setSaving(true);
    const payload = {
      first_name: form.first_name, last_name: form.last_name, address: form.address,
      contact_number: form.contact_number || null, email: form.email || null,
      household_id: form.household_id || null, purok: form.purok || null, verified: form.verified,
    };

    if (isEditing && resident) {
      localDb.update('residents', resident.id, payload);
    } else {
      localDb.insert('residents', {
        ...payload,
        user_id: user!.id,
        resident_id_number: localDb.getNextId('residents', 'resident_id_number'),
      });
    }

    setSaving(false);
    toast.success(isEditing ? "Resident updated." : "Resident added.");
    onOpenChange(false);
  };

  const field = (label: string, key: keyof typeof form, placeholder: string, required = false) => (
    <div className="space-y-1.5">
      <Label htmlFor={key}>{label}{required && " *"}</Label>
      <Input id={key} placeholder={placeholder} value={form[key] as string} onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))} />
    </div>
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit Resident" : "Add Resident"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            {field("First Name", "first_name", "Juan", true)}
            {field("Last Name", "last_name", "Dela Cruz", true)}
          </div>
          {field("Address", "address", "123 Purok 1, Brgy. San Jose", true)}
          <div className="grid grid-cols-2 gap-3">
            {field("Purok / Street", "purok", "Purok 1")}
            {field("Household ID", "household_id", "H-001")}
          </div>
          <div className="grid grid-cols-2 gap-3">
            {field("Contact Number", "contact_number", "09171234567")}
            {field("Email", "email", "juan@email.com")}
          </div>
          <div className="flex items-center gap-3">
            <Switch id="verified" checked={form.verified} onCheckedChange={(v) => setForm((f) => ({ ...f, verified: v }))} />
            <Label htmlFor="verified">Verified</Label>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={saving}>{saving ? "Saving…" : isEditing ? "Update" : "Add Resident"}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default ResidentFormDialog;

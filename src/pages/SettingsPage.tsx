import { motion } from "framer-motion";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

const SettingsPage = () => (
  <div className="space-y-6 max-w-2xl">
    <div>
      <h1 className="text-2xl font-bold">Settings</h1>
      <p className="text-sm text-muted-foreground">System configuration and preferences</p>
    </div>

    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="rounded-xl border border-border bg-card p-6 space-y-6">
      <div>
        <h3 className="text-sm font-semibold mb-4">Barangay Information</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label>Barangay Name</Label>
            <Input defaultValue="Barangay San Jose" />
          </div>
          <div className="space-y-2">
            <Label>Municipality</Label>
            <Input defaultValue="City of Manila" />
          </div>
          <div className="space-y-2">
            <Label>Captain</Label>
            <Input defaultValue="Hon. Ricardo Santos" />
          </div>
          <div className="space-y-2">
            <Label>Contact Number</Label>
            <Input defaultValue="(02) 8123-4567" />
          </div>
        </div>
      </div>

      <Separator />

      <div>
        <h3 className="text-sm font-semibold mb-4">System Preferences</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label>Default Processing Days</Label>
            <Input type="number" defaultValue="3" />
          </div>
          <div className="space-y-2">
            <Label>Auto-close After (days)</Label>
            <Input type="number" defaultValue="30" />
          </div>
        </div>
      </div>

      <Button>Save Changes</Button>
    </motion.div>
  </div>
);

export default SettingsPage;

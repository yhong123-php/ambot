import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type StatusBadgeProps = {
  status: string;
  className?: string;
};

const statusStyles: Record<string, string> = {
  Pending: "bg-warning/15 text-warning border-warning/30",
  Approved: "bg-info/15 text-info border-info/30",
  "In Progress": "bg-info/15 text-info border-info/30",
  Completed: "bg-success/15 text-success border-success/30",
  Rejected: "bg-destructive/15 text-destructive border-destructive/30",
  Cancelled: "bg-muted text-muted-foreground border-border",
  Filed: "bg-warning/15 text-warning border-warning/30",
  "Under Review": "bg-info/15 text-info border-info/30",
  Resolved: "bg-success/15 text-success border-success/30",
  Dismissed: "bg-muted text-muted-foreground border-border",
};

const StatusBadge = ({ status, className }: StatusBadgeProps) => (
  <Badge
    variant="outline"
    className={cn("text-[11px] font-semibold", statusStyles[status] || "", className)}
  >
    {status}
  </Badge>
);

export default StatusBadge;

import { cn } from "@/lib/utils";

interface StatusBadgeProps {
  status: "Pending" | "Resolved" | "Rejected" | "In Progress";
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const getStatusClass = (status: string) => {
    switch (status) {
      case "Pending":
        return "status-badge-pending";
      case "In Progress":
        return "status-badge-in-progress";
      case "Resolved":
        return "status-badge-resolved";
      case "Rejected":
        return "status-badge-rejected";
      default:
        return "bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))] border-[hsl(var(--border))]";
    }
  };

  return (
    <span className={cn("status-badge", getStatusClass(status), className)}>
      {status}
    </span>
  );
}

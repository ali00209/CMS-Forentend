import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/ui/status-badge";
import type { Complaint } from "@/lib/types";
import { formatDistanceToNow } from "date-fns";
import { Eye, MessageCircle } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

interface ComplaintCardProps {
  complaint: Complaint;
}

export function ComplaintCard({ complaint }: ComplaintCardProps) {
  return (
    <Card className="card-hover bg-[hsl(var(--card))] text-[hsl(var(--foreground))] border-[hsl(var(--border))]">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-lg text-[hsl(var(--foreground))]">
              {complaint.fullName}
            </CardTitle>
            <p className="text-sm text-[hsl(var(--muted-foreground))] mt-1">
              {complaint.trackingNum}
            </p>
          </div>
          <StatusBadge status={complaint.status} />
        </div>
      </CardHeader>

      <CardContent>
        <div className="space-y-3">
          <div>
            <p className="text-sm font-medium text-[hsl(var(--foreground))]">
              Model: {complaint.model}
            </p>
            <p className="text-sm text-[hsl(var(--muted-foreground))]">
              SN: {complaint.snNum}
            </p>
          </div>

          {complaint.details && (
            <p className="text-sm text-[hsl(var(--muted-foreground))] line-clamp-2">
              {complaint.details}
            </p>
          )}

          <div className="flex items-center justify-between pt-2">
            <div className="flex items-center space-x-4 text-xs text-[hsl(var(--muted-foreground))]">
              <span>{complaint.departmentName}</span>
              <span>
                {formatDistanceToNow(new Date(complaint.createdAt), {
                  addSuffix: true,
                })}
              </span>
            </div>

            <div className="flex items-center space-x-2">
              {complaint.messages && complaint.messages.length > 0 && (
                <Badge variant="secondary" className="text-xs">
                  <MessageCircle className="w-3 h-3 mr-1" />
                  {complaint.messages.length}
                </Badge>
              )}

              <Link href={`/complaints/${complaint.trackingNum}`}>
                <Button variant="outline" size="sm" className="btn-hover">
                  <Eye className="w-4 h-4 mr-1" />
                  View
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

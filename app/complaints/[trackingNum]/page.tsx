"use client";

import { ComplaintDetail } from "@/components/complaints/complaint-detail";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

interface ComplaintDetailPageProps {
  params: {
    trackingNum: string;
  };
}

export default function ComplaintDetailPage({
  params,
}: ComplaintDetailPageProps) {
  // Check if trackingNum exists
  if (!params.trackingNum) {
    return (
      <div className="space-y-6">
        <div className="text-center py-12">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Invalid Request
          </h1>
          <p className="text-muted-foreground mb-4">
            No tracking number provided.
          </p>
          <Link href="/complaints">
            <Button>
              <ArrowLeft className="w-4 h-4 mr-1" />
              Back to Complaints
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-4">
        <Link href="/complaints">
          <Button variant="outline" size="sm">
            <ArrowLeft className="w-4 h-4 mr-1" />
            Back to Complaints
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-[hsl(var(--foreground))]">
            Complaint Details
          </h1>
          <p className="text-[hsl(var(--muted-foreground))]">
            View and manage complaint information
          </p>
        </div>
      </div>

      <ComplaintDetail trackingNum={params.trackingNum} />
    </div>
  );
}

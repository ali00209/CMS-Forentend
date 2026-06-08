"use client";

import { ComplaintForm } from "@/components/complaints/complaint-form";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

export default function NewComplaintPage() {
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
            New Complaint
          </h1>
          <p className="text-muted-foreground">
            Submit a new complaint for review
          </p>
        </div>
      </div>

      <ComplaintForm />
    </div>
  );
}

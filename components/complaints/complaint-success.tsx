"use client";

import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle, ArrowRight, Copy } from "lucide-react";
import Link from "next/link";
import { useToast } from "@/hooks/use-toast";

interface ComplaintSuccessProps {
  trackingNumber?: string;
  onContinue?: () => void;
}

export function ComplaintSuccess({
  trackingNumber,
  onContinue,
}: ComplaintSuccessProps) {
  const [countdown, setCountdown] = useState(5);
  const { toast } = useToast();

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    } else if (onContinue) {
      onContinue();
    }
  }, [countdown, onContinue]);

  const copyTrackingNumber = () => {
    if (trackingNumber) {
      navigator.clipboard.writeText(trackingNumber);
      toast({
        title: "Copied!",
        description: "Tracking number copied to clipboard",
      });
    }
  };

  return (
    <div className="min-h-[400px] flex items-center justify-center">
      <Card className="w-full max-w-md">
        <CardContent className="pt-6">
          <div className="text-center">
            <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100 dark:bg-green-900/20 mb-4">
              <CheckCircle className="h-6 w-6 text-green-600 dark:text-green-400" />
            </div>

            <h2 className="text-xl font-bold text-[hsl(var(--foreground))] mb-2">
              Complaint Submitted Successfully!
            </h2>
            <p className="text-sm text-muted-foreground mb-6">
              Your complaint has been received and is being processed.
            </p>

            {trackingNumber && (
              <div className="bg-[hsl(var(--muted))] dark:bg-[hsl(var(--muted)/0.2)] p-4 rounded-lg mb-6">
                <p className="text-sm text-muted-foreground mb-2">
                  Tracking Number:
                </p>
                <div className="flex items-center justify-center space-x-2">
                  <code className="bg-[hsl(var(--background))] px-3 py-1 rounded border font-mono text-sm">
                    {trackingNumber}
                  </code>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={copyTrackingNumber}
                  >
                    <Copy className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            )}

            <div className="space-y-3">
              <Link href="/complaints">
                <Button className="w-full">
                  View All Complaints
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>

              <Link href="/complaints/new">
                <Button variant="outline" className="w-full">
                  Submit Another Complaint
                </Button>
              </Link>
            </div>

            {countdown > 0 && (
              <p className="text-xs text-muted-foreground mt-4">
                Redirecting in {countdown} second{countdown > 1 ? "s" : ""}...
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ComplaintCard } from "@/components/complaints/complaint-card";
import { apiClient } from "@/lib/api";
import { Search, Filter, RefreshCw } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import Link from "next/link";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

export default function ComplaintsPage() {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const { user } = useAuth();

  const {
    data: complaintsData,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["complaints", user?.id],
    queryFn: () => apiClient.getComplaints(),
    retry: (failureCount, error) => {
      // Don't retry if it's a "no complains found" error
      if (error?.message?.includes("no complains found")) {
        return false;
      }
      return failureCount < 1;
    },
    // Refetch data every 30 seconds to keep it fresh
    refetchInterval: 30000,
    // Refetch when window regains focus
    refetchOnWindowFocus: true,
    enabled: !!user,
  });

  // Add manual refresh functionality
  const handleRefresh = () => {
    refetch();
    toast({
      title: "Refreshed",
      description: "Complaints data has been updated",
    });
  };

  // Handle both successful empty response and error cases
  const complaints = complaintsData?.complains || [];
  const isNoComplaints =
    error?.message?.includes("no complains found") || complaints.length === 0;

  const filteredComplaints = complaints.filter((complaint) => {
    const matchesSearch =
      complaint.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      complaint.trackingNum.toLowerCase().includes(searchTerm.toLowerCase()) ||
      complaint.email.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === "all" || complaint.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Complaints</h1>
          <p className="text-muted-foreground">
            Manage and track all complaints
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            onClick={handleRefresh}
            disabled={isLoading}
          >
            <RefreshCw
              className={`w-4 h-4 mr-2 ${isLoading ? "animate-spin" : ""}`}
            />
            Refresh
          </Button>
          {user?.role === "user" && (
            <Link href="/complaints/new">
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                New Complaint
              </Button>
            </Link>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search complaints..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Status Filter */}
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-48">
            <Filter className="h-4 w-4 mr-2" />
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="Pending">Pending</SelectItem>
            <SelectItem value="In Progress">In Progress</SelectItem>
            <SelectItem value="Resolved">Resolved</SelectItem>
            <SelectItem value="Rejected">Rejected</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Results */}
      {isNoComplaints ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground">
            {user?.role === "user"
              ? "You haven't submitted any complaints yet"
              : "No complaints found"}
          </p>
          {user?.role === "user" && (
            <Link href="/complaints/new" className="mt-4 inline-block">
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Submit Your First Complaint
              </Button>
            </Link>
          )}
        </div>
      ) : filteredComplaints.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground">
            No complaints match your search criteria
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredComplaints.map((complaint) => (
            <ComplaintCard key={complaint.id} complaint={complaint} />
          ))}
        </div>
      )}
    </div>
  );
}

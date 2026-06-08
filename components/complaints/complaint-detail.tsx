"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiClient } from "@/lib/api";
import { useAuthStore } from "@/lib/auth-store";
import { formatDistanceToNow } from "date-fns";
import { Download, Trash2, MessageCircle } from "lucide-react";
import { FloatingChatWidget } from "./floating-chat-widget";
import { ChatTriggerButton } from "./chat-trigger-button";

interface ComplaintDetailProps {
  trackingNum: string;
}

export function ComplaintDetail({ trackingNum }: ComplaintDetailProps) {
  const [statusUpdate, setStatusUpdate] = useState("");
  const [isChatOpen, setIsChatOpen] = useState(false);
  const { toast } = useToast();
  const { user } = useAuthStore();
  const queryClient = useQueryClient();

  const { data: complaint, isLoading } = useQuery({
    queryKey: ["complaint", trackingNum],
    queryFn: () => apiClient.getComplaint(trackingNum),
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({
      complaintId,
      status,
    }: {
      complaintId: number;
      status: string;
    }) => apiClient.updateComplaintStatus(complaintId, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["complaint", trackingNum] });
      queryClient.invalidateQueries({ queryKey: ["complaints", user?.id] });
      queryClient.invalidateQueries({
        queryKey: ["sidebar-complaints", user?.id],
      });
      queryClient.invalidateQueries({ queryKey: ["reports", user?.id] });
      toast({
        title: "Success",
        description: "Status updated successfully",
      });
      setStatusUpdate(""); // Reset the select after successful update
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const deleteComplaintMutation = useMutation({
    mutationFn: (complaintId: number) => apiClient.deleteComplaint(complaintId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["complaints", user?.id] });
      queryClient.invalidateQueries({
        queryKey: ["sidebar-complaints", user?.id],
      });
      queryClient.invalidateQueries({ queryKey: ["reports", user?.id] });
      toast({
        title: "Success",
        description: "Complaint deleted successfully",
      });
      // Redirect to complaints list after deletion
      window.location.href = "/complaints";
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const canUpdateStatus = user?.role === "superAdmin" || user?.role === "admin";
  const canDelete = user?.role === "superAdmin";

  const handleStatusUpdate = () => {
    if (statusUpdate && complaint) {
      console.log(
        "Updating complaint:",
        complaint.id,
        "to status:",
        statusUpdate
      );
      updateStatusMutation.mutate({
        complaintId: complaint.id,
        status: statusUpdate,
      });
    }
  };

  const handleDelete = () => {
    if (
      complaint &&
      window.confirm(
        "Are you sure you want to delete this complaint? This action cannot be undone."
      )
    ) {
      deleteComplaintMutation.mutate(complaint.id);
    }
  };

  // Calculate unread messages (mock logic - you'd implement this based on your backend)
  const unreadCount =
    complaint?.messages?.filter((m) => m.senderId !== user?.id).length || 0;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!complaint) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Complaint not found</p>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-6">
        {/* Complaint Details */}
        <Card className="bg-[hsl(var(--card))] text-[hsl(var(--foreground))]">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div>
                <CardTitle className="text-2xl">{complaint.fullName}</CardTitle>
                <p className="text-sm text-[hsl(var(--muted-foreground))] mt-1">
                  Tracking: {complaint.trackingNum} | ID: {complaint.id}
                </p>
              </div>
              <div className="flex items-center space-x-2">
                <StatusBadge status={complaint.status} />
                {canDelete && (
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={handleDelete}
                    disabled={deleteComplaintMutation.isPending}
                  >
                    <Trash2 className="w-4 h-4 mr-1" />
                    {deleteComplaintMutation.isPending
                      ? "Deleting..."
                      : "Delete"}
                  </Button>
                )}
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h4 className="font-medium text-sm text-[hsl(var(--muted-foreground))]">
                  Contact Information
                </h4>
                <div className="mt-2 space-y-1 text-sm">
                  <p>Email: {complaint.email}</p>
                  <p>Phone: {complaint.phoneNum}</p>
                </div>
              </div>

              <div>
                <h4 className="font-medium text-sm text-[hsl(var(--muted-foreground))]">
                  Product Information
                </h4>
                <div className="mt-2 space-y-1 text-sm">
                  <p>Model: {complaint.model}</p>
                  <p>Serial Number: {complaint.snNum}</p>
                  <p>Department: {complaint.departmentName}</p>
                </div>
              </div>
            </div>

            {complaint.details && (
              <div>
                <h4 className="font-medium text-sm text-[hsl(var(--muted-foreground))]">
                  Details
                </h4>
                <p className="mt-2 text-sm bg-[hsl(var(--muted))] text-[hsl(var(--foreground))] p-3 rounded-md">
                  {complaint.details}
                </p>
              </div>
            )}

            {complaint.fileUrl && (
              <div>
                <h4 className="font-medium text-sm text-[hsl(var(--muted-foreground))]">
                  Attachment
                </h4>
                <div className="mt-2">
                  <Button variant="outline" size="sm" asChild>
                    <a
                      href={complaint.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Download className="w-4 h-4 mr-1" />
                      Download File
                    </a>
                  </Button>
                </div>
              </div>
            )}

            <div className="flex items-center justify-between pt-4 border-t border-[hsl(var(--border))] text-sm text-[hsl(var(--muted-foreground))]">
              <span>
                Created{" "}
                {formatDistanceToNow(new Date(complaint.createdAt), {
                  addSuffix: true,
                })}
              </span>
              <span>
                Updated{" "}
                {formatDistanceToNow(new Date(complaint.updatedAt), {
                  addSuffix: true,
                })}
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Status Update (Admin/SuperAdmin only) */}
        {canUpdateStatus && (
          <Card>
            <CardHeader>
              <CardTitle>Update Status</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center space-x-4">
                  <Select value={statusUpdate} onValueChange={setStatusUpdate}>
                    <SelectTrigger className="w-48">
                      <SelectValue
                        placeholder={`Current: ${complaint.status}`}
                      />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Pending">Pending</SelectItem>
                      <SelectItem value="In Progress">In Progress</SelectItem>
                      <SelectItem value="Resolved">Resolved</SelectItem>
                      <SelectItem value="Rejected">Rejected</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button
                    onClick={handleStatusUpdate}
                    disabled={
                      !statusUpdate ||
                      updateStatusMutation.isPending ||
                      statusUpdate === complaint.status
                    }
                  >
                    {updateStatusMutation.isPending
                      ? "Updating..."
                      : "Update Status"}
                  </Button>
                </div>

                {statusUpdate && statusUpdate !== complaint.status && (
                  <div className="text-sm text-[hsl(var(--muted-foreground))]">
                    Changing status from{" "}
                    <strong className="text-[hsl(var(--foreground))]">
                      {complaint.status}
                    </strong>{" "}
                    to{" "}
                    <strong className="text-[hsl(var(--foreground))]">
                      {statusUpdate}
                    </strong>
                  </div>
                )}

                {statusUpdate === complaint.status && statusUpdate && (
                  <div className="text-sm text-yellow-600">
                    Status is already set to <strong>{complaint.status}</strong>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Floating Chat Components */}
      {!isChatOpen && (
        <ChatTriggerButton
          complaint={complaint}
          onClick={() => setIsChatOpen(true)}
          unreadCount={unreadCount}
        />
      )}

      <FloatingChatWidget
        complaint={complaint}
        trackingNum={trackingNum}
        isOpen={isChatOpen}
        onToggle={() => setIsChatOpen(!isChatOpen)}
        onClose={() => setIsChatOpen(false)}
      />
    </>
  );
}

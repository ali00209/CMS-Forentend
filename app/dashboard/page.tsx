"use client";

import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { apiClient } from "@/lib/api";
import { useAuthStore } from "@/lib/auth-store";
import {
  BarChart3,
  Ticket,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Users,
  MessageSquare,
  Target,
  Plus,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import Link from "next/link";

export default function DashboardPage() {
  const { user } = useAuthStore();

  const { data: reportData, isLoading: reportLoading } = useQuery({
    queryKey: ["reports", user?.id],
    queryFn: () => apiClient.getReports(),
    // Enable for all authenticated users since backend handles role-based filtering
    enabled: !!user,
  });

  const { data: complaintsData, isLoading: complaintsLoading } = useQuery({
    queryKey: ["complaints", user?.id],
    queryFn: () => apiClient.getComplaints(),
    // Handle the case where no complaints are found (backend throws NotFoundException)
    retry: (failureCount, error) => {
      // Don't retry if it's a "no complains found" error
      if (error?.message?.includes("no complains found")) {
        return false;
      }
      return failureCount < 1;
    },
    // Add automatic refresh
    refetchInterval: 60000, // Refetch every minute
    refetchOnWindowFocus: true,
    enabled: !!user,
  });

  // Handle the case where complaintsData might be null due to "no complains found"
  const complaints = complaintsData?.complains || [];
  const totalTickets = reportData?.totalComplains ?? complaints.length;
  const pendingTickets =
    reportData?.pending ??
    complaints.filter((c) => c.status === "Pending").length;
  const inProgressTickets =
    reportData?.inProgress ??
    complaints.filter((c) => c.status === "In Progress").length;
  const resolvedTickets =
    reportData?.resolved ??
    complaints.filter((c) => c.status === "Resolved").length;
  const rejectedTickets =
    reportData?.rejected ??
    complaints.filter((c) => c.status === "Rejected").length;

  // Calculate resolution rate from real data
  const resolutionRate =
    totalTickets > 0 ? Math.round((resolvedTickets / totalTickets) * 100) : 0;

  const kpiData = [
    {
      title: "Active Tickets",
      value: totalTickets,
      icon: Ticket,
      color: "text-[hsl(var(--primary))]",
      bgColor: "bg-[hsl(var(--primary)/0.1)]",
    },
    {
      title: "Open Tickets",
      value: pendingTickets,
      icon: Clock,
      color: "text-[hsl(var(--status-pending))]",
      bgColor: "bg-[hsl(var(--status-pending-bg))]",
    },
    {
      title: "In Progress",
      value: inProgressTickets,
      icon: AlertCircle,
      color: "text-[hsl(var(--status-in-progress))]",
      bgColor: "bg-[hsl(var(--status-in-progress-bg))]",
    },
    {
      title: "Resolution Rate",
      value: `${resolutionRate}%`,
      icon: Target,
      color: "text-[hsl(var(--status-resolved))]",
      bgColor: "bg-[hsl(var(--status-resolved-bg))]",
    },
  ];

  const ticketStats = [
    {
      title: "Open",
      value: pendingTickets,
      icon: Clock,
      color: "text-[hsl(var(--status-pending))]",
      bgColor: "bg-[hsl(var(--status-pending-bg))]",
    },
    {
      title: "In Progress",
      value: inProgressTickets,
      icon: AlertCircle,
      color: "text-[hsl(var(--status-in-progress))]",
      bgColor: "bg-[hsl(var(--status-in-progress-bg))]",
    },
    {
      title: "Resolved",
      value: resolvedTickets,
      icon: CheckCircle,
      color: "text-[hsl(var(--status-resolved))]",
      bgColor: "bg-[hsl(var(--status-resolved-bg))]",
    },
    {
      title: "Closed",
      value: rejectedTickets,
      icon: XCircle,
      color: "text-[hsl(var(--status-rejected))]",
      bgColor: "bg-[hsl(var(--status-rejected-bg))]",
    },
  ];

  if (reportLoading || complaintsLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Good morning, {user?.username}! 👋
          </h1>
          <p className="text-muted-foreground">
            Here's what's happening with your support desk today.
          </p>
        </div>
        <div className="flex space-x-2">
          <Link href="/reports">
            <Button variant="outline" size="sm">
              <BarChart3 className="w-4 h-4 mr-2" />
              View Reports
            </Button>
          </Link>
          {user?.role === "user" && (
            <Link href="/complaints/new">
              <Button size="sm">
                <Plus className="w-4 h-4 mr-2" />
                New Ticket
              </Button>
            </Link>
          )}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {kpiData.map((kpi) => (
          <Card key={kpi.title} className="card-hover">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className={`p-2 rounded-lg ${kpi.bgColor}`}>
                  <kpi.icon
                    className={`h-6 w-6 ${kpi.color}`}
                    aria-hidden="true"
                  />
                </div>
              </div>
              <div className="mt-4">
                <p className="text-2xl font-bold text-[hsl(var(--foreground))]">
                  {kpi.value}
                </p>
                <p className="text-sm text-[hsl(var(--muted-foreground))]">
                  {kpi.title}
                </p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Ticket Status Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Ticket Summary */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Ticket Status Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {ticketStats.map((stat) => (
                <div key={stat.title} className="text-center">
                  <div
                    className={`inline-flex p-3 rounded-full ${stat.bgColor} mb-2`}
                  >
                    <stat.icon
                      className={`h-6 w-6 ${stat.color}`}
                      aria-hidden="true"
                    />
                  </div>
                  <p className="text-2xl font-bold text-[hsl(var(--foreground))]">
                    {stat.value}
                  </p>
                  <p className="text-sm text-[hsl(var(--muted-foreground))]">
                    {stat.title}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Performance Metrics */}
        <Card>
          <CardHeader>
            <CardTitle>Performance Metrics</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {[
              {
                label: "Resolution Rate",
                value: resolutionRate,
              },
              {
                label: "Open Tickets",
                value:
                  totalTickets > 0
                    ? Math.round((pendingTickets / totalTickets) * 100)
                    : 0,
              },
              {
                label: "In Progress",
                value:
                  totalTickets > 0
                    ? Math.round((inProgressTickets / totalTickets) * 100)
                    : 0,
              },
            ].map((metric) => (
              <div key={metric.label}>
                <div className="flex justify-between text-sm mb-2">
                  <span>{metric.label}</span>
                  <span>{metric.value}%</span>
                </div>
                <Progress value={metric.value} className="h-2" />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {user?.role === "user" && (
              <Link href="/complaints/new" aria-label="Create a new complaint">
                <Button variant="outline" className="h-20 flex-col w-full">
                  <Plus className="h-6 w-6 mb-2" />
                  <span className="text-sm">New Ticket</span>
                </Button>
              </Link>
            )}

            <Link href="/complaints" aria-label="View existing complaints">
              <Button variant="outline" className="h-20 flex-col w-full">
                <MessageSquare className="h-6 w-6 mb-2" />
                <span className="text-sm">View Tickets</span>
              </Button>
            </Link>

            {(user?.role === "superAdmin" || user?.role === "admin") && (
              <>
                <Link href="/users" aria-label="Manage users">
                  <Button variant="outline" className="h-20 flex-col w-full">
                    <Users className="h-6 w-6 mb-2" />
                    <span className="text-sm">Manage Team</span>
                  </Button>
                </Link>

                <Link href="/reports" aria-label="View reports">
                  <Button variant="outline" className="h-20 flex-col w-full">
                    <BarChart3 className="h-6 w-6 mb-2" />
                    <span className="text-sm">Analytics</span>
                  </Button>
                </Link>
              </>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Recent Tickets */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Recent Tickets</span>
            <Link href="/complaints" aria-label="View all complaints">
              <Button variant="outline" size="sm">
                View All
              </Button>
            </Link>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {complaints.length > 0 ? (
            <div className="space-y-4">
              {complaints.slice(0, 5).map((complaint) => (
                <Link
                  key={complaint.id}
                  href={`/complaints/${complaint.trackingNum}`}
                  className="block"
                >
                  <div className="flex items-center justify-between p-4 border border-[hsl(var(--border))] rounded-lg hover:bg-[hsl(var(--accent))] hover:text-[hsl(var(--  ))] transition-colors cursor-pointer">
                    <div className="flex items-center space-x-4">
                      <div className="flex-shrink-0">
                        <div className="h-10 w-10 rounded-full bg-[hsl(var(--muted))] flex items-center justify-center">
                          <Ticket className="h-5 w-5 text-[hsl(var(--muted-foreground))]" />
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-[hsl(var(--foreground))] truncate">
                          {complaint.fullName}
                        </p>
                        <p className="text-sm text-[hsl(var(--muted-foreground))] truncate">
                          {complaint.trackingNum} • {complaint.departmentName}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4">
                      <Badge
                        variant={
                          complaint.status === "Resolved"
                            ? "default"
                            : complaint.status === "In Progress"
                            ? "secondary"
                            : complaint.status === "Pending"
                            ? "outline"
                            : "destructive"
                        }
                      >
                        {complaint.status}
                      </Badge>
                      <span className="text-sm text-[hsl(var(--muted-foreground))]">
                        {formatDistanceToNow(new Date(complaint.createdAt), {
                          addSuffix: true,
                        })}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Ticket className="w-12 h-12 text-[hsl(var(--muted-foreground))] mx-auto mb-4" />
              <h3 className="text-lg font-medium text-[hsl(var(--foreground))] mb-2">
                No tickets yet
              </h3>
              <p className="text-[hsl(var(--muted-foreground))] mb-4">
                {user?.role === "user"
                  ? "Create your first support ticket to get started."
                  : "No tickets have been submitted yet."}
              </p>
              {user?.role === "user" && (
                <Link href="/complaints/new">
                  <Button>
                    <Plus className="w-4 h-4 mr-2" />
                    Create Ticket
                  </Button>
                </Link>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

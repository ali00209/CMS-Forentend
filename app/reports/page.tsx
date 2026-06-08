"use client";

import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { apiClient } from "@/lib/api";
import {
  BarChart3,
  TrendingUp,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";

export default function ReportsPage() {
  const { user } = useAuth();
  const { data: reportData, isLoading } = useQuery({
    queryKey: ["reports"],
    queryFn: () => apiClient.getReports(),
    // Enable for all authenticated users since backend handles role-based filtering
  });

  const { data: complaintsData } = useQuery({
    queryKey: ["complaints"],
    queryFn: () => apiClient.getComplaints(),
    retry: (failureCount, error) => {
      if (error?.message?.includes("no complains found")) {
        return false;
      }
      return failureCount < 1;
    },
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  const stats = [
    {
      title: "Total Complaints",
      value: reportData?.totalComplains || 0,
      icon: BarChart3,
      color: "text-[hsl(var(--primary))]",
      bgColor: "bg-[hsl(var(--primary)/0.1)]",
      change: "+12%",
      changeType: "increase" as const,
    },
    {
      title: "Pending",
      value: reportData?.pending || 0,
      icon: Clock,
      color: "text-[hsl(var(--status-pending))]",
      bgColor: "bg-[hsl(var(--status-pending-bg))]",
      change: "-5%",
      changeType: "decrease" as const,
    },
    {
      title: "In Progress",
      value: reportData?.inProgress || 0,
      icon: AlertCircle,
      color: "text-[hsl(var(--status-in-progress))]",
      bgColor: "bg-[hsl(var(--status-in-progress-bg))]",
      change: "+8%",
      changeType: "increase" as const,
    },
    {
      title: "Resolved",
      value: reportData?.resolved || 0,
      icon: CheckCircle,
      color: "text-[hsl(var(--status-resolved))]",
      bgColor: "bg-[hsl(var(--status-resolved-bg))]",
      change: "+15%",
      changeType: "increase" as const,
    },
    {
      title: "Rejected",
      value: reportData?.rejected || 0,
      icon: XCircle,
      color: "text-[hsl(var(--status-rejected))]",
      bgColor: "bg-[hsl(var(--status-rejected-bg))]",
      change: "-3%",
      changeType: "decrease" as const,
    },
  ];

  const resolutionRate = reportData?.totalComplains
    ? ((reportData.resolved / reportData.totalComplains) * 100).toFixed(1)
    : "0";

  const complaints = complaintsData?.complains || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[hsl(var(--foreground))]">
          Reports & Analytics
        </h1>
        <p className="text-muted-foreground">
          {user?.role === "superAdmin"
            ? "System-wide overview of complaint performance"
            : user?.role === "admin"
            ? "Department-specific overview of complaint performance"
            : "Your personal complaint overview"}
        </p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                  <stat.icon className={`h-6 w-6 ${stat.color}`} />
                </div>
                <div
                  className={`flex items-center text-sm ${
                    stat.changeType === "increase"
                      ? "text-green-600"
                      : "text-red-600"
                  }`}
                >
                  <TrendingUp className="h-4 w-4 mr-1" />
                  {stat.change}
                </div>
              </div>
              <div className="mt-4">
                <p className="text-2xl font-bold text-[hsl(var(--foreground))]">
                  {stat.value}
                </p>
                <p className="text-sm text-muted-foreground">{stat.title}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Additional Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Resolution Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center">
              <div className="text-4xl font-bold text-green-600 mb-2">
                {resolutionRate}%
              </div>
              <p className="text-muted-foreground">
                of complaints have been resolved
              </p>
              <div className="mt-4 bg-gray-200 rounded-full h-2">
                <div
                  className="bg-green-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${resolutionRate}%` }}
                ></div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Status Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[
                {
                  label: "Pending",
                  value: reportData?.pending || 0,
                  color: "bg-yellow-500",
                },
                {
                  label: "In Progress",
                  value: reportData?.inProgress || 0,
                  color: "bg-blue-500",
                },
                {
                  label: "Resolved",
                  value: reportData?.resolved || 0,
                  color: "bg-green-500",
                },
                {
                  label: "Rejected",
                  value: reportData?.rejected || 0,
                  color: "bg-red-500",
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between"
                >
                  <div className="flex items-center space-x-2">
                    <div className={`w-3 h-3 rounded-full ${item.color}`}></div>
                    <span className="text-sm">{item.label}</span>
                  </div>
                  <span className="text-sm font-medium">{item.value}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Complaints</CardTitle>
        </CardHeader>
        <CardContent>
          {complaints.length > 0 ? (
            <div className="space-y-4">
              {complaints.slice(0, 10).map((complaint) => (
                <div
                  key={complaint.id}
                  className="flex items-center justify-between p-3 border rounded-lg"
                >
                  <div className="flex items-center space-x-4">
                    <div>
                      <p className="font-medium text-sm">
                        {complaint.fullName}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {complaint.trackingNum}
                      </p>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {complaint.departmentName}
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span
                      className={`px-2 py-1 rounded-full text-xs ${
                        complaint.status === "Resolved"
                          ? "bg-green-100 text-green-800"
                          : complaint.status === "Pending"
                          ? "bg-yellow-100 text-yellow-800"
                          : complaint.status === "In Progress"
                          ? "bg-blue-100 text-blue-800"
                          : "bg-red-100 text-red-800"
                      }`}
                    >
                      {complaint.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-muted-foreground py-8">
              No complaints found
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

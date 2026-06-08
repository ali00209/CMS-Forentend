"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiClient } from "@/lib/api";
import { useForm } from "react-hook-form";
import { Plus, Building2, Trash2 } from "lucide-react";

interface CreateDepartmentForm {
  name: string;
  adminId: number;
}

export function DepartmentManagement() {
  const [showCreateForm, setShowCreateForm] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
  } = useForm<CreateDepartmentForm>();

  const { data: departmentsData, isLoading: departmentsLoading } = useQuery({
    queryKey: ["departments"],
    queryFn: () => apiClient.getDepartments(),
  });

  const { data: users, isLoading: usersLoading } = useQuery({
    queryKey: ["users"],
    queryFn: () => apiClient.getUsers(),
  });

  const createDepartmentMutation = useMutation({
    mutationFn: (data: CreateDepartmentForm) =>
      apiClient.createDepartment(data),
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Department created successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["departments"] });
      reset();
      setShowCreateForm(false);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const deleteDepartmentMutation = useMutation({
    mutationFn: (id: number) => apiClient.deleteDepartment(id),
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Department deleted successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["departments"] });
      setDeletingId(null);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
      setDeletingId(null);
    },
  });

  const onSubmit = (data: CreateDepartmentForm) => {
    // Ensure adminId is properly set
    if (!data.adminId) {
      toast({
        title: "Error",
        description: "Please select an administrator",
        variant: "destructive",
      });
      return;
    }

    createDepartmentMutation.mutate(data);
  };

  // Filter only admin users for department assignment
  const adminUsers = users?.filter((user) => user.role === "admin") || [];

  if (departmentsLoading || usersLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-[hsl(var(--foreground))]">
            Department Management
          </h2>
          <p className="text-muted-foreground">
            Manage departments and assign administrators
          </p>
        </div>
        <Button onClick={() => setShowCreateForm(!showCreateForm)}>
          <Plus className="w-4 h-4 mr-1" />
          Add Department
        </Button>
      </div>

      {/* Create Department Form */}
      {showCreateForm && (
        <Card>
          <CardHeader>
            <CardTitle>Create New Department</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <Label htmlFor="name">Department Name *</Label>
                <Input
                  id="name"
                  {...register("name", {
                    required: "Department name is required",
                  })}
                  className={errors.name ? "border-red-500" : ""}
                />
                {errors.name && (
                  <p className="text-sm text-red-500 mt-1">
                    {errors.name.message}
                  </p>
                )}
              </div>

              <div>
                <Label htmlFor="adminId">Assign Administrator *</Label>
                <Select
                  onValueChange={(value) =>
                    setValue("adminId", Number.parseInt(value))
                  }
                >
                  <SelectTrigger
                    className={errors.adminId ? "border-red-500" : ""}
                  >
                    <SelectValue placeholder="Select an administrator" />
                  </SelectTrigger>
                  <SelectContent>
                    {adminUsers.length > 0 ? (
                      adminUsers.map((admin) => (
                        <SelectItem key={admin.id} value={admin.id.toString()}>
                          {admin.username}
                        </SelectItem>
                      ))
                    ) : (
                      <SelectItem value="" disabled>
                        No admin users available
                      </SelectItem>
                    )}
                  </SelectContent>
                </Select>
                {errors.adminId && (
                  <p className="text-sm text-red-500 mt-1">
                    Administrator is required
                  </p>
                )}
                {adminUsers.length === 0 && (
                  <p className="text-sm text-muted-foreground mt-1">
                    Create admin users first to assign them to departments
                  </p>
                )}
              </div>

              <div className="flex space-x-2">
                <Button
                  type="submit"
                  disabled={createDepartmentMutation.isPending}
                >
                  {createDepartmentMutation.isPending
                    ? "Creating..."
                    : "Create Department"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowCreateForm(false)}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Departments List */}
      <Card>
        <CardHeader>
          <CardTitle>Departments</CardTitle>
        </CardHeader>
        <CardContent>
          {departmentsData?.departments &&
          departmentsData.departments.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {departmentsData.departments.map((department) => (
                <div
                  key={department.id}
                  className="card-hover flex flex-col justify-between p-4 border border-[hsl(var(--border))] rounded-lg bg-[hsl(var(--card))] text-[hsl(var(--foreground))] transition-colors min-h-[120px]"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 rounded-lg bg-[hsl(var(--primary)/0.1)]">
                      <Building2 className="h-5 w-5 text-[hsl(var(--primary))]" />
                    </div>
                    <div className="flex flex-col min-w-0 flex-1">
                      <h3 className="font-medium truncate max-w-[160px]">
                        {department.name}
                      </h3>
                      <span className="text-xs text-[hsl(var(--muted-foreground))] truncate">
                        Admin ID: {department.adminId}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 mt-auto justify-end">
                    <Button
                      variant="destructive"
                      size="sm"
                      className="btn-hover"
                      onClick={() => {
                        setDeletingId(department.id);
                        deleteDepartmentMutation.mutate(department.id);
                      }}
                      disabled={
                        deleteDepartmentMutation.isPending &&
                        deletingId === department.id
                      }
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-[hsl(var(--muted-foreground))] py-8">
              No departments found
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

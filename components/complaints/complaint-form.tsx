"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiClient } from "@/lib/api";
import type { CreateComplaintData } from "@/lib/types";
import { Upload } from "lucide-react";
import { useRouter } from "next/navigation";
import { ComplaintSuccess } from "./complaint-success";

export function ComplaintForm() {
  const [file, setFile] = useState<File | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const router = useRouter();

  // Add state for success
  const [isSuccess, setIsSuccess] = useState(false);
  const [trackingNumber, setTrackingNumber] = useState<string>("");

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    reset,
  } = useForm<CreateComplaintData>();

  const { data: departmentsData } = useQuery({
    queryKey: ["departments"],
    queryFn: () => apiClient.getDepartments(),
  });

  const createComplaintMutation = useMutation({
    mutationFn: (data: FormData) => apiClient.createComplaint(data),
    onSuccess: (response) => {
      // Extract tracking number from response if available
      const tracking = response?.trackingNum || response?.tracking_number || "";
      setTrackingNumber(tracking);
      setIsSuccess(true);

      toast({
        title: "Success",
        description: "Complaint submitted successfully",
      });

      // Invalidate all complaint-related queries to refresh data
      queryClient.invalidateQueries({ queryKey: ["complaints"] });
      queryClient.invalidateQueries({ queryKey: ["sidebar-complaints"] });
      queryClient.invalidateQueries({ queryKey: ["reports"] });

      // Reset form
      reset();
      setFile(null);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: CreateComplaintData) => {
    const formData = new FormData();

    // Ensure all required fields are properly formatted
    formData.append("fullName", data.fullName);
    formData.append("email", data.email);
    formData.append("phoneNum", data.phoneNum);
    formData.append("model", data.model);
    formData.append("snNum", data.snNum);
    formData.append("departmentId", data.departmentId.toString());

    if (data.details) {
      formData.append("details", data.details);
    }

    if (file) {
      formData.append("file", file);
    }

    createComplaintMutation.mutate(formData);
  };

  // Add success state handling
  if (isSuccess) {
    return (
      <ComplaintSuccess
        trackingNumber={trackingNumber}
        onContinue={() => {
          // Redirect to complaints page
          window.location.href = "/cms/complaints";
        }}
      />
    );
  }

  return (
    <Card className="max-w-2xl mx-auto bg-[hsl(var(--card))] text-[hsl(var(--foreground))]">
      <CardHeader>
        <CardTitle>Submit New Complaint</CardTitle>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="fullName">Full Name *</Label>
              <Input
                id="fullName"
                {...register("fullName", { required: "Full name is required" })}
                className={errors.fullName ? "border-red-500" : ""}
              />
              {errors.fullName && (
                <p className="text-sm text-red-500 mt-1">
                  {errors.fullName.message}
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="email">Email *</Label>
              <Input
                id="email"
                type="email"
                {...register("email", {
                  required: "Email is required",
                  pattern: {
                    value: /^\S+@\S+$/i,
                    message: "Invalid email address",
                  },
                })}
                className={errors.email ? "border-red-500" : ""}
              />
              {errors.email && (
                <p className="text-sm text-red-500 mt-1">
                  {errors.email.message}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="phoneNum">Phone Number *</Label>
              <Input
                id="phoneNum"
                type="tel"
                maxLength={11}
                minLength={11}
                pattern="[0-9]*"
                inputMode="numeric"
                {...register("phoneNum", {
                  required: "Phone number is required",
                })}
                className={errors.phoneNum ? "border-red-500" : ""}
              />
              {errors.phoneNum && (
                <p className="text-sm text-red-500 mt-1">
                  {errors.phoneNum.message}
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="model">Model *</Label>
              <Input
                id="model"
                {...register("model", { required: "Model is required" })}
                className={errors.model ? "border-red-500" : ""}
              />
              {errors.model && (
                <p className="text-sm text-red-500 mt-1">
                  {errors.model.message}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="snNum">Serial Number *</Label>
              <Input
                id="snNum"
                {...register("snNum", {
                  required: "Serial number is required",
                })}
                className={errors.snNum ? "border-red-500" : ""}
              />
              {errors.snNum && (
                <p className="text-sm text-red-500 mt-1">
                  {errors.snNum.message}
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="departmentId">Department *</Label>
              <Select
                onValueChange={(val) =>
                  setValue("departmentId", Number.parseInt(val))
                }
              >
                <SelectTrigger
                  className={errors.departmentId ? "border-red-500" : ""}
                >
                  <SelectValue placeholder="Select department" />
                </SelectTrigger>
                <SelectContent>
                  {departmentsData?.departments.map((dept) => (
                    <SelectItem key={dept.id} value={dept.id.toString()}>
                      {dept.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.departmentId && (
                <p className="text-sm text-red-500 mt-1">
                  Department is required
                </p>
              )}
            </div>
          </div>

          <div>
            <Label htmlFor="details">Details</Label>
            <Textarea
              id="details"
              {...register("details")}
              placeholder="Describe your issue in detail..."
              rows={4}
            />
          </div>

          <div>
            <Label htmlFor="file">Attachment</Label>
            <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-dashed border-[hsl(var(--border))] rounded-md hover:border-[hsl(var(--foreground))] transition-colors">
              <div className="space-y-1 text-center">
                <Upload className="mx-auto h-12 w-12 text-[hsl(var(--muted-foreground))]" />
                <div className="flex text-sm text-[hsl(var(--muted-foreground))]">
                  <label
                    htmlFor="file-upload"
                    className="relative cursor-pointer bg-transparent rounded-md font-medium text-[hsl(var(--primary))] hover:text-[hsl(var(--primary)/0.8)] focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-[hsl(var(--primary))]"
                  >
                    <span>Upload a file</span>
                    <input
                      id="file-upload"
                      name="file-upload"
                      type="file"
                      className="sr-only"
                      onChange={(e) => setFile(e.target.files?.[0] || null)}
                    />
                  </label>
                  <p className="pl-1">or drag and drop</p>
                </div>
                <p className="text-xs text-[hsl(var(--muted-foreground))]">
                  PNG, JPG, PDF up to 10MB
                </p>
                {file && (
                  <p className="text-sm text-green-600 mt-2">
                    Selected: {file.name}
                  </p>
                )}
              </div>
            </div>
          </div>

          <Button
            type="submit"
            className="w-full"
            disabled={createComplaintMutation.isPending}
          >
            {createComplaintMutation.isPending
              ? "Submitting..."
              : "Submit Complaint"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

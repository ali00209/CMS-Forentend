"use client"

import { useQuery, useQueryClient } from "@tanstack/react-query"
import { apiClient } from "@/lib/api"
import { useCallback } from "react"
import { useAuthStore } from "@/lib/auth-store"

export function useComplaints() {
  const queryClient = useQueryClient()
  const { user } = useAuthStore()

  const {
    data: complaintsData,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["complaints", user?.id],
    queryFn: () => apiClient.getComplaints(),
    retry: (failureCount, error) => {
      if (error?.message?.includes("no complains found")) {
        return false
      }
      return failureCount < 1
    },
    refetchInterval: 30000, // 30 seconds
    refetchOnWindowFocus: true,
    staleTime: 10000, // 10 seconds
    enabled: !!user,
  })

  const complaints = complaintsData?.complains || []
  const isNoComplaints = error?.message?.includes("no complains found") || complaints.length === 0

  const refreshComplaints = useCallback(() => {
    // Invalidate all complaint-related queries for this user
    queryClient.invalidateQueries({ queryKey: ["complaints", user?.id] })
    queryClient.invalidateQueries({ queryKey: ["sidebar-complaints", user?.id] })
    queryClient.invalidateQueries({ queryKey: ["reports", user?.id] })

    return refetch()
  }, [queryClient, refetch, user?.id])

  const invalidateComplaints = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: ["complaints", user?.id] })
    queryClient.invalidateQueries({ queryKey: ["sidebar-complaints", user?.id] })
    queryClient.invalidateQueries({ queryKey: ["reports", user?.id] })
  }, [queryClient, user?.id])

  return {
    complaints,
    complaintsData,
    isLoading,
    error,
    isNoComplaints,
    refreshComplaints,
    invalidateComplaints,
    refetch,
  }
}

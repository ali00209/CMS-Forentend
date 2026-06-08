"use client"

import { useEffect } from "react"
import { useQueryClient } from "@tanstack/react-query"
import { useAuthStore } from "@/lib/auth-store"

export function AuthCacheManager() {
  const queryClient = useQueryClient()
  const { user, isAuthenticated } = useAuthStore()

  useEffect(() => {
    const handleAuthChange = (event: CustomEvent) => {
      // Clear all cached data when auth state changes
      queryClient.clear()

      // Also remove any persisted data
      queryClient.removeQueries()

      console.log("Auth changed, cleared all cached data:", event.detail)
    }

    window.addEventListener("auth-changed", handleAuthChange as EventListener)

    return () => {
      window.removeEventListener("auth-changed", handleAuthChange as EventListener)
    }
  }, [queryClient])

  // Also clear cache when user changes (additional safety)
  useEffect(() => {
    if (isAuthenticated && user) {
      // Clear cache when user changes to ensure fresh data
      queryClient.invalidateQueries()
    }
  }, [user, queryClient, isAuthenticated])

  return null
}

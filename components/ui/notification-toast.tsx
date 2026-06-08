"use client"

import { useEffect } from "react"
import { useQueryClient } from "@tanstack/react-query"
import { useToast } from "@/hooks/use-toast"
import { Bell } from "lucide-react"

interface NotificationToastProps {
  enabled?: boolean
}

export function NotificationToast({ enabled = true }: NotificationToastProps) {
  const { toast } = useToast()
  const queryClient = useQueryClient()

  useEffect(() => {
    if (!enabled) return

    // Listen for query cache updates
    const unsubscribe = queryClient.getQueryCache().subscribe((event) => {
      if (event?.type === "updated" && event.query.queryKey[0] === "complaints") {
        const previousData = event.query.state.data as any
        const newData = event.action.data as any

        // Check if new complaints were added
        if (previousData?.complains && newData?.complains) {
          const previousCount = previousData.complains.length
          const newCount = newData.complains.length

          if (newCount > previousCount) {
            const newComplaintsCount = newCount - previousCount
            toast({
              title: "New Complaint Received",
              description: `${newComplaintsCount} new complaint${newComplaintsCount > 1 ? "s" : ""} added`,
              action: (
                <div className="flex items-center">
                  <Bell className="w-4 h-4" />
                </div>
              ),
            })
          }
        }
      }
    })

    return unsubscribe
  }, [enabled, queryClient, toast])

  return null
}

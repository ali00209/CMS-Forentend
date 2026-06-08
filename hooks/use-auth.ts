"use client"

/**
 * Simple wrapper around the zustand auth store so that imports like
 * `import { useAuth } from "@/hooks/use-auth"` work without breaking the build.
 *
 * We expose the same API shape that was used in the pages:
 *   const { user } = useAuth()
 */
import { useAuthStore } from "@/lib/auth-store"

export function useAuth() {
  const user = useAuthStore((s) => s.user)
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const logout = useAuthStore((s) => s.logout)
  const login = useAuthStore((s) => s.login)

  return { user, isAuthenticated, login, logout }
}

"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MessageCircle } from "lucide-react";
import type { Complaint } from "@/lib/types";

interface ChatTriggerButtonProps {
  complaint: Complaint;
  onClick: () => void;
  unreadCount?: number;
}

export function ChatTriggerButton({
  complaint,
  onClick,
  unreadCount = 0,
}: ChatTriggerButtonProps) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div className="fixed bottom-4 right-4 z-40">
      <Button
        onClick={onClick}
        className="h-14 w-14 rounded-full bg-[hsl(var(--primary))] hover:bg-[hsl(var(--primary)/0.9)] text-[hsl(var(--primary-foreground))] shadow-lg hover:shadow-xl transition-all duration-300 relative"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <MessageCircle className="w-6 h-6" />

        {/* Unread badge */}
        {unreadCount > 0 && (
          <Badge className="absolute -top-2 -right-2 h-6 w-6 rounded-full bg-red-500 text-white text-xs flex items-center justify-center p-0 shadow-md">
            {unreadCount > 99 ? "99+" : unreadCount}
          </Badge>
        )}

        {/* Hover tooltip */}
        {isHovered && (
          <div className="absolute bottom-16 right-0 bg-[hsl(var(--foreground))] text-[hsl(var(--background))] px-3 py-2 rounded-lg text-sm whitespace-nowrap shadow-md">
            Chat with support
            <div className="absolute top-full right-4 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-[hsl(var(--foreground))]" />
          </div>
        )}
      </Button>
    </div>
  );
}

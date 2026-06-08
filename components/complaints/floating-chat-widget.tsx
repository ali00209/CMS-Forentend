"use client";

import type React from "react";

import { useState, useEffect, useRef } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { apiClient } from "@/lib/api";
import { useAuthStore } from "@/lib/auth-store";
import { format } from "date-fns";
import {
  Send,
  MessageCircle,
  Minimize2,
  Maximize2,
  X,
  Paperclip,
  Smile,
  MoreVertical,
} from "lucide-react";
import type { Complaint } from "@/lib/types";

interface FloatingChatWidgetProps {
  complaint: Complaint;
  trackingNum: string;
  isOpen: boolean;
  onToggle: () => void;
  onClose: () => void;
}

export function FloatingChatWidget({
  complaint,
  trackingNum,
  isOpen,
  onToggle,
  onClose,
}: FloatingChatWidgetProps) {
  const [newMessage, setNewMessage] = useState("");
  const [isMinimized, setIsMinimized] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const { user } = useAuthStore();
  const queryClient = useQueryClient();

  const sendMessageMutation = useMutation({
    mutationFn: (message: string) =>
      apiClient.sendMessage(complaint.id, message),
    onSuccess: () => {
      setNewMessage("");
      queryClient.invalidateQueries({ queryKey: ["complaint", trackingNum] });
      scrollToBottom();
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen && !isMinimized) {
      scrollToBottom();
      // Focus input when chat opens
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen, isMinimized, complaint.messages]);

  const handleSendMessage = () => {
    if (!newMessage.trim()) return;
    sendMessageMutation.mutate(newMessage);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const getInitials = (username: string) => {
    return username
      .split(" ")
      .map((word) => word[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const formatMessageTime = (dateString: string) => {
    const date = new Date(dateString);
    return format(date, "HH:mm");
  };

  // Get the other participant (not current user)
  const otherParticipant = complaint.messages?.find(
    (m) => m.senderId !== user?.id
  )?.sender || {
    username: complaint.fullName,
    id: complaint.userId,
  };

  if (!isOpen) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {/* Chat Widget */}
      <div className="bg-[hsl(var(--card))] text-[hsl(var(--foreground))] rounded-lg shadow-2xl border border-[hsl(var(--border))] transition-all duration-300">
        {/* Header */}
        <div className="bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] p-4 rounded-t-lg flex items-center justify-between transition-colors">
          <div className="flex items-center space-x-3">
            <Avatar className="w-8 h-8">
              <AvatarFallback className="bg-[hsl(var(--primary-foreground)/0.2)] text-[hsl(var(--primary-foreground))] text-xs">
                {getInitials(otherParticipant.username)}
              </AvatarFallback>
            </Avatar>
            <div>
              <h3 className="font-medium text-sm">
                {otherParticipant.username}
              </h3>
              <p className="text-xs text-[hsl(var(--primary-foreground)/0.7)]">
                {complaint.status === "In Progress"
                  ? "We're online"
                  : "Support team"}
              </p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0 text-[hsl(var(--primary-foreground))] hover:bg-[hsl(var(--primary-foreground)/0.2)]"
            onClick={onClose}
          >
            <X className="w-4 h-4" />
          </Button>
        </div>

        {/* Messages Area */}
        <div className="h-64 overflow-y-auto p-3 bg-[hsl(var(--muted))] text-[hsl(var(--foreground))]">
          {complaint.messages && complaint.messages.length > 0 ? (
            <div className="space-y-3">
              {complaint.messages.map((message) => {
                const isCurrentUser = message.senderId === user?.id;
                return (
                  <div
                    key={message.id}
                    className={`flex w-full mb-2 ${
                      isCurrentUser ? "justify-end" : "justify-start"
                    }`}
                  >
                    <div
                      className={`max-w-xs px-3 py-2 rounded-2xl text-sm ${
                        isCurrentUser
                          ? "bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] rounded-br-md"
                          : "bg-[hsl(var(--accent))] text-[hsl(var(--accent-foreground))] rounded-bl-md"
                      }`}
                    >
                      <p className="whitespace-pre-wrap break-words">
                        {message.message}
                      </p>
                      <p
                        className={`text-xs mt-1 ${
                          isCurrentUser
                            ? "text-[hsl(var(--primary-foreground)/0.7)]"
                            : "text-[hsl(var(--muted-foreground))]"
                        }`}
                      >
                        {formatMessageTime(message.createdAt)}
                      </p>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>
          ) : (
            <div className="flex items-center justify-center h-full text-center text-sm text-[hsl(var(--muted-foreground))]">
              <div>
                <MessageCircle className="w-8 h-8 mx-auto mb-2 text-[hsl(var(--muted-foreground))]" />
                Start the conversation
              </div>
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className="p-3 border-t border-[hsl(var(--border))] bg-[hsl(var(--card))] rounded-b-lg">
          <div className="flex items-center space-x-2">
            <div className="flex-1 relative">
              <Input
                ref={inputRef}
                placeholder="Enter your message..."
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                disabled={sendMessageMutation.isPending}
                className="border-0 bg-[hsl(var(--muted))] text-[hsl(var(--foreground))] rounded-full px-4 py-2 text-sm focus:ring-1 focus:ring-[hsl(var(--primary))] transition-colors"
              />
            </div>
            <Button
              onClick={handleSendMessage}
              disabled={!newMessage.trim() || sendMessageMutation.isPending}
              size="sm"
              className="h-8 w-8 p-0 rounded-full bg-[hsl(var(--primary))] hover:bg-[hsl(var(--primary)/0.9)] text-[hsl(var(--primary-foreground))] disabled:opacity-50"
            >
              {sendMessageMutation.isPending ? (
                <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <Send className="w-3 h-3" />
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

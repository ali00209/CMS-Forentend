"use client";

import { useState, useEffect, useRef } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { apiClient } from "@/lib/api";
import { useAuthStore } from "@/lib/auth-store";
import { format } from "date-fns";
import { Send, MessageCircle, Clock } from "lucide-react";
import type { Complaint } from "@/lib/types";

interface MessageThreadProps {
  complaint: Complaint;
  trackingNum: string;
}

export function MessageThread({ complaint, trackingNum }: MessageThreadProps) {
  const [newMessage, setNewMessage] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const { toast } = useToast();
  const { user } = useAuthStore();
  const queryClient = useQueryClient();

  const sendMessageMutation = useMutation({
    mutationFn: (message: string) =>
      apiClient.sendMessage(complaint.id, message),
    onSuccess: () => {
      setNewMessage("");
      queryClient.invalidateQueries({ queryKey: ["complaint", trackingNum] });
      toast({
        title: "Message sent",
        description: "Your message has been sent successfully",
      });
      // Auto-scroll to bottom after sending
      setTimeout(() => scrollToBottom(), 100);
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
    scrollToBottom();
  }, [complaint.messages]);

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key === "Enter" && newMessage.trim()) {
        e.preventDefault();
        handleSendMessage();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [newMessage]);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [newMessage]);

  const handleSendMessage = () => {
    if (!newMessage.trim()) return;
    sendMessageMutation.mutate(newMessage);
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
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

    if (diffInHours < 24) {
      return format(date, "HH:mm");
    } else if (diffInHours < 168) {
      // 7 days
      return format(date, "EEE HH:mm");
    } else {
      return format(date, "MMM dd, HH:mm");
    }
  };

  return (
    <Card className="h-[600px] flex flex-col">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center">
          <MessageCircle className="w-5 h-5 mr-2" />
          Messages & Communication
          {complaint.messages && complaint.messages.length > 0 && (
            <span className="ml-2 text-sm font-normal text-muted-foreground">
              ({complaint.messages.length} message
              {complaint.messages.length !== 1 ? "s" : ""})
            </span>
          )}
        </CardTitle>
      </CardHeader>

      <CardContent className="flex-1 flex flex-col p-0">
        {/* Messages Container */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50/50">
          {complaint.messages && complaint.messages.length > 0 ? (
            <>
              {complaint.messages.map((message, index) => {
                const isCurrentUser = message.senderId === user?.id;
                const showAvatar =
                  index === 0 ||
                  complaint.messages![index - 1].senderId !== message.senderId;
                const isLastFromSender =
                  index === complaint.messages!.length - 1 ||
                  complaint.messages![index + 1].senderId !== message.senderId;

                return (
                  <div
                    key={message.id}
                    className={`flex w-full mb-2 ${
                      isCurrentUser ? "justify-end" : "justify-start"
                    }`}
                  >
                    {/* Avatar */}
                    {showAvatar && !isCurrentUser && (
                      <div className="flex-shrink-0 mr-2">
                        <Avatar className="w-8 h-8">
                          <AvatarFallback className="text-xs bg-gray-200">
                            {getInitials(
                              message.sender?.username ||
                                `User ${message.senderId}`
                            )}
                          </AvatarFallback>
                        </Avatar>
                      </div>
                    )}
                    {/* Message Bubble */}
                    <div
                      className={`flex flex-col max-w-xs lg:max-w-md ${
                        isCurrentUser ? "items-end" : "items-start"
                      }`}
                    >
                      {/* Sender name (only show for first message in group and not current user) */}
                      {showAvatar && !isCurrentUser && (
                        <span className="text-xs text-muted-foreground mb-1 px-3">
                          {message.sender?.username ||
                            `User ${message.senderId}`}
                        </span>
                      )}
                      <div
                        className={`px-4 py-2 rounded-2xl ${
                          isCurrentUser
                            ? "bg-blue-500 text-white rounded-br-md"
                            : "bg-gray-200 text-gray-900 rounded-bl-md"
                        } ${!isLastFromSender ? "mb-1" : "mb-2"}`}
                      >
                        <p className="text-sm whitespace-pre-wrap break-words">
                          {message.message}
                        </p>
                      </div>
                      {/* Timestamp (only show for last message in group) */}
                      {isLastFromSender && (
                        <div
                          className={`flex items-center space-x-1 px-3 ${
                            isCurrentUser
                              ? "flex-row-reverse space-x-reverse"
                              : ""
                          }`}
                        >
                          <Clock className="w-3 h-3 text-muted-foreground" />
                          <span className="text-xs text-muted-foreground">
                            {formatMessageTime(message.createdAt)}
                          </span>
                          {isCurrentUser && (
                            <span className="text-xs text-muted-foreground">
                              • Sent
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                    {/* Avatar for current user (optional, usually omitted) */}
                    {showAvatar && isCurrentUser && (
                      <div className="flex-shrink-0 ml-2">
                        <Avatar className="w-8 h-8">
                          <AvatarFallback className="text-xs bg-blue-500 text-white">
                            {getInitials(user?.username || `User ${user?.id}`)}
                          </AvatarFallback>
                        </Avatar>
                      </div>
                    )}
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <MessageCircle className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  No messages yet
                </h3>
                <p className="text-muted-foreground">
                  Start the conversation by sending a message below
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Message Input */}
        <div className="border-t bg-white p-4">
          <div className="space-y-3">
            <div className="relative">
              <Textarea
                ref={textareaRef}
                placeholder="Type your message... (Ctrl+Enter to send)"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                className="resize-none min-h-[60px] max-h-[120px] pr-12"
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey && !e.ctrlKey) {
                    e.preventDefault();
                    // Just add a new line on Enter, require Ctrl+Enter to send
                    setNewMessage((prev) => prev + "\n");
                  }
                }}
              />
              <Button
                onClick={handleSendMessage}
                disabled={!newMessage.trim() || sendMessageMutation.isPending}
                size="sm"
                className="absolute bottom-2 right-2 h-8 w-8 p-0"
              >
                {sendMessageMutation.isPending ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
              </Button>
            </div>

            <div className="flex justify-between items-center text-xs text-muted-foreground">
              <span>Press Enter for new line, Ctrl+Enter to send</span>
              <span>{newMessage.length}/1000</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

"use client";

import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Loader2, MessageCircle, Trash2, X, Send, AlertCircle } from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { useSocket } from "@/contexts/SocketContext";
import { ChatView } from "./ChatView";
import { toast } from "sonner";
import { format } from "date-fns";
import Link from "next/link";

interface ChatModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ChatModal({ open, onOpenChange }: ChatModalProps) {
  const { user } = useAuth();
  const { socket, isConnected } = useSocket();
  const [chats, setChats] = useState<any[]>([]);
  const [selectedChat, setSelectedChat] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);
  const [deletingChat, setDeletingChat] = useState<string | number | null>(null);

  useEffect(() => {
    if (open && user) {
      fetchChats();
    }
  }, [open, user]);

  const fetchChats = async () => {
    setLoading(true);
    try {
      const data = await api.getMyChats();
      setChats(Array.isArray(data) ? data : []);
    } catch (error: any) {
      console.error("Failed to fetch chats:", error);
      toast.error("Failed to load chats");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteChat = async (chatId: string | number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm("Are you sure you want to delete this chat?")) return;

    setDeletingChat(chatId);
    try {
      await api.deleteChat(chatId);
      toast.success("Chat deleted");
      setChats(chats.filter((c) => c.id !== chatId));
      if (selectedChat?.id === chatId) {
        setSelectedChat(null);
      }
    } catch (error: any) {
      toast.error(error.message || "Failed to delete chat");
    } finally {
      setDeletingChat(null);
    }
  };

  const getRecipientName = (chat: any) => {
    if (user?.role === 'businessOwner' || user?.role === 'manager' || user?.role === 'admin') {
      return chat.user_name || 'Customer';
    }
    return chat.vendor_name || 'Vendor';
  };

  const getRecipientImage = (chat: any) => {
    if (user?.role === 'businessOwner' || user?.role === 'manager' || user?.role === 'admin') {
      return chat.user_image;
    }
    return chat.vendor_image;
  };

  if (!user) {
    return null;
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-7xl w-[95vw] h-[90vh] p-0 flex flex-col">
        <DialogHeader className="px-6 pt-6 pb-4 border-b shrink-0">
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle className="text-2xl font-bold">Messages</DialogTitle>
              <p className="text-sm text-muted-foreground mt-1">
                {chats.length} active conversation{chats.length !== 1 ? 's' : ''}
              </p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onOpenChange(false)}
              className="rounded-full"
            >
              <X className="h-5 w-5" />
            </Button>
          </div>
        </DialogHeader>

        <div className="flex flex-1 overflow-hidden">
          {/* Chat List Sidebar */}
          <div className="w-80 border-r flex flex-col bg-muted/30 dark:bg-gray-900/50">
            <div className="p-4 border-b bg-white dark:bg-gray-900">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-sm">Conversations</h3>
                {chats.some((c) => c.unread_count > 0) && (
                  <Badge className="bg-blue-600">
                    {chats.reduce((sum, c) => sum + (c.unread_count || 0), 0)} new
                  </Badge>
                )}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto">
              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-6 w-6 animate-spin text-primary" />
                </div>
              ) : chats.length > 0 ? (
                <div className="divide-y divide-muted/50">
                  {chats.map((chat) => (
                    <div
                      key={chat.id}
                      className={`p-4 flex items-center gap-3 cursor-pointer transition-all hover:bg-blue-50 dark:hover:bg-blue-950/20 relative group border-l-4 ${
                        selectedChat?.id === chat.id
                          ? "bg-blue-50 dark:bg-blue-950/20 border-blue-600"
                          : "border-transparent hover:border-blue-200"
                      }`}
                      onClick={() => setSelectedChat(chat)}
                    >
                      <div className="relative">
                        <Avatar className="h-12 w-12 border-2 border-white shadow-sm shrink-0">
                          <AvatarImage src={getRecipientImage(chat)} />
                          <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-500 text-white font-bold">
                            {getRecipientName(chat)?.[0]?.toUpperCase() || "U"}
                          </AvatarFallback>
                        </Avatar>
                        {chat.unread_count > 0 && (
                          <span className="absolute -top-1 -right-1 h-5 w-5 bg-blue-600 rounded-full text-[10px] font-bold flex items-center justify-center text-white">
                            {chat.unread_count}
                          </span>
                        )}
                      </div>
                      <div className="flex-1 min-w-0 pr-8">
                        <div className="flex items-center justify-between mb-1">
                          <h4 className="font-bold text-sm truncate">
                            {getRecipientName(chat)}
                          </h4>
                          {chat.last_message_time && (
                            <span className="text-[10px] text-muted-foreground whitespace-nowrap">
                              {format(new Date(chat.last_message_time), "MMM dd")}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground truncate mb-1">
                          {chat.listing_title || "Chat"}
                        </p>
                        {chat.last_message && (
                          <p className="text-xs text-gray-600 dark:text-gray-400 truncate italic">
                            "{chat.last_message}"
                          </p>
                        )}
                      </div>

                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute right-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 h-8 w-8 text-muted-foreground hover:text-red-500 hover:bg-red-50 transition-all rounded-full"
                        onClick={(e) => handleDeleteChat(chat.id, e)}
                        disabled={deletingChat === chat.id}
                      >
                        {deletingChat === chat.id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Trash2 className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center p-8 text-center h-full">
                  <div className="bg-blue-50 dark:bg-blue-950/20 h-20 w-20 rounded-full flex items-center justify-center mb-4">
                    <MessageCircle className="h-10 w-10 text-blue-500" />
                  </div>
                  <h4 className="font-bold text-lg mb-2">No Messages Yet</h4>
                  <p className="text-sm text-muted-foreground max-w-xs">
                    Start a conversation with vendors to discuss your bookings and get
                    personalized offers.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Chat View */}
          <div className="flex-1 flex flex-col bg-white dark:bg-gray-950">
            {selectedChat ? (
              <div className="flex flex-col h-full">
                {/* Chat Header */}
                <div className="p-4 border-b flex items-center justify-between bg-card shrink-0">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-10 w-10 border">
                      <AvatarImage src={getRecipientImage(selectedChat)} />
                      <AvatarFallback>
                        {getRecipientName(selectedChat)?.[0]?.toUpperCase() || "U"}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <h3 className="font-bold text-sm">{getRecipientName(selectedChat)}</h3>
                      <p className="text-xs text-muted-foreground">
                        {selectedChat.listing_title || "Chat"}
                      </p>
                    </div>
                  </div>
                  {selectedChat.listing_id && selectedChat.listing_id > 0 && (
                    <Button variant="outline" size="sm" asChild>
                      <Link href={`/singleProduct/${selectedChat.listing_id}`} target="_blank">
                        View Listing
                      </Link>
                    </Button>
                  )}
                  {selectedChat.tour_id && (
                    <Button variant="outline" size="sm" asChild>
                      <Link href={`/single-tour/${selectedChat.tour_id}`} target="_blank">
                        View Tour
                      </Link>
                    </Button>
                  )}
                </div>

                {/* Chat Messages */}
                <div className="flex-1 overflow-hidden">
                  <ChatView
                    chatId={selectedChat.id}
                    recipientName={getRecipientName(selectedChat)}
                    recipientImage={getRecipientImage(selectedChat)}
                    businessIsBlocked={selectedChat.business_is_blocked}
                  />
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-center p-8">
                <MessageCircle className="h-16 w-16 text-muted-foreground opacity-20 mb-4" />
                <h3 className="text-lg font-bold mb-2">Select a conversation</h3>
                <p className="text-sm text-muted-foreground max-w-md">
                  Choose a chat from the list to start messaging or view your conversation
                  history.
                </p>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

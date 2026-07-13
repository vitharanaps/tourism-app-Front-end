"use client";
import React, { useState } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Send, Search, Paperclip } from "lucide-react";
import PageHeader from "@/components/common/PageHeader";
import { generateData } from "@/lib/mockData";
import { cn } from "@/lib/utils";

const mockData = generateData(10);
const conversations = mockData.conversations;

export default function VendorMessagesPage() {
  const [selectedConversation, setSelectedConversation] = useState(
    conversations[0]
  );

  return (
    <div className="bg-background h-full flex flex-col">
      <PageHeader
        title="Messages"
        subtitle="Communicate with your customers and manage bookings."
      />

      <div className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        {/* 2-column fixed layout */}
        <div className="grid grid-cols-3 gap-4 h-full">
          {/* LEFT SIDEBAR */}
          <Card className="flex flex-col">
            {/* Search */}
            <div className="p-4 border-b border-border">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input placeholder="Search conversations..." className="pl-10" />
              </div>
            </div>
            {/* Conversations list (scrollable) */}
            <div className="flex-grow overflow-y-auto">
              {conversations.map((convo) => (
                <div
                  key={convo.id}
                  className={cn(
                    "flex items-center p-4 cursor-pointer hover:bg-muted/50",
                    selectedConversation.id === convo.id && "bg-muted"
                  )}
                  onClick={() => setSelectedConversation(convo)}
                >
                  <Avatar className="h-12 w-12 mr-4">
                    <AvatarImage src={convo.listing?.images[0]} />
                    <AvatarFallback>
                      {convo.listing?.title.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-grow truncate">
                    <div className="flex justify-between items-center">
                      <h4 className="font-semibold truncate">
                        {convo.listing?.title}
                      </h4>
                      <span className="text-xs text-muted-foreground">
                        {new Date(convo.lastMessageAt).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground truncate">
                      {convo.lastMessage?.content}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* RIGHT CHAT WINDOW */}
          <Card className="col-span-2 flex flex-col">
            {selectedConversation ? (
              <>
                {/* Header */}
                <div className="p-4 border-b border-border flex items-center gap-4">
                  <Avatar className="h-10 w-10">
                    <AvatarImage
                      src={selectedConversation.listing?.images[0]}
                    />
                    <AvatarFallback>
                      {selectedConversation.listing?.title.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="font-semibold">
                      {selectedConversation.listing?.title}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      Booking inquiry
                    </p>
                  </div>
                </div>

                {/* Messages (scrollable) */}
                <div className="flex-grow p-6 overflow-y-auto bg-gray-50 dark:bg-gray-800/50 space-y-4">
                  <div className="flex justify-start">
                    <div className="bg-muted p-3 rounded-lg max-w-md">
                      <p>
                        Hi, I'm interested in booking your place. Is it
                        available next week?
                      </p>
                      <span className="text-xs text-muted-foreground block text-right mt-1">
                        10:30 AM
                      </span>
                    </div>
                  </div>
                  <div className="flex justify-end">
                    <div className="bg-primary text-primary-foreground p-3 rounded-lg max-w-md">
                      <p>
                        Hello! Yes, it is available. Which dates are you
                        looking for specifically?
                      </p>
                      <span className="text-xs text-primary-foreground/80 block text-right mt-1">
                        10:31 AM
                      </span>
                    </div>
                  </div>
                </div>

                {/* Input */}
                <div className="p-4 border-t border-border bg-background">
                  <div className="relative">
                    <Input
                      placeholder="Type your message..."
                      className="pr-24"
                    />
                    <div className="absolute right-2 top-1/2 -translate-y-1/2 flex gap-1">
                      <Button variant="ghost" size="icon">
                        <Paperclip className="h-4 w-4" />
                      </Button>
                      <Button size="icon">
                        <Send className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex items-center justify-center h-full text-muted-foreground">
                Select a conversation to start chatting
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}

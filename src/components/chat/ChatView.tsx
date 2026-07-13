"use client"
import React, { useState, useEffect, useRef } from 'react';
import { useSocket } from '@/contexts/SocketContext';
import { api } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Send, MessageCircle, AlertCircle, Loader2, Ban, Unlock } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';

interface Message {
    id: number;
    chat_id: number;
    sender_id: string | number;
    content: string;
    created_at: string;
}

interface ChatViewProps {
    chatId: number;
    recipientName: string;
    recipientImage?: string;
    businessIsBlocked?: boolean;
}

export const ChatView: React.FC<ChatViewProps> = ({
    chatId,
    recipientName,
    recipientImage,
    businessIsBlocked = false
}) => {
    const { user } = useAuth();
    const { socket, isConnected } = useSocket();
    const [messages, setMessages] = useState<Message[]>([]);
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const [fetchError, setFetchError] = useState<string | null>(null);
    const [chatDetails, setChatDetails] = useState<{ i_blocked_them?: boolean; they_blocked_me?: boolean } | null>(null);
    const [blockActionLoading, setBlockActionLoading] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);

    const iBlockedThem = chatDetails?.i_blocked_them ?? false;
    const theyBlockedMe = chatDetails?.they_blocked_me ?? false;

    const fetchChatDetails = async () => {
        try {
            const data = await api.getChatDetails(chatId);
            setChatDetails({
                i_blocked_them: data.i_blocked_them ?? false,
                they_blocked_me: data.they_blocked_me ?? false,
            });
        } catch {
            setChatDetails(null);
        }
    };

    useEffect(() => {
        setLoading(true);
        fetchMessages();
        fetchChatDetails();

        if (socket) {
            socket.emit('join_chat', chatId);

            socket.on('receive_message', (message: Message) => {
                if (Number(message.chat_id) === Number(chatId)) {
                    setMessages(prev => {
                        const exists = prev.some(m => m.id === message.id);
                        if (exists) return prev;
                        return [...prev, message];
                    });
                }
            });
            socket.on('message_blocked', (data: { message?: string }) => {
                toast.error(data?.message || 'You cannot send messages. This user has blocked you.');
            });
        }

        return () => {
            if (socket) {
                socket.off('receive_message');
                socket.off('message_blocked');
            }
        };
    }, [chatId, socket]);

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const fetchMessages = async () => {
        setFetchError(null);
        try {
            const data = await api.getChatMessages(chatId);
            setMessages(Array.isArray(data) ? data : []);
        } catch (err: any) {
            console.error("Failed to fetch messages", err);
            setMessages([]);
            if (err?.status === 401) {
                setFetchError("Please sign in to view messages");
            } else if (err?.status === 403) {
                setFetchError("You don't have access to this chat");
            } else {
                setFetchError("Failed to load messages. Please try again.");
            }
        } finally {
            setLoading(false);
        }
    };

    const scrollToBottom = () => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    };

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newMessage.trim() || !socket || !user) return;
        if (theyBlockedMe) return;

        const messageData = {
            chatId,
            senderId: user.id,
            content: newMessage.trim()
        };

        socket.emit('send_message', messageData);
        setNewMessage('');
    };

    const handleBlockUnblock = async (action: 'block' | 'unblock') => {
        if (blockActionLoading) return;
        if (action === 'block' && !confirm('Block this user? They will no longer be able to send you messages.')) {
            return;
        }
        setBlockActionLoading(true);
        try {
            if (action === 'block') {
                await api.blockChatUser(chatId);
                setChatDetails((prev) => ({ ...prev, i_blocked_them: true }));
                toast.success('User blocked');
            } else {
                await api.unblockChatUser(chatId);
                setChatDetails((prev) => ({ ...prev, i_blocked_them: false }));
                toast.success('User unblocked');
            }
        } catch (err: any) {
            toast.error(err.message || `Failed to ${action} user`);
        } finally {
            setBlockActionLoading(false);
        }
    };

    return (
        <div className="flex flex-col h-full bg-card overflow-hidden">
            {/* Block/Unblock header */}
            <div className="shrink-0 flex items-center justify-between px-3 py-2 border-b bg-muted/30">
                <span className="text-sm font-medium truncate">{recipientName}</span>
                {iBlockedThem ? (
                    <Button
                        variant="outline"
                        size="sm"
                        className="h-8 shrink-0 text-green-600 border-green-200 hover:bg-green-50"
                        onClick={() => handleBlockUnblock('unblock')}
                        disabled={blockActionLoading}
                    >
                        <Unlock className="h-4 w-4 mr-1.5" />
                        Unblock
                    </Button>
                ) : (
                    <Button
                        variant="outline"
                        size="sm"
                        className="h-8 shrink-0 text-destructive border-destructive/30 hover:bg-destructive/10"
                        onClick={() => handleBlockUnblock('block')}
                        disabled={blockActionLoading}
                    >
                        <Ban className="h-4 w-4 mr-1.5" />
                        Block
                    </Button>
                )}
            </div>
            {/* Warning & Blocked banners */}
            <div className="shrink-0 space-y-1 px-3 py-2 bg-amber-50 dark:bg-amber-950/30 border-b border-amber-200 dark:border-amber-800">
                <p className="text-xs text-amber-800 dark:text-amber-200 flex items-center gap-1.5">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    Don&apos;t share your business, address and telephone number like private details
                </p>
                {businessIsBlocked && (
                    <p className="text-xs text-red-600 dark:text-red-400 font-medium flex items-center gap-1.5">
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                        This business account is blocked
                    </p>
                )}
                {iBlockedThem && (
                    <p className="text-xs text-red-600 dark:text-red-400 font-medium flex items-center gap-1.5">
                        <Ban className="h-3.5 w-3.5 shrink-0" />
                        You have blocked this user. Use the menu above to unblock.
                    </p>
                )}
                {theyBlockedMe && (
                    <p className="text-xs text-red-600 dark:text-red-400 font-medium flex items-center gap-1.5">
                        <Ban className="h-3.5 w-3.5 shrink-0" />
                        You cannot send messages. This user has blocked you.
                    </p>
                )}
            </div>
            {/* Messages Area */}
            <div
                ref={scrollRef}
                className="flex-1 overflow-y-auto p-4 space-y-4 bg-muted/10"
            >
                {loading ? (
                    <div className="flex items-center justify-center h-full">
                        <Loader2 className="h-8 w-8 animate-spin text-primary opacity-20" />
                    </div>
                ) : fetchError ? (
                    <div className="flex flex-col items-center justify-center h-full text-muted-foreground text-center p-4">
                        <AlertCircle className="h-12 w-12 mb-3 text-amber-500" />
                        <p className="text-sm font-medium">{fetchError}</p>
                        <Button variant="outline" size="sm" className="mt-4" onClick={fetchMessages}>
                            Retry
                        </Button>
                    </div>
                ) : messages.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-muted-foreground text-center p-4">
                        <MessageCircle className="h-12 w-12 mb-3 opacity-10" />
                        <p className="text-sm font-medium">No conversation history</p>
                        <p className="text-xs opacity-60">Send a message to start the conversation.</p>
                    </div>
                ) : (
                    messages.map((msg) => {
                        const isMe = String(msg.sender_id) === String(user?.id);
                        return (
                            <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-[85%] rounded-2xl px-4 py-2 text-sm shadow-sm ${isMe
                                    ? 'bg-primary text-primary-foreground rounded-br-none'
                                    : 'bg-white dark:bg-gray-800 border rounded-bl-none'
                                    }`}>
                                    <p className="leading-relaxed">{msg.content}</p>
                                    <p className={`text-[10px] mt-1.5 font-medium opacity-60 ${isMe ? 'text-right' : 'text-left'}`}>
                                        {format(new Date(msg.created_at), 'HH:mm')}
                                    </p>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>

            {/* Input Area */}
            <div className="p-4 bg-white dark:bg-gray-900 border-t">
                <form onSubmit={handleSendMessage} className="flex gap-2">
                    <Input
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        placeholder="Write a message..."
                        className="rounded-full bg-muted/30 border-none focus-visible:ring-1 focus-visible:ring-primary h-11 px-6 shadow-none"
                    />
                    <Button
                        type="submit"
                        size="icon"
                        disabled={!newMessage.trim() || !isConnected || theyBlockedMe}
                        className="rounded-full h-11 w-11 shrink-0 shadow-md"
                    >
                        <Send className="h-4 w-4" />
                    </Button>
                </form>
                {!isConnected && (
                    <p className="text-[10px] text-red-500 mt-2 flex items-center gap-1">
                        <AlertCircle className="h-3 w-3" />
                        You are currently offline. Messages may not be sent.
                    </p>
                )}
            </div>
        </div>
    );
};

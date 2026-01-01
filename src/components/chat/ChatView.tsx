"use client"
import React, { useState, useEffect, useRef } from 'react';
import { useSocket } from '@/contexts/SocketContext';
import { api } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Send, MessageCircle, AlertCircle, Loader2 } from 'lucide-react';
import { format } from 'date-fns';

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
}

export const ChatView: React.FC<ChatViewProps> = ({
    chatId,
    recipientName,
    recipientImage
}) => {
    const { user } = useAuth();
    const { socket, isConnected } = useSocket();
    const [messages, setMessages] = useState<Message[]>([]);
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        setLoading(true);
        fetchMessages();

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
        }

        return () => {
            if (socket) {
                socket.off('receive_message');
            }
        };
    }, [chatId, socket]);

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const fetchMessages = async () => {
        try {
            const data = await api.getChatMessages(chatId);
            setMessages(data);
        } catch (err) {
            console.error("Failed to fetch messages", err);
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

        const messageData = {
            chatId,
            senderId: user.id,
            content: newMessage.trim()
        };

        socket.emit('send_message', messageData);
        setNewMessage('');
    };

    return (
        <div className="flex flex-col h-full bg-card overflow-hidden">
            {/* Messages Area */}
            <div
                ref={scrollRef}
                className="flex-1 overflow-y-auto p-4 space-y-4 bg-muted/10"
            >
                {loading ? (
                    <div className="flex items-center justify-center h-full">
                        <Loader2 className="h-8 w-8 animate-spin text-primary opacity-20" />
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
                        disabled={!newMessage.trim() || !isConnected}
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

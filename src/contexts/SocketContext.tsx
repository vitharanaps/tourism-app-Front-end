"use client"
import React, { createContext, useContext, useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuth } from './AuthContext';
import { api } from '@/lib/api';
import { toast } from 'sonner';

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

interface SocketContextType {
    socket: Socket | null;
    isConnected: boolean;
    activeChat: { id: number; recipientName: string; recipientImage?: string } | null;
    isMinimized: boolean;
    openChat: (vendorId: string, listingId: string | null, recipientName: string, recipientImage?: string) => Promise<void>;
    closeChat: () => void;
    setMinimized: (minimized: boolean) => void;
    unreadCount: number;
}

const SocketContext = createContext<SocketContextType>({
    socket: null,
    isConnected: false,
    activeChat: null,
    isMinimized: false,
    openChat: async () => { },
    closeChat: () => { },
    setMinimized: () => { },
    unreadCount: 0,
});

export const useSocket = () => useContext(SocketContext);

export const SocketProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const { user } = useAuth();
    const [socket, setSocket] = useState<Socket | null>(null);
    const [isConnected, setIsConnected] = useState(false);
    const [activeChat, setActiveChat] = useState<{ id: number; recipientName: string; recipientImage?: string } | null>(null);
    const [isMinimized, setIsMinimized] = useState(false);
    const [unreadCount, setUnreadCount] = useState(0);

    const refreshUnreadCount = async () => {
        try {
            const stats = await api.getUserStats();
            setUnreadCount(stats.unreadChatCount);
        } catch (err) {
            console.error("Failed to fetch user stats", err);
        }
    };

    const markChatAsRead = async (chatId: string | number) => {
        try {
            // Placeholder if needed in future
        } catch (e) { }
    };

    const openChat = async (vendorId: string, listingId: string | null, recipientName: string, recipientImage?: string) => {
        if (!user) {
            toast.error("Please login to chat");
            return;
        }
        try {
            // For tour requests, listingId can be null
            const chat = await api.initChat(vendorId, listingId || undefined);
            setActiveChat({
                id: chat.id,
                recipientName,
                recipientImage,
            });
            setIsMinimized(false);
        } catch (err) {
            console.error("Failed to init chat", err);
            toast.error("Could not start chat");
        }
    };

    const closeChat = () => {
        setActiveChat(null);
        setIsMinimized(false);
        refreshUnreadCount();
    };

    const setMinimized = (minimized: boolean) => setIsMinimized(minimized);

    useEffect(() => {
        if (!user) {
            if (activeChat) closeChat();
            if (socket) {
                socket.disconnect();
                setSocket(null);
            }
            return;
        }

        refreshUnreadCount();

        const newSocket = io(SOCKET_URL, {
            withCredentials: true,
            transports: ['websocket', 'polling'],
        });

        newSocket.on('connect', () => {
            console.log('🔌 Socket connected:', newSocket.id);
            setIsConnected(true);

            // Join user-specific room for global notifications
            newSocket.emit('join_user', user.id);
        });

        newSocket.on('new_message_notification', (message: any) => {
            // If it's a message from someone else
            if (String(message.sender_id) !== String(user.id)) {

                // If this is the active chat, we assume it's "read" immediately if not minimized?
                // Or we just update count.
                if (activeChat && activeChat.id === message.chat_id && !isMinimized) {
                    // It's open, so technically read.
                    // But backend needs to know it's read.
                    // Typically we emit 'read_message' or call API.
                } else {
                    setUnreadCount(prev => prev + 1);
                    toast.info(`New message from ${message.sender_name || 'Guest'}`);
                }

                // Show the popup if it's not already the active chat OR if it's minimized
                if (!activeChat || activeChat.id !== message.chat_id || isMinimized) {
                    if (!activeChat && !isMinimized) {
                        // Only auto-open if nothing open? Or just notify?
                        // User requirement: "header chat icon must indicate number of unread chats"
                        // Maybe NOT auto-open via setActiveChat? Existing generic logic did it.
                        // Keeping existing logic for now.
                        setActiveChat({
                            id: message.chat_id,
                            recipientName: message.sender_name || 'Guest',
                            recipientImage: message.sender_image,
                        });
                        setIsMinimized(false);
                    }
                }
            }
        });

        newSocket.on('disconnect', () => {
            console.log('❌ Socket disconnected');
            setIsConnected(false);
        });

        setSocket(newSocket);

        return () => {
            newSocket.disconnect();
        };
    }, [user, activeChat, isMinimized]);

    return (
        <SocketContext.Provider value={{ socket, isConnected, activeChat, isMinimized, openChat, closeChat, setMinimized, unreadCount }}>
            {children}
        </SocketContext.Provider>
    );
};

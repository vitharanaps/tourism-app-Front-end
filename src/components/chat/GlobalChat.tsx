"use client"
import React from 'react';
import { useSocket } from '@/contexts/SocketContext';
import { ChatWindow } from './ChatWindow';

export const GlobalChat = () => {
    const { activeChat, closeChat } = useSocket();

    if (!activeChat) return null;

    return (
        <ChatWindow
            chatId={activeChat.id}
            recipientName={activeChat.recipientName}
            recipientImage={activeChat.recipientImage}
            onClose={closeChat}
        />
    );
};

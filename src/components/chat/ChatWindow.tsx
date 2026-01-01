"use client"
import React from 'react';
import { useSocket } from '@/contexts/SocketContext';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { X } from 'lucide-react';
import { ChatView } from './ChatView';

interface ChatWindowProps {
    chatId: number;
    recipientName: string;
    recipientImage?: string;
    onClose?: () => void;
}

export const ChatWindow: React.FC<ChatWindowProps> = ({
    chatId,
    recipientName,
    recipientImage,
    onClose
}) => {
    const { isConnected, isMinimized, setMinimized } = useSocket();

    if (isMinimized) {
        return (
            <div
                className="flex items-center gap-3 bg-primary text-primary-foreground p-3 rounded-full shadow-2xl fixed bottom-6 right-6 z-50 cursor-pointer animate-in fade-in zoom-in"
                onClick={() => setMinimized(false)}
            >
                <Avatar className="h-8 w-8 border border-white/20">
                    <AvatarImage src={recipientImage} />
                    <AvatarFallback className="bg-primary-foreground/20 text-xs">{recipientName[0]}</AvatarFallback>
                </Avatar>
                <span className="text-sm font-bold pr-2">{recipientName}</span>
                <div className={`h-2 w-2 rounded-full ${isConnected ? 'bg-green-400' : 'bg-gray-400'}`} />
            </div>
        );
    }

    return (
        <div className="flex flex-col h-[520px] w-[380px] bg-card border rounded-2xl shadow-2xl overflow-hidden fixed bottom-6 right-6 z-50 animate-in slide-in-from-bottom-5">
            {/* Header */}
            <div className="bg-primary p-4 text-primary-foreground flex items-center justify-between shrink-0">
                <div className="flex items-center gap-3">
                    <Avatar className="h-9 w-9 border-2 border-primary-foreground/20">
                        <AvatarImage src={recipientImage} />
                        <AvatarFallback className="bg-primary-foreground/20 font-bold">{recipientName[0]}</AvatarFallback>
                    </Avatar>
                    <div>
                        <h3 className="text-sm font-bold leading-none">{recipientName}</h3>
                        <div className="flex items-center gap-1 mt-1">
                            <div className={`h-1.5 w-1.5 rounded-full ${isConnected ? 'bg-green-400 animate-pulse' : 'bg-gray-400'}`} />
                            <span className="text-[10px] opacity-80 font-medium">{isConnected ? 'Online' : 'Offline'}</span>
                        </div>
                    </div>
                </div>
                <div className="flex items-center gap-1">
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 hover:bg-white/10 rounded-full"
                        onClick={() => setMinimized(true)}
                    >
                        <div className="h-0.5 w-3 bg-current rounded-full" />
                    </Button>
                    {onClose && (
                        <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-white/10 rounded-full" onClick={onClose}>
                            <X className="h-4 w-4" />
                        </Button>
                    )}
                </div>
            </div>

            {/* Chat Content */}
            <div className="flex-1 overflow-hidden">
                <ChatView
                    chatId={chatId}
                    recipientName={recipientName}
                    recipientImage={recipientImage}
                />
            </div>
        </div>
    );
};

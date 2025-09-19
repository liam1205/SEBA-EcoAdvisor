import React, { createContext, useContext, useEffect, useState } from 'react';
import { io, type Socket } from 'socket.io-client';
import { useAuth } from './AuthProvider';
import useChatStore from '../stores/chat-store';

const SOCKET_URL = 'http://localhost:5000';

interface SocketContextType {
    socket: Socket | null;
    isConnected: boolean;
}

const SocketContext = createContext<SocketContextType | null>(null);

export const SocketProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const { user } = useAuth(); // Depends on AuthProvider
    const [socket, setSocket] = useState<Socket | null>(null);
    const [isConnected, setIsConnected] = useState(false);
    
    const { subscribeToMessages, unsubscribeFromMessages, getChatOverviews } = useChatStore();

    useEffect(() => {
        if (user) {
            getChatOverviews();
        }
    }, [user, getChatOverviews]);

    useEffect(() => {
        if (user) {
            // Create socket connection
            const socketConnection = io(SOCKET_URL, {
                auth: { token: user.token },
            });

            // Handle connection events
            socketConnection.on('connect', () => {
                setIsConnected(true);
            });

            socketConnection.on('disconnect', () => {
                setIsConnected(false);
            });

            // Set socket and subscribe to messages
            setSocket(socketConnection);
            subscribeToMessages(socketConnection);

            // Cleanup on unmount or user change
            return () => {
                unsubscribeFromMessages(socketConnection);
                socketConnection.disconnect();
                setSocket(null);
                setIsConnected(false);
            };
        } else {
            // User logged out - disconnect socket
            if (socket) {
                unsubscribeFromMessages(socket);
                socket.disconnect();
                setSocket(null);
                setIsConnected(false);
            }
        }
    }, [user, subscribeToMessages, unsubscribeFromMessages]);

    return (
        <SocketContext.Provider value={{ socket, isConnected }}>
            {children}
        </SocketContext.Provider>
    );
};

export const useSocket = () => {
    const context = useContext(SocketContext);
    if (!context) {
        throw new Error('useSocket must be used within SocketProvider');
    }
    return context;
};
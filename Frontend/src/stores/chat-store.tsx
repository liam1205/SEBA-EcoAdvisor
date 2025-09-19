import { http } from '../../services/http';
import { create } from 'zustand';
import type { Message } from '../types/Message';
import type { Socket } from 'socket.io-client';

type ChatOverview = {
    userId: string;
    firstname: string;
    lastname: string;
    lastMessage: Message | null;
    unreadCount: number;
    profilePicture?: string;
};

type ChatStore = {
    messages: Message[];
    chatOverviews: Record<string, ChatOverview>; // Object userId to ChatOverview
    currentlySelectedUserId: string | null; // Currently selected user ID
    isLoadingMessages: boolean;
    isLoadingOverviews: boolean;
    loadingError: string | null;
    isSendingMessage: boolean;
    totalUnreadCount: number;
    setCurrentlySelectedUserId: (userId: string | null) => void;
    addUserToChatOverviews: (
        userId: string,
        firstname: string,
        lastname: string,
    ) => void;
    removeUserFromChatOverviews: (userId: string) => void;
    sendMessage: (message: Message, file?: File) => Promise<boolean>;
    getMessages: (endpoint: string) => Promise<void>;
    getChatOverviews: () => Promise<boolean>;
    getChatsSortedByLastMessage: () => ChatOverview[];
    markMessagesAsRead: (userId: string) => Promise<boolean>;
    subscribeToMessages: (socket: Socket) => void;
    unsubscribeFromMessages: (socket: Socket) => void;
};

const useChatStore = create<ChatStore>((set, get) => ({
    messages: [],

    chatOverviews: {},

    currentlySelectedUserId: null,

    isSendingMessage: false,

    isLoadingMessages: false,

    isLoadingOverviews: false,

    loadingError: null,

    totalUnreadCount: 0,

    setCurrentlySelectedUserId: (userId: string | null) => {
        set({
            currentlySelectedUserId: userId,
        });
    },

    sendMessage: async (message: Message, file?: File) => {
        set({
            isSendingMessage: true,
        });
        const url = `/messages/to/${message.receiver}`;

        const formData = new FormData();
        formData.append('message', JSON.stringify(message));

        if (file) {
            formData.append('file', file);
        }

        try {
            const sentMessage = await http.post<Message>(url, formData);
            set((state) => ({
                messages: [...state.messages, sentMessage],
                isSendingMessage: false,
                chatOverviews: {
                    ...state.chatOverviews,
                    [sentMessage.receiver!]: {
                        ...state.chatOverviews[sentMessage.receiver!],
                        lastMessage: sentMessage,
                    },
                },
            }));

            return true;
        } catch (error) {
            set({
                isSendingMessage: false,
            });
            return false;
        }
    },

    getMessages: async (endpoint) => {
        set({
            isLoadingMessages: true,
        });
        http.get<Message[]>(endpoint)
            .then((response) => {
                set({ messages: response });
            })
            .catch((error) => {
                set({
                    loadingError: error.message,
                });
            });
        set({
            isLoadingMessages: false,
        });
    },

    getChatOverviews: async () => {
        try {
            set({ isLoadingOverviews: true });
            const response =
                await http.get<ChatOverview[]>('/messages/overview');

            const chatOverviewsMap = response.reduce(
                (acc, chat) => {
                    acc[chat.userId] = chat;
                    return acc;
                },
                {} as Record<string, ChatOverview>,
            );

            // Calculate total unread count
            const totalUnread = response.reduce(
                (total, chat) => total + chat.unreadCount,
                0,
            );

            set({
                chatOverviews: chatOverviewsMap,
                totalUnreadCount: totalUnread,
                isLoadingOverviews: false,
            });
            return true;
        } catch (error) {
            set({ isLoadingOverviews: false });
            return false;
        }
    },

    addUserToChatOverviews: (
        userId: string,
        firstname: string,
        lastname: string,
    ) => {
        set((state) => ({
            chatOverviews: {
                ...state.chatOverviews,
                [userId]: {
                    userId,
                    firstname,
                    lastname,
                    lastMessage: null,
                    unreadCount: 0,
                },
            },
        }));
    },

    removeUserFromChatOverviews: (userId: string) => {
        set((state) => {
            const newChatOverviews = { ...state.chatOverviews };
            delete newChatOverviews[userId];
            return {
                chatOverviews: newChatOverviews,
            };
        });
    },

    getChatsSortedByLastMessage: () => {
        const state = get();
        return Object.values(state.chatOverviews).sort((a, b) => {
            // Handle null lastMessage cases
            if (!a.lastMessage && !b.lastMessage) return 0;
            if (!a.lastMessage) return 1; // Push chats without messages to bottom
            if (!b.lastMessage) return -1;

            // Compare timestamps for chats with messages
            const aTimestamp = new Date(a.lastMessage.timestamp).getTime();
            const bTimestamp = new Date(b.lastMessage.timestamp).getTime();

            return bTimestamp - aTimestamp; // Latest message first (descending order)
        });
    },

    markMessagesAsRead: async (userId: string) => {
        try {
            await http.patch<any>(`/messages/from/${userId}/read-status`);

            set((state) => {
                const currentUnread =
                    state.chatOverviews[userId]?.unreadCount || 0;
                return {
                    chatOverviews: {
                        ...state.chatOverviews,
                        [userId]: {
                            ...state.chatOverviews[userId],
                            unreadCount: 0,
                        },
                    },
                    totalUnreadCount: state.totalUnreadCount - currentUnread,
                };
            });
            return true;
        } catch (error) {
            return false;
        }
    },

    subscribeToMessages: (socket: Socket) => {
        if (socket) {
            socket.on('newMessage', async (message: Message) => {
                const currentlySelectedUser = get().currentlySelectedUserId;
                if (currentlySelectedUser === message.sender) {
                    // If the currently selected user is the sender, add the message to the messages array and mark as read in backend
                    http.patch<any>(
                        `/messages/${message._id}/read-status`,
                    ).catch((error) => {
                        console.error('Error marking message as read:', error);
                    });
                    set((state) => ({
                        messages: [...state.messages, message],
                        chatOverviews: {
                            ...state.chatOverviews,
                            [message.sender]: {
                                ...state.chatOverviews[message.sender],
                                lastMessage: message,
                            },
                        },
                    }));
                } else {
                    if (!get().chatOverviews[message.sender]) {
                        // If the sender is not in chatOverviews, then out of range of subscription plan
                        return;
                    }
                    
                    set((state) => ({
                        chatOverviews: {
                            ...state.chatOverviews,
                            [message.sender]: {
                                ...state.chatOverviews[message.sender],
                                lastMessage: message,
                                unreadCount:
                                    (state.chatOverviews[message.sender]
                                        ?.unreadCount || 0) + 1,
                            },
                        },
                        totalUnreadCount: state.totalUnreadCount + 1,
                    }));
                }
            });
        }
    },

    unsubscribeFromMessages: (socket: Socket) => {
        if (socket) {
            socket.off('newMessage');
        }
    },
}));

export default useChatStore;

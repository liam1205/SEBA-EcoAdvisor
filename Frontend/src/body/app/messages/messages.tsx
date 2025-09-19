import React, { useEffect, useState } from 'react';
import { InputText } from 'primereact/inputtext';
import { InputIcon } from 'primereact/inputicon';
import { IconField } from 'primereact/iconfield';
import { Divider } from 'primereact/divider';
import { Avatar } from 'primereact/avatar';
import MessageContainer from '../../shared-components/message-container';
import { useSpinner } from '../../../utils/SpinnerProvider';
import useChatStore from '../../../stores/chat-store';
import { Badge } from 'primereact/badge';
import MessageFileMenu from './message-file-menu';

const Messages = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const { showSpinner, hideSpinner } = useSpinner();

    const {
        chatOverviews,
        markMessagesAsRead,
        setCurrentlySelectedUserId,
        getChatsSortedByLastMessage,
        isLoadingOverviews,
        currentlySelectedUserId,
    } = useChatStore();

    //deselect user on unmount
    useEffect(() => {
        return () => {
            setCurrentlySelectedUserId(null);
        };
    }, [setCurrentlySelectedUserId]);

    useEffect(() => {
        if (isLoadingOverviews) {
            showSpinner();
        } else {
            hideSpinner();
        }
    }, [isLoadingOverviews, showSpinner, hideSpinner]);

    const handleSelectChat = async (
        e: React.MouseEvent<HTMLDivElement>,
        houseownerId: string,
    ) => {
        // setSelectedHouseowner(customer);
        setCurrentlySelectedUserId(houseownerId);
        const chatOverview = chatOverviews[houseownerId];
        if (chatOverview && chatOverview.unreadCount > 0) {
            try {
                await markMessagesAsRead(houseownerId);
            } catch (error) {
                console.error('Failed to mark messages as read:', error);
            }
        }
    };

    return (
        <>
            <div className='flex h-full pl-2'>
                {/* Display all customer chats */}
                <div className='flex max-w-90 min-w-50 flex-col overflow-y-auto'>
                    <div>
                        <h2 className='mb-4 text-3xl font-bold'>Messages</h2>
                        <IconField iconPosition='left'>
                            <InputIcon className='pi pi-search'> </InputIcon>
                            <InputText
                                id='searchterm'
                                name='searchTerm'
                                value={searchTerm}
                                className='h-9 w-full'
                                placeholder='Search customer'
                                onChange={(e) => {
                                    setSearchTerm(e.target.value);
                                }}
                            />
                        </IconField>
                    </div>
                    <Divider layout='horizontal' className='mb-8'></Divider>
                    <div>
                        {getChatsSortedByLastMessage().map((chatOverview) => {
                            return (
                                <React.Fragment
                                    key={`${chatOverview.userId}-fragment`}
                                >
                                    {(chatOverview.firstname ?? '')
                                        .concat(
                                            ' ',
                                            chatOverview.lastname ?? '',
                                        )
                                        .toLowerCase()
                                        .includes(searchTerm.toLowerCase()) ? (
                                        <div
                                            onClick={(e) =>
                                                handleSelectChat(
                                                    e,
                                                    chatOverview.userId,
                                                )
                                            }
                                            key={chatOverview.userId}
                                            className={`mb-2 cursor-pointer rounded-lg p-4 shadow transition ${currentlySelectedUserId === chatOverview.userId ? 'bg-green-100' : 'bg-white hover:bg-gray-50'}`}
                                        >
                                            <div className='flex items-center gap-3'>
                                                <Avatar
                                                    size='large'
                                                    shape='circle'
                                                    className='bg-green-200 text-lg font-bold text-green-900'
                                                    label={`${chatOverview.firstname?.[0]}${chatOverview.lastname?.[0]}`}
                                                />
                                                {/* Name */}
                                                <div className='min-w-0 flex-1'>
                                                    <div className='truncate font-semibold text-gray-900'>
                                                        {chatOverview.firstname}{' '}
                                                        {chatOverview.lastname}
                                                    </div>
                                                </div>
                                                {chatOverview.unreadCount >
                                                    0 && (
                                                    <Badge
                                                        value={
                                                            chatOverview.unreadCount
                                                        }
                                                        className='ml-2'
                                                    />
                                                )}
                                            </div>

                                            {/* Last message preview with timestamp */}
                                            <div className='mt-4 flex items-center justify-between'>
                                                {chatOverview.lastMessage ? (
                                                    <>
                                                        <div className='mr-2 flex-1 truncate text-sm text-gray-500'>
                                                            {chatOverview
                                                                .lastMessage
                                                                .isFile ? (
                                                                <>
                                                                    <span className='pi pi-paperclip mr-2'></span>
                                                                    <span>
                                                                        {chatOverview
                                                                            .lastMessage
                                                                            .filename ||
                                                                            'File attachment'}
                                                                    </span>
                                                                </>
                                                            ) : (
                                                                chatOverview
                                                                    .lastMessage
                                                                    .content
                                                            )}
                                                        </div>
                                                        <div className='text-xs whitespace-nowrap text-gray-400'>
                                                            {new Date(
                                                                chatOverview.lastMessage.timestamp,
                                                            ).toLocaleString(
                                                                navigator.language,
                                                                {
                                                                    month: 'short',
                                                                    day: 'numeric',
                                                                    hour: '2-digit',
                                                                    minute: '2-digit',
                                                                    hour12: true,
                                                                },
                                                            )}
                                                        </div>
                                                    </>
                                                ) : (
                                                    <span className='text-sm text-gray-500 italic'>
                                                        No messages yet
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    ) : null}
                                </React.Fragment>
                            );
                        })}
                    </div>
                </div>
                <Divider className='mr-0 ml-5' layout='vertical'></Divider>
                {currentlySelectedUserId ? (
                    <MessageContainer
                        receiverId={currentlySelectedUserId}
                        endpoint={`/messages/by-houseowner/${currentlySelectedUserId}`}
                        FileMenuComponent={MessageFileMenu}
                    />
                ) : (
                    <></>
                )}
            </div>
        </>
    );
};

export default Messages;

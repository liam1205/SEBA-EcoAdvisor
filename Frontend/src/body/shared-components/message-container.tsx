import { Button } from 'primereact/button';
import {
    FileUpload,
    type FileUploadFile,
    type FileUploadSelectEvent,
} from 'primereact/fileupload';
import { InputTextarea } from 'primereact/inputtextarea';
import { useAuth } from '../../utils/AuthProvider';
import useChatStore from '../../stores/chat-store';
import React, { useEffect, useRef, useState } from 'react';
import { Chip } from 'primereact/chip';
import { isBeforeDay } from '../../../services/dateComparison';
import { useToast } from '../../utils/ToastProvider';
import type { Message } from '../../types/Message';
import { http } from '../../../services/http';
import { useSpinner } from '../../utils/SpinnerProvider';
import { Avatar } from 'primereact/avatar';

interface MessageContainerProps {
    receiverId: string | null;
    endpoint: string;
    FileMenuComponent?: React.ComponentType<{
        houseownerId: string;
        messageId: string;
    }>;
}

const MessageContainer: React.FC<MessageContainerProps> = ({
    receiverId: receiverId,
    endpoint,
    FileMenuComponent,
}) => {
    const { user, isUserLoadingFromStorage } = useAuth();
    const {
        currentlySelectedUserId,
        messages,
        getMessages,
        sendMessage,
        isLoadingMessages,
        isSendingMessage,
        loadingError,
        chatOverviews,
        isLoadingOverviews,
    } = useChatStore();
    const [text, setText] = useState('');
    const messagesEndRef = useRef<HTMLDivElement | null>(null);
    const { showToast } = useToast();
    const fileUploadReference = useRef<FileUpload>(null);
    const [numberOfUploadedDocuments, setNumberOfUploadedDocuments] =
        useState(0);
    const [isUploadFilesOpen, setIsUploadFilesOpen] = useState(false);

    const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
    const ALLOWED_FILE_TYPES = ['application/pdf'];
    const { showSpinner, hideSpinner } = useSpinner();

    // Instantly scroll on first complete message load
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'auto' });
    }, [messages]);

    useEffect(() => {
        getMessages(endpoint);
    }, [receiverId]);

    useEffect(() => {
        if (isUserLoadingFromStorage || isLoadingMessages) {
            showSpinner();
        } else {
            hideSpinner();
            if (loadingError) {
                showToast({
                    severity: 'error',
                    summary: 'Unable to load the messages',
                    detail: 'Please try again.',
                    life: 3000,
                });
            }
        }
    }, [isUserLoadingFromStorage, isLoadingMessages, loadingError]);

    const onSelectedFile = (event: FileUploadSelectEvent) => {
        setNumberOfUploadedDocuments(event.files.length);
    };

    const onClear = () => {
        setNumberOfUploadedDocuments(0);
    };

    const onRemove = () => {
        setNumberOfUploadedDocuments((value) => value - 1);
    };

    const onValidationFail = (file: FileUploadFile) => {
        if (file.size > MAX_FILE_SIZE) {
            showToast({
                severity: 'error',
                summary: 'File too large',
                detail: 'The selected file exceeds the 10 MB limit.',
                life: 3000,
            });
        }
    };

    const onBeforeSelect = (e: FileUploadSelectEvent) => {
        let event = e.originalEvent;
        event = event as React.ChangeEvent<HTMLInputElement>;
        const files = event.target.files!;
        const file = files[0];
        if (file) {
            const isPdf = file.type === 'application/pdf';
            if (!isPdf) {
                showToast({
                    severity: 'error',
                    summary: 'Invalid file type',
                    detail: 'Only PDFs are allowed.',
                    life: 3000,
                });
                return false;
            }
        }
    };

    const handleSendMessage = async () => {
        if (isSendingMessage) {
            return;
        }
        if (user) {
            const newMessage: Message = {
                sender: user.id,
                receiver: receiverId || '',
                content: text,
                timestamp: new Date().toISOString(),
                isFile: false,
            };
            let hasSend;
            if (numberOfUploadedDocuments > 0) {
                const files = fileUploadReference.current!.getFiles();
                const file = files[0];
                newMessage.isFile = true;
                hasSend = await sendMessage(newMessage, file);
            } else {
                hasSend = await sendMessage(newMessage);
            }
            if (hasSend) {
                fileUploadReference.current!.clear();
                setText('');
            } else {
                showToast({
                    severity: 'error',
                    summary: 'Unable to send message',
                    detail: 'Please try again.',
                    life: 3000,
                });
            }
        } else {
            showToast({
                severity: 'error',
                summary: 'Unable to send message',
                detail: 'Please try again.',
                life: 3000,
            });
        }
    };

    const handleFileClick = (message: Message) => {
        http.get<{ url: string }>(`/messages/${message._id}/file`)
            .then((response) => {
                window.open(response.url, '_blank');
            })
            .catch(() => {
                showToast({
                    severity: 'error',
                    summary: 'Unable to open file',
                    detail: 'Please try again.',
                    life: 3000,
                });
            });
    };

    const handleDisplayUpload = () => {
        setIsUploadFilesOpen((value) => !value);
        if (fileUploadReference.current) {
            fileUploadReference.current.clear();
        }
    };

    const emptyUploadTemplate = (
        <p className='mt-2 text-xs text-gray-500'>
            Only <span className='font-semibold'>PDF</span> files with a maximum
            size of <span className='font-semibold'>10MB</span> are allowed.
        </p>
    );

    const inputAreaTemplate = (
        <div className='border-t border-gray-200 bg-white px-4 py-3'>
            <div className='flex items-center justify-between gap-3'>
                <Button
                    icon={isUploadFilesOpen ? 'pi pi-minus' : 'pi pi-paperclip'}
                    onClick={handleDisplayUpload}
                ></Button>
                <FileUpload
                    mode='advanced'
                    className={`flex-1 ${isUploadFilesOpen ? '' : 'hidden'}`}
                    ref={fileUploadReference}
                    pt={{
                        uploadButton: {
                            root: {
                                className: 'hidden',
                            },
                        },
                        buttonbar: {
                            className: 'pt-3 pb-3',
                        },
                        progressbar: {
                            root: {
                                className: 'hidden',
                            },
                        },
                        content: {
                            className: 'pt-3 pb-3',
                        },
                        badge: {
                            root: {
                                className: 'hidden',
                            },
                        },
                        actions: {
                            className: 'flex-initial',
                        },
                    }}
                    emptyTemplate={emptyUploadTemplate}
                    accept={ALLOWED_FILE_TYPES.join(',')}
                    maxFileSize={MAX_FILE_SIZE}
                    customUpload
                    onSelect={onSelectedFile}
                    onRemove={onRemove}
                    onClear={onClear}
                    onBeforeSelect={onBeforeSelect}
                    onValidationFail={onValidationFail}
                />
                <InputTextarea
                    autoResize
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    className={`border-rounded flex-1 p-2 ${isUploadFilesOpen ? 'hidden' : ''}`}
                    placeholder='Type your message here...'
                />
                <Button
                    onClick={handleSendMessage}
                    className='ml-3 p-2'
                    icon='pi pi-send'
                    label={isSendingMessage ? 'Sending' : 'Send'}
                    disabled={
                        (!text.trim() && numberOfUploadedDocuments == 0) ||
                        isSendingMessage
                    }
                />
            </div>
        </div>
    );

    const noMessagesTemplate = (
        <div className='flex flex-1 flex-col items-center justify-center p-4'>
            <p className='text-gray-500'>No messages yet.</p>
        </div>
    );

    const loadingErrorTemplate = (
        <div className='flex flex-1 flex-col items-center justify-center p-4'>
            <p className='text-gray-500'>
                An error occurred while loading messages. Please try again.
            </p>
        </div>
    );

    const messagesTemplate = (
        <div className='flex flex-1 flex-col overflow-auto p-4'>
            <ul className='flex flex-col gap-2'>
                {messages.map((message, index) => {
                    const isOwn = message.sender === user?.id;
                    const messageDate = new Date(message.timestamp);

                    let previousMessageDate = null;
                    if (index >= 1) {
                        const previousMessage = messages[index - 1];
                        previousMessageDate = new Date(
                            previousMessage.timestamp,
                        );
                    }
                    return (
                        <React.Fragment key={`${index}-fragment`}>
                            {!previousMessageDate ||
                            isBeforeDay(previousMessageDate, messageDate) ? (
                                <li
                                    key={`${index}-day`}
                                    className='flex justify-center p-2'
                                >
                                    <Chip
                                        label={messageDate.toLocaleDateString(
                                            navigator.language,
                                            {
                                                year: 'numeric',
                                                month: 'numeric',
                                                day: 'numeric',
                                            },
                                        )}
                                    ></Chip>
                                </li>
                            ) : null}
                            <li
                                key={index}
                                className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}
                            >
                                <div
                                    className={`max-w-xs rounded-2xl px-4 py-2 shadow md:max-w-md ${
                                        isOwn
                                            ? 'rounded-br-none bg-green-200 text-gray-900'
                                            : 'rounded-bl-none border border-gray-200 bg-white text-gray-900'
                                    }`}
                                >
                                    <div className='mb-1 flex items-center'>
                                        <span className='text-xs text-gray-500'>
                                            {messageDate.toLocaleTimeString(
                                                navigator.language,
                                                {
                                                    hour: '2-digit',
                                                    minute: '2-digit',
                                                },
                                            )}
                                        </span>
                                        {FileMenuComponent &&
                                            message.isFile &&
                                            currentlySelectedUserId && (
                                                <span className='ml-auto'>
                                                    <FileMenuComponent
                                                        houseownerId={
                                                            currentlySelectedUserId
                                                        }
                                                        messageId={
                                                            message._id || ''
                                                        }
                                                    />
                                                </span>
                                            )}
                                    </div>
                                    {message.isFile ? (
                                        <div
                                            className='flex cursor-pointer items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2'
                                            onClick={() =>
                                                handleFileClick(message)
                                            }
                                            title='Open file'
                                        >
                                            <i className='pi pi-paperclip text-lg text-blue-500' />
                                            <div className='border-0 bg-transparent p-0 font-medium break-all text-blue-700 underline hover:text-blue-900'>
                                                {message.filename ||
                                                    'Download file'}
                                            </div>
                                        </div>
                                    ) : (
                                        <div className='break-words'>
                                            {message.content}
                                        </div>
                                    )}
                                </div>
                            </li>
                        </React.Fragment>
                    );
                })}
                <div ref={messagesEndRef} />
            </ul>
        </div>
    );

    const headerTemplate = (
        <div className='flex w-full items-start border-b border-gray-200 bg-white px-4 py-3'>
            {currentlySelectedUserId && !isLoadingOverviews && (
                <div className='flex items-center gap-4'>
                    {chatOverviews[currentlySelectedUserId].profilePicture ? (
                        <Avatar
                            image={
                                chatOverviews[currentlySelectedUserId]
                                    .profilePicture
                            }
                            size='large'
                            shape='circle'
                        />
                    ) : (
                        <Avatar
                            icon='pi pi-user'
                            shape='circle'
                            style={{
                                backgroundColor: 'var(--primary-color)',
                                color: 'white',
                            }}
                        />
                    )}
                    <p className='text-lg font-semibold'>
                        {chatOverviews[currentlySelectedUserId].firstname ?? ''}{' '}
                        {chatOverviews[currentlySelectedUserId].lastname ?? ''}
                    </p>
                </div>
            )}
        </div>
    );

    return (
        <div className='flex flex-1 flex-col'>
            {headerTemplate}
            {loadingError
                ? loadingErrorTemplate
                : messages.length === 0
                  ? noMessagesTemplate
                  : messagesTemplate}

            {/* Input area */}
            {inputAreaTemplate}
        </div>
    );
};

export default MessageContainer;

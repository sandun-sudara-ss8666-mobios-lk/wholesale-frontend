import React, { useEffect, useRef, useState, useCallback } from 'react';
import {Box, Typography, TextField, IconButton, Paper, CircularProgress, Avatar} from '@mui/material';
import { Send } from 'lucide-react';
import MessageService from '../../service/messaging/Messaging.js';
import { useSelector } from "react-redux";
import  Dialog from "../../assets/dialog.png"
import { useThemeConfig } from "../../context/themeHooks.js";

const ChatWindow = ({ selectedVendor, onMessageSent, handleManualRefresh }) => {
    const { themeConfig } = useThemeConfig();
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [loadingMessages, setLoadingMessages] = useState(false);
    const [error, setError] = useState(null);
    const listRef = useRef(null);
    const { user: userAllDetails } = useSelector((state) => state.user);

    const fetchMessages = useCallback(async () => {
        if (!selectedVendor || !userAllDetails?.id) return;

        setLoadingMessages(true);
        try {
            const requestBody = {
                userId: userAllDetails.id,
                vendorId: selectedVendor.vendor.id,
                chatType: "GENERAL",
                page: 1,
                limit: 50,
                sortBy: "created_datetime",
                sortOrder: "desc",
            };

            const response = await MessageService.getMessages(requestBody);
            const messagesData = response?.data?.data;
            setMessages(messagesData.sort((a, b) => new Date(a.created_datetime) - new Date(b.created_datetime)));
            handleManualRefresh();
        } catch (error) {
            setError("");
        } finally {
            setLoadingMessages(false);
        }
    }, [userAllDetails?.id, selectedVendor?.id]);

    useEffect(() => {
        fetchMessages();
    }, [fetchMessages]);

    const handleNewMessage = (newMessage) => {
        setMessages((prevMessages) => {
            const updatedMessages = [...prevMessages, newMessage];
            return updatedMessages.sort((a, b) => new Date(a.created_datetime) - new Date(b.created_datetime));
        });
    };

    const handleSendMessage = async () => {
        if (!newMessage.trim() || !selectedVendor || !userAllDetails?.id) return;
        const adjustedTime = new Date();
        adjustedTime.setHours(adjustedTime.getHours() );

        const tempMessage = {
            id: Date.now(),
            userId: userAllDetails.id,
            vendorId: selectedVendor.vendor.id,
            sender_type: "USER",
            message: newMessage,
            created_datetime: adjustedTime.toISOString(),
            isTemporary: true, // To identify unsynced messages
        };

        setMessages((prev) => [...prev, tempMessage]);
        setNewMessage('');

        try {
            const requestBody = {
                userId: userAllDetails.id,
                vendorId: selectedVendor.vendor.id,
                senderType: "USER",
                message: newMessage,
                chatType: "GENERAL",
            };

            const response = await MessageService.sendMessages(requestBody);

            if (response.data.status === 201) {
                const sentMessage = response.data.data;
                setMessages((prev) =>
                    prev.map((msg) => (msg.id === tempMessage.id ? sentMessage : msg))
                );
                if (onMessageSent) onMessageSent(sentMessage);
                
            }
            handleManualRefresh();
        } catch (error) {
            console.error("Error sending message:", error);
            setMessages((prev) =>
                prev.map((msg) =>
                    msg.id === tempMessage.id ? { ...msg, error: true } : msg
                )
            );
        }
    };

    useEffect(() => {
        if (listRef.current) {
            listRef.current.scrollTop = listRef.current.scrollHeight;
        }
    }, [messages]);

    const formatTime = (dateString) => {
        const adjustedDate = new Date(dateString);
        adjustedDate.setHours(adjustedDate.getHours()); // Subtract 1 hour
        return adjustedDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };



    return (
        <Box sx={{ height: '485px', display: 'flex', flexDirection: 'column', overflow: 'auto', p: 2 }}>
            {selectedVendor ? (
                <>
                    <Box sx={{ borderBottom: 1, borderColor: 'divider',display:"flex",gap:2,alignItems:'center',pb:1 }}>
                        <Avatar src={`${process.env.NEXT_PUBLIC_BASE_URL}/media/${selectedVendor?.vendor?.shop?.image}?type=profile`} alt={selectedVendor.vendor.f_name} />
                        <Typography variant="h6" fontWeight={600} mb>
                            {selectedVendor?.vendor?.shop?.name}
                        </Typography>
                    </Box>

                    <Box sx={{ flex: 1, overflow: 'auto', p: 2, height: '400px' }} ref={listRef}>
                        {loadingMessages ? (
                            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
                                <CircularProgress />
                            </Box>
                        ) : error ? (
                            <Typography color="error" align="center">{error}</Typography>
                        ) : messages.length > 0 ? (
                            messages.map((message) => (
                                <Box
                                    key={message.id}
                                    sx={{
                                        display: 'flex',
                                        justifyContent: message.sender_type === 'USER' ? 'flex-end' : 'flex-start',
                                        mb: 2,
                                    }}
                                >
                                    <Paper
                                        sx={{
                                            p: 2,
                                            bgcolor: message.sender_type === 'USER' ? 'primary.main' : 'grey.100',
                                            color: message.sender_type === 'USER' ? 'white' : 'text.primary',
                                            maxWidth: '70%',
                                        }}
                                    >
                                        <Typography variant="body1">{message.message}</Typography>
                                        <Box sx={{ display: 'flex', alignItems: 'center',justifyContent:'end',gap:"2px" }}>
                                        <Typography variant="caption" sx={{ display: 'block', mt: 0.5, opacity: 0.7 }}>
                                            {formatTime(message.created_datetime)}

                                        </Typography>
                                        </Box>
                                    </Paper>
                                    {/* Render ticks if message is from the user */}
                                </Box>
                            ))
                        ) : (
                            <Typography align="center" sx={{ p: 3 }}>No messages found</Typography>
                        )}
                    </Box>

                    <Box sx={{ p: 2, borderTop: 1, borderColor: 'divider', display: 'flex', gap: 1 }}>
                        <TextField
                            fullWidth
                            value={newMessage}
                            onChange={(e) => setNewMessage(e.target.value)}
                            placeholder="Type a message..."
                            onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                        />
                        <IconButton
                            onClick={handleSendMessage}
                            disabled={!newMessage.trim()}
                            color="primary"
                        >
                            <Send size={20} />
                        </IconButton>
                    </Box>
                </>
            ) : (
                <Box sx={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
                    <img src={Dialog.src} alt="Empty Chat" style={{ width: '100px', height: '100px' }} />
                    <Typography variant="subtitle2" color={themeConfig.colors.text.disabled}>Select a vendor to start chatting</Typography>
                </Box>
            )}
        </Box>
    );
};

export default ChatWindow;

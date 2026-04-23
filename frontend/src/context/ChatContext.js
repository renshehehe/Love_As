import React, { createContext, useState, useCallback, useEffect } from 'react';
import api from '../utils/api';

export const ChatContext = createContext();

export const ChatProvider = ({ children }) => {
  const [conversations, setConversations] = useState([]);
  const [currentConversation, setCurrentConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  // Fetch all conversations
  const fetchConversations = useCallback(async () => {
    try {
      setLoading(true);
      console.log('Fetching conversations...');
      const res = await api.get('/chat/conversations');
      console.log('Conversations fetched:', res.data);
      setConversations(res.data || []);
    } catch (err) {
      console.error('Error fetching conversations:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch messages for a conversation
  const fetchMessages = useCallback(async (conversationUserId) => {
    try {
      console.log('Fetching messages for conversation:', conversationUserId);
      const res = await api.get(`/chat/messages/${conversationUserId}`);
      console.log('Messages fetched:', res.data);
      setMessages(res.data || []);
      setCurrentConversation(conversationUserId);
    } catch (err) {
      console.error('Error fetching messages:', err);
      setMessages([]);
    }
  }, []);

  // Send a message
  const sendMessage = useCallback(async (receiverId, content) => {
    try {
      console.log('Sending message to:', receiverId, 'Content:', content);
      const res = await api.post('/chat/send', {
        receiverId,
        content
      });
      console.log('Message sent response:', res.data);
      const newMessage = res.data.data;
      setMessages(prev => [...prev, newMessage]);
      
      // Update conversation
      const conversationIndex = conversations.findIndex(c => c.userId === receiverId);
      if (conversationIndex !== -1) {
        const updatedConv = { ...conversations[conversationIndex] };
        updatedConv.lastMessage = newMessage;
        const updatedConversations = [...conversations];
        updatedConversations[conversationIndex] = updatedConv;
        setConversations(updatedConversations);
      }
      
      return newMessage;
    } catch (err) {
      console.error('Error sending message:', err);
      throw err;
    }
  }, [conversations]);

  // Delete a message
  const deleteMessage = useCallback(async (messageId) => {
    try {
      await api.delete(`/chat/messages/${messageId}`);
      setMessages(prev => prev.filter(m => m.id !== messageId));
    } catch (err) {
      console.error('Error deleting message:', err);
    }
  }, []);

  // Mark messages as read
  const markMessagesAsRead = useCallback(async (conversationUserId) => {
    try {
      await api.patch(`/chat/messages/${conversationUserId}/read`);
      // Update unread count in conversations
      setConversations(prev =>
        prev.map(c =>
          c.userId === conversationUserId ? { ...c, unreadCount: 0 } : c
        )
      );
    } catch (err) {
      console.error('Error marking messages as read:', err);
    }
  }, []);

  // Start new conversation / get or create
  const startConversation = useCallback(async (userId) => {
    try {
      console.log('Starting conversation with:', userId);
      // Set current conversation
      setCurrentConversation(userId);
      
      // Fetch existing messages
      const res = await api.get(`/chat/messages/${userId}`);
      console.log('Fetched messages for conversation:', res.data);
      setMessages(res.data || []);
      
      // Mark as read after loading messages
      try {
        await api.patch(`/chat/messages/${userId}/read`);
        // Update unread count in conversations
        setConversations(prev => 
          prev.map(c =>
            c.userId === userId ? { ...c, unreadCount: 0 } : c
          )
        );
      } catch (err) {
        console.error('Error marking messages as read:', err);
      }
    } catch (err) {
      console.error('Error starting conversation:', err);
      setMessages([]);
    }
  }, []);

  // Fetch conversations on mount
  useEffect(() => {
    fetchConversations();

    // Set up polling every 5 seconds
    const interval = setInterval(fetchConversations, 5000);

    return () => clearInterval(interval);
  }, [fetchConversations]);

  return (
    <ChatContext.Provider
      value={{
        conversations,
        currentConversation,
        messages,
        loading,
        fetchConversations,
        fetchMessages,
        sendMessage,
        deleteMessage,
        markMessagesAsRead,
        startConversation
      }}
    >
      {children}
    </ChatContext.Provider>
  );
};

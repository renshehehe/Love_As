import React, { useContext, useState, useEffect, useRef } from 'react';
import { AuthContext } from '../context/AuthContext';
import { ChatContext } from '../context/ChatContext';
import '../styles/Chat.css';

const Chat = () => {
  const { user } = useContext(AuthContext);
  const {
    conversations,
    currentConversation,
    messages,
    sendMessage,
    deleteMessage,
    startConversation
  } = useContext(ChatContext);

  const [messageInput, setMessageInput] = useState('');
  const [showChat, setShowChat] = useState(false);
  const [viewingConversation, setViewingConversation] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!messageInput.trim() || !currentConversation) return;

    try {
      await sendMessage(currentConversation, messageInput);
      setMessageInput('');
    } catch (err) {
      console.error('Error sending message:', err);
    }
  };

  const handleSelectConversation = async (conversationUserId) => {
    await startConversation(conversationUserId);
    setViewingConversation(true);
    // markMessagesAsRead is already called in startConversation
  };

  const handleBackToConversations = () => {
    setViewingConversation(false);
  };

  const currentUserConversation = conversations.find(c => c.userId === currentConversation);

  return (
    <div className="chat-container">
      <button
        className="chat-toggle-btn"
        onClick={() => setShowChat(!showChat)}
        title="Chat"
      >
        💬
        {conversations.some(c => c.unreadCount > 0) && (
          <span className="chat-badge">
            {conversations.reduce((sum, c) => sum + c.unreadCount, 0)}
          </span>
        )}
      </button>

      {showChat && (
        <div className="chat-panel">
          {!viewingConversation ? (
            <>
              {/* Conversations List View */}
              <div className="chat-header">
                <h3>Messages</h3>
                <button
                  className="close-btn"
                  onClick={() => setShowChat(false)}
                  title="Close"
                >
                  ✕
                </button>
              </div>

              <div className="conversations-list">
                {conversations.length === 0 ? (
                  <div className="empty-conversations">
                    <p>No {user?.role === 'buyer' ? 'suppliers' : 'buyers'} available</p>
                  </div>
                ) : (
                  conversations.map(conv => (
                    <div
                      key={conv.userId}
                      className={`conversation-item ${conv.unreadCount > 0 ? 'unread' : ''}`}
                      onClick={() => handleSelectConversation(conv.userId)}
                    >
                      <div className="conversation-avatar">{conv.userName.charAt(0).toUpperCase()}</div>
                      <div className="conversation-info">
                        <div className="conversation-name">{conv.userName}</div>
                        <div className="conversation-preview">
                          {conv.lastMessage?.content?.substring(0, 50) || 'No messages yet'}
                        </div>
                      </div>
                      {conv.unreadCount > 0 && (
                        <span className="unread-badge">{conv.unreadCount}</span>
                      )}
                    </div>
                  ))
                )}
              </div>
            </>
          ) : (
            <>
              {/* Messages View */}
              <div className="messages-header-mobile">
                <button className="back-btn" onClick={handleBackToConversations}>
                  ← Back
                </button>
                <h3>{currentUserConversation?.userName || 'Unknown'}</h3>
                <button className="menu-btn" title="Menu">
                  ⋮
                </button>
              </div>

              <div className="messages-list">
                {messages && messages.length > 0 ? (
                  messages.map(message => (
                    <div
                      key={message.id}
                      className={`message ${
                        message.senderId === user?.id ? 'sent' : 'received'
                      }`}
                    >
                      <div className="message-content">
                        <p>{message.content}</p>
                      </div>
                      <div className="message-time">
                        {new Date(message.createdAt).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="no-messages-yet">
                    <p>Start the conversation!</p>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              <form className="message-input-form" onSubmit={handleSendMessage}>
                <input
                  type="text"
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  placeholder="Write a message"
                  className="message-input"
                />
                <button type="submit" className="send-btn">
                  Send
                </button>
              </form>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default Chat;

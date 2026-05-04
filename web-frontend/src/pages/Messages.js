import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';
import { useAuth } from '../hooks/useAuth';

const Messages = () => {
    const { user, loading } = useAuth();
    const navigate = useNavigate();
    const [conversations, setConversations] = useState([]);
    const [selectedUser, setSelectedUser] = useState(null);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const [allUsers, setAllUsers] = useState([]);
    const [showUserList, setShowUserList] = useState(false);
    const messagesEndRef = useRef(null);

    // Redirect if not logged in
    useEffect(() => {
        if (!loading && !user) {
            navigate('/login');
        }
    }, [user, loading, navigate]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    // Only load conversations if user is logged in
    useEffect(() => {
        if (user) {
            loadConversations();
            loadAllUsers();
            const interval = setInterval(() => {
                loadConversations();
                if (selectedUser) {
                    loadMessages(selectedUser.id);
                }
            }, 5000);
            return () => clearInterval(interval);
        }
    }, [user, selectedUser]);

    const loadConversations = async () => {
        try {
            const res = await API.get('/messages/conversations');
            setConversations(res.data);
            setIsLoading(false);
        } catch (err) {
            console.error('Error loading conversations:', err);
            if (err.response?.status === 401) {
                navigate('/login');
            }
            setIsLoading(false);
        }
    };

    const loadAllUsers = async () => {
        try {
            const res = await API.get('/users/all');
            if (user) {
                setAllUsers(res.data.filter(u => u.id !== user.id));
            }
        } catch (err) {
            console.error('Error loading users:', err);
            if (err.response?.status === 401) {
                navigate('/login');
            }
        }
    };

    const loadMessages = async (userId) => {
        try {
            const res = await API.get(`/messages/${userId}`);
            setMessages(res.data);
            await API.post(`/messages/mark-read/${userId}`);
        } catch (err) {
            console.error('Error loading messages:', err);
            if (err.response?.status === 401) {
                navigate('/login');
            }
        }
    };

    const sendMessage = async () => {
        if (!newMessage.trim() || sending) return;
        
        setSending(true);
        try {
            await API.post('/messages', { receiver_id: selectedUser.id, message: newMessage });
            setNewMessage('');
            await loadMessages(selectedUser.id);
            await loadConversations();
        } catch (err) {
            console.error('Error sending message:', err);
            if (err.response?.status === 401) {
                navigate('/login');
            } else {
                alert('Failed to send message');
            }
        } finally {
            setSending(false);
        }
    };

    const startNewConversation = (userData) => {
        setSelectedUser(userData);
        setShowUserList(false);
        loadMessages(userData.id);
    };

    const formatTime = (timestamp) => {
        if (!timestamp) return '';
        const date = new Date(timestamp);
        const now = new Date();
        if (date.toDateString() === now.toDateString()) {
            return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        }
        return date.toLocaleDateString();
    };

    // Show loading state
    if (loading || isLoading) {
        return <div className="text-center py-10 text-green-600 text-xl">Loading messages...</div>;
    }

    // If not logged in, don't render (will redirect)
    if (!user) {
        return null;
    }

    return (
        <div className="private-chat-container">
            <div className="private-chat-header">
                <h1 className="text-2xl font-bold text-green-800">💬 Private Messages</h1>
                <button 
                    onClick={() => setShowUserList(!showUserList)}
                    className="new-chat-btn"
                >
                    + New Conversation
                </button>
            </div>

            <div className="private-chat-body">
                {/* Conversations List */}
                <div className="private-conversations-list">
                    <div className="conversations-header">
                        <h3>My Conversations</h3>
                        <span className="conversation-count">{conversations.length}</span>
                    </div>
                    {conversations.length === 0 ? (
                        <div className="no-conversations">
                            <p>No conversations yet</p>
                            <p className="text-sm">Click "New Conversation" to start chatting</p>
                        </div>
                    ) : (
                        conversations.map(conv => (
                            <div 
                                key={conv.id}
                                onClick={() => {
                                    setSelectedUser(conv);
                                    loadMessages(conv.id);
                                }}
                                className={`private-conversation-item ${selectedUser?.id === conv.id ? 'active' : ''}`}
                            >
                                <div className="conversation-avatar">
                                    {conv.role === 'farmer' ? '👨‍🌾' : '🛒'}
                                </div>
                                <div className="conversation-info">
                                    <div className="conversation-name">
                                        {conv.name}
                                        <span className={`role-badge ${conv.role}`}>{conv.role}</span>
                                    </div>
                                    <div className="conversation-last-message">
                                        {conv.last_message?.substring(0, 40) || 'No messages yet'}
                                    </div>
                                </div>
                                <div className="conversation-right">
                                    <div className="conversation-time">
                                        {formatTime(conv.last_message_time)}
                                    </div>
                                    {conv.unread_count > 0 && (
                                        <div className="unread-badge">{conv.unread_count}</div>
                                    )}
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {/* New Chat User List */}
                {showUserList && (
                    <div className="new-chat-panel">
                        <div className="new-chat-header">
                            <h3>Start a New Conversation</h3>
                            <button onClick={() => setShowUserList(false)}>✕</button>
                        </div>
                        <div className="new-chat-list">
                            {allUsers.length === 0 ? (
                                <div className="no-users">
                                    <p>No other users found</p>
                                    <p className="text-sm">Register more users to chat</p>
                                </div>
                            ) : (
                                allUsers.map(u => (
                                    <div 
                                        key={u.id}
                                        onClick={() => startNewConversation(u)}
                                        className="new-chat-user"
                                    >
                                        <div className="user-avatar">
                                            {u.role === 'farmer' ? '👨‍🌾' : '🛒'}
                                        </div>
                                        <div className="user-info">
                                            <div className="user-name">{u.name}</div>
                                            <div className="user-details">
                                                <span className="user-role">{u.role}</span>
                                                <span className="user-location">📍 {u.location || 'Unknown'}</span>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                )}

                {/* Chat Area */}
                <div className="private-chat-area">
                    {selectedUser ? (
                        <>
                            <div className="chat-header">
                                <div className="chat-user-info">
                                    <div className="chat-avatar">
                                        {selectedUser.role === 'farmer' ? '👨‍🌾' : '🛒'}
                                    </div>
                                    <div>
                                        <div className="chat-user-name">{selectedUser.name}</div>
                                        <div className="chat-user-details">
                                            <span className="chat-user-role">{selectedUser.role}</span>
                                            <span className="chat-user-phone">📞 {selectedUser.phone || 'No phone'}</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="chat-privacy-badge">
                                    🔒 Private Conversation
                                </div>
                            </div>

                            <div className="private-messages-list">
                                {messages.length === 0 ? (
                                    <div className="no-messages">
                                        <div className="no-messages-icon">💬</div>
                                        <p>No messages yet</p>
                                        <p className="text-sm">Send a message to start the conversation</p>
                                    </div>
                                ) : (
                                    messages.map(msg => (
                                        <div key={msg.id} className={`message-wrapper ${msg.sender_id === user?.id ? 'sent' : 'received'}`}>
                                            <div className="message-bubble">
                                                <div className="message-sender-info">
                                                    <span className="sender-name">
                                                        {msg.sender_id === user?.id ? 'You' : msg.sender_name}
                                                    </span>
                                                    <span className="sender-role">
                                                        ({msg.sender_role})
                                                    </span>
                                                    <span className="message-time-header">
                                                        {formatTime(msg.sent_at)}
                                                    </span>
                                                </div>
                                                <div className="message-text">{msg.message}</div>
                                            </div>
                                        </div>
                                    ))
                                )}
                                <div ref={messagesEndRef} />
                            </div>

                            <div className="reply-area">
                                <div className="reply-container">
                                    <textarea
                                        value={newMessage}
                                        onChange={(e) => setNewMessage(e.target.value)}
                                        placeholder={`Reply to ${selectedUser.name}...`}
                                        className="reply-input"
                                        rows="2"
                                        onKeyPress={(e) => {
                                            if (e.key === 'Enter' && !e.shiftKey) {
                                                e.preventDefault();
                                                sendMessage();
                                            }
                                        }}
                                    />
                                    <button 
                                        onClick={sendMessage}
                                        disabled={sending || !newMessage.trim()}
                                        className="reply-send-btn"
                                    >
                                        {sending ? 'Sending...' : 'Send Reply'}
                                    </button>
                                </div>
                                <div className="privacy-note">
                                    🔒 This message will only be visible to you and {selectedUser.name}
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className="no-chat-selected">
                            <div className="no-chat-icon">💬</div>
                            <h3>Select a conversation</h3>
                            <p>Choose a user from the left to start messaging</p>
                        </div>
                    )}
                </div>
            </div>

            {/* WhatsApp Section */}
            <div className="whatsapp-section">
                <div className="whatsapp-card">
                    <div className="whatsapp-icon">📱</div>
                    <div className="whatsapp-info">
                        <h4>Join Our WhatsApp Community</h4>
                        <p>Connect with farmers and buyers in our official WhatsApp group</p>
                    </div>
                    <a 
                        href="https://chat.whatsapp.com/GYbV5OtWRNdKmGkV9msi2P" 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="whatsapp-btn"
                    >
                        Join Group
                    </a>
                </div>
            </div>
        </div>
    );
};

export default Messages;
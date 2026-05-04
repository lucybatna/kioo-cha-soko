import React, { useState, useEffect, useRef } from 'react';
import API from '../services/api';
import { useAuth } from '../hooks/useAuth';

const GroupChat = () => {
    const { user } = useAuth();
    const [groups, setGroups] = useState([]);
    const [selectedGroup, setSelectedGroup] = useState(null);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const [members, setMembers] = useState([]);
    const [showMembers, setShowMembers] = useState(false);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    useEffect(() => {
        loadGroups();
    }, []);

    useEffect(() => {
        if (selectedGroup) {
            loadMessages(selectedGroup.id);
            loadMembers(selectedGroup.id);
        }
    }, [selectedGroup]);

    const loadGroups = async () => {
        try {
            const res = await API.get('/groups');
            setGroups(res.data);
            setLoading(false);
            if (res.data.length > 0) {
                setSelectedGroup(res.data[0]);
            }
        } catch (err) {
            console.error('Error loading groups:', err);
            setLoading(false);
        }
    };

    const loadMessages = async (groupId) => {
        try {
            const res = await API.get(`/groups/${groupId}/messages`);
            setMessages(res.data);
        } catch (err) {
            console.error('Error loading messages:', err);
        }
    };

    const loadMembers = async (groupId) => {
        try {
            const res = await API.get(`/groups/${groupId}/members`);
            setMembers(res.data);
        } catch (err) {
            console.error('Error loading members:', err);
        }
    };

    const sendMessage = async () => {
        if (!newMessage.trim() || sending) return;
        
        setSending(true);
        try {
            await API.post(`/groups/${selectedGroup.id}/messages`, { message: newMessage });
            setNewMessage('');
            await loadMessages(selectedGroup.id);
        } catch (err) {
            console.error('Error sending message:', err);
            alert('Failed to send message');
        } finally {
            setSending(false);
        }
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

    const getGroupIcon = (group) => {
        if (group.type === 'farmers') return '🌾';
        if (group.type === 'buyers') return '🛒';
        return '🌍';
    };

    const getGroupColor = (group) => {
        if (group.type === 'farmers') return 'from-green-600 to-green-800';
        if (group.type === 'buyers') return 'from-blue-600 to-blue-800';
        return 'from-purple-600 to-purple-800';
    };

    if (loading) {
        return <div className="text-center py-10 text-green-600 text-xl">Loading groups...</div>;
    }

    return (
        <div className="group-chat-container">
            <div className="group-chat-header">
                <h1 className="text-2xl font-bold text-green-800">👥 Community Groups</h1>
                <p className="text-gray-600">Connect with farmers and buyers in group discussions</p>
            </div>

            <div className="group-chat-body">
                {/* Groups List */}
                <div className="groups-list">
                    <div className="groups-header">
                        <h3>Your Groups</h3>
                        <span className="groups-count">{groups.length}</span>
                    </div>
                    {groups.map(group => (
                        <div 
                            key={group.id}
                            onClick={() => setSelectedGroup(group)}
                            className={`group-item ${selectedGroup?.id === group.id ? 'active' : ''}`}
                        >
                            <div className={`group-icon ${group.type}`}>
                                {getGroupIcon(group)}
                            </div>
                            <div className="group-info">
                                <div className="group-name">{group.name}</div>
                                <div className="group-type">{group.type === 'farmers' ? 'Farmers Only' : group.type === 'buyers' ? 'Buyers Only' : 'Everyone'}</div>
                            </div>
                            {group.unread_count > 0 && (
                                <div className="group-unread">{group.unread_count}</div>
                            )}
                        </div>
                    ))}
                </div>

                {/* Chat Area */}
                <div className="group-chat-area">
                    {selectedGroup ? (
                        <>
                            <div className="group-chat-header-info">
                                <div className="group-chat-title">
                                    <span className="group-chat-icon">{getGroupIcon(selectedGroup)}</span>
                                    <div>
                                        <h2>{selectedGroup.name}</h2>
                                        <p>{members.length} members online</p>
                                    </div>
                                </div>
                                <button 
                                    onClick={() => setShowMembers(!showMembers)}
                                    className="members-toggle-btn"
                                >
                                    👥 Members ({members.length})
                                </button>
                            </div>

                            {/* Members Panel */}
                            {showMembers && (
                                <div className="members-panel">
                                    <div className="members-header">
                                        <h4>Group Members</h4>
                                        <button onClick={() => setShowMembers(false)}>✕</button>
                                    </div>
                                    <div className="members-list">
                                        {members.map(member => (
                                            <div key={member.id} className="member-item">
                                                <div className="member-avatar">
                                                    {member.role === 'farmer' ? '👨‍🌾' : '🛒'}
                                                </div>
                                                <div className="member-info">
                                                    <div className="member-name">{member.name}</div>
                                                    <div className="member-role">{member.role}</div>
                                                </div>
                                                {member.id === user?.id && (
                                                    <div className="member-badge">You</div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Messages */}
                            <div className="group-messages-list">
                                {messages.length === 0 ? (
                                    <div className="no-messages-group">
                                        <div className="no-messages-icon">💬</div>
                                        <p>No messages yet</p>
                                        <p className="text-sm">Be the first to send a message in this group!</p>
                                    </div>
                                ) : (
                                    messages.map(msg => (
                                        <div key={msg.id} className={`group-message ${msg.sender_id === user?.id ? 'sent' : 'received'}`}>
                                            <div className="message-sender-info">
                                                <span className="sender-name">{msg.sender_name}</span>
                                                <span className="sender-role">({msg.sender_role})</span>
                                                <span className="message-time-group">{formatTime(msg.sent_at)}</span>
                                            </div>
                                            <div className="message-bubble-group">
                                                {msg.message}
                                            </div>
                                        </div>
                                    ))
                                )}
                                <div ref={messagesEndRef} />
                            </div>

                            {/* Message Input */}
                            <div className="group-message-input-area">
                                <textarea
                                    value={newMessage}
                                    onChange={(e) => setNewMessage(e.target.value)}
                                    placeholder={`Message ${selectedGroup.name}...`}
                                    className="group-message-input"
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
                                    className="group-send-btn"
                                >
                                    {sending ? 'Sending...' : 'Send'}
                                </button>
                            </div>
                        </>
                    ) : (
                        <div className="no-group-selected">
                            <div className="no-group-icon">👥</div>
                            <h3>Select a group</h3>
                            <p>Choose a group from the left to start chatting</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Info Section */}
            <div className="group-info-section">
                <div className="info-card">
                    <div className="info-icon">📢</div>
                    <div className="info-content">
                        <h4>About Community Groups</h4>
                        <p>• Farmers Group: Only registered farmers can join and discuss farming topics</p>
                        <p>• Buyers Group: Only registered buyers can join and find fresh produce</p>
                        <p>• General Group: Everyone can communicate and trade</p>
                        <p>• All registered users are automatically added to their respective groups</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default GroupChat;
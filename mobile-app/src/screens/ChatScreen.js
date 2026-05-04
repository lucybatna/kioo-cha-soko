import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TextInput, Button, StyleSheet } from 'react-native';
import API from '../services/api';

export default () => {
    const [conversations, setConversations] = useState([]);
    const [selectedUser, setSelectedUser] = useState(null);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');

    useEffect(() => {
        API.get('/messages/conversations').then(res => setConversations(res.data));
    }, []);

    useEffect(() => {
        if (selectedUser) {
            API.get(`/messages/${selectedUser.id}`).then(res => setMessages(res.data));
        }
    }, [selectedUser]);

    const sendMessage = async () => {
        if (!newMessage.trim()) return;
        await API.post('/messages', { receiver_id: selectedUser.id, message: newMessage });
        setNewMessage('');
        const res = await API.get(`/messages/${selectedUser.id}`);
        setMessages(res.data);
    };

    return (
        <View style={styles.container}>
            <View style={styles.conversationList}>
                <Text style={styles.subtitle}>Conversations</Text>
                <FlatList
                    data={conversations}
                    renderItem={({ item }) => (
                        <Text onPress={() => setSelectedUser(item)} style={styles.conversationItem}>
                            {item.name}
                        </Text>
                    )}
                    keyExtractor={item => item.id.toString()}
                />
            </View>
            {selectedUser && (
                <View style={styles.chatArea}>
                    <Text style={styles.subtitle}>Chat with {selectedUser.name}</Text>
                    <FlatList
                        data={messages}
                        renderItem={({ item }) => (
                            <View style={[styles.messageBubble, item.sender_id === selectedUser.id ? styles.received : styles.sent]}>
                                <Text>{item.message}</Text>
                            </View>
                        )}
                        keyExtractor={item => item.id.toString()}
                    />
                    <View style={styles.inputContainer}>
                        <TextInput value={newMessage} onChangeText={setNewMessage} style={styles.input} placeholder="Type..." />
                        <Button title="Send" onPress={sendMessage} />
                    </View>
                </View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, flexDirection: 'row', padding: 10 },
    conversationList: { flex: 1, borderRightWidth: 1, paddingRight: 10 },
    conversationItem: { padding: 10, borderBottomWidth: 1 },
    chatArea: { flex: 2, paddingLeft: 10 },
    messageBubble: { padding: 8, marginVertical: 4, borderRadius: 8, maxWidth: '80%' },
    sent: { backgroundColor: '#DCF8C6', alignSelf: 'flex-end' },
    received: { backgroundColor: '#ECECEC', alignSelf: 'flex-start' },
    inputContainer: { flexDirection: 'row', marginTop: 10 },
    input: { flex: 1, borderWidth: 1, marginRight: 10, padding: 8, borderRadius: 5 },
    subtitle: { fontWeight: 'bold', marginBottom: 10 }
});
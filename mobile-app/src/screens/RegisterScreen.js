import React, { useState } from 'react';
import { View, Text, TextInput, Button, Alert, StyleSheet } from 'react-native';
import { register } from '../services/auth.service';
import { useAuth } from '../context/AuthContext';

export default () => {
    const [form, setForm] = useState({ name: '', email: '', password: '', role: 'farmer', phone: '', location: '' });
    const { login } = useAuth();

    const handleRegister = async () => {
        try {
            const res = await register(form);
            login(res.data.token, res.data.user);
        } catch (err) {
            Alert.alert('Error', err.response?.data?.message || 'Registration failed');
        }
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Register</Text>
            <TextInput placeholder="Name" onChangeText={text => setForm({...form, name: text})} style={styles.input} />
            <TextInput placeholder="Email" onChangeText={text => setForm({...form, email: text})} style={styles.input} />
            <TextInput placeholder="Password" secureTextEntry onChangeText={text => setForm({...form, password: text})} style={styles.input} />
            <TextInput placeholder="Phone" onChangeText={text => setForm({...form, phone: text})} style={styles.input} />
            <TextInput placeholder="Location" onChangeText={text => setForm({...form, location: text})} style={styles.input} />
            <Button title="Register" onPress={handleRegister} />
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, justifyContent: 'center', padding: 20 },
    title: { fontSize: 24, fontWeight: 'bold', textAlign: 'center', marginBottom: 20 },
    input: { borderWidth: 1, borderColor: '#ccc', padding: 10, marginVertical: 10, borderRadius: 5 }
});
import React, { useEffect, useState } from 'react';
import { View, Text, Button, StyleSheet } from 'react-native';
import { useAuth } from '../context/AuthContext';
import API from '../services/api';

export default () => {
    const { user, logout } = useAuth();
    const [profile, setProfile] = useState(null);

    useEffect(() => {
        API.get('/users/profile').then(res => setProfile(res.data));
    }, []);

    if (!profile) return null;

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Profile</Text>
            <Text>Name: {profile.name}</Text>
            <Text>Email: {profile.email}</Text>
            <Text>Role: {profile.role}</Text>
            <Text>Phone: {profile.phone}</Text>
            <Text>Location: {profile.location}</Text>
            <Button title="Logout" onPress={logout} color="red" />
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, padding: 20 },
    title: { fontSize: 24, fontWeight: 'bold', marginBottom: 20 }
});
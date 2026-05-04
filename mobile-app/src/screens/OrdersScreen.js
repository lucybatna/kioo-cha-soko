import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import API from '../services/api';

export default () => {
    const [orders, setOrders] = useState([]);

    useEffect(() => {
        API.get('/orders/my').then(res => setOrders(res.data));
    }, []);

    return (
        <View style={styles.container}>
            <Text style={styles.title}>My Orders</Text>
            <FlatList
                data={orders}
                renderItem={({ item }) => (
                    <View style={styles.orderItem}>
                        <Text>{item.product_name}</Text>
                        <Text>Qty: {item.quantity} - Total: TSh {item.total_price}</Text>
                        <Text>Status: {item.status}</Text>
                    </View>
                )}
                keyExtractor={item => item.id.toString()}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, padding: 20 },
    title: { fontSize: 20, fontWeight: 'bold', marginBottom: 10 },
    orderItem: { borderBottomWidth: 1, paddingVertical: 10, marginVertical: 5 }
});
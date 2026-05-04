import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, Button, Alert, StyleSheet } from 'react-native';
import API from '../services/api';

export default () => {
    const [products, setProducts] = useState([]);

    useEffect(() => { fetchProducts(); }, []);

    const fetchProducts = async () => {
        const res = await API.get('/products');
        setProducts(res.data);
    };

    const placeOrder = async (productId) => {
        try {
            await API.post('/orders', { product_id: productId, quantity: 1 });
            Alert.alert('Success', 'Order placed');
        } catch (err) {
            Alert.alert('Error', err.response?.data?.message);
        }
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Available Products</Text>
            <FlatList
                data={products}
                renderItem={({ item }) => (
                    <View style={styles.productItem}>
                        <Text>{item.name} - TSh {item.price}</Text>
                        <Text>Farmer: {item.farmer_name} ({item.location})</Text>
                        <Button title="Buy" onPress={() => placeOrder(item.id)} />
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
    productItem: { marginVertical: 10, borderBottomWidth: 1, paddingBottom: 10 }
});
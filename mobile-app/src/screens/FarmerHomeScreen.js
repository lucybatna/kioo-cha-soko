import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TextInput, Button, Alert, StyleSheet } from 'react-native';
import API from '../services/api';

export default () => {
    const [products, setProducts] = useState([]);
    const [newProduct, setNewProduct] = useState({ name: '', price: '', quantity: '' });

    useEffect(() => { fetchProducts(); }, []);

    const fetchProducts = async () => {
        const res = await API.get('/products/my');
        setProducts(res.data);
    };

    const addProduct = async () => {
        await API.post('/products', newProduct);
        fetchProducts();
        setNewProduct({ name: '', price: '', quantity: '' });
    };

    const deleteProduct = async (id) => {
        await API.delete(`/products/${id}`);
        fetchProducts();
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>My Products</Text>
            <FlatList
                data={products}
                renderItem={({ item }) => (
                    <View style={styles.productItem}>
                        <Text>{item.name} - TSh {item.price} - Stock: {item.quantity}</Text>
                        <Button title="Delete" onPress={() => deleteProduct(item.id)} />
                    </View>
                )}
                keyExtractor={item => item.id.toString()}
            />
            <Text style={styles.subtitle}>Add Product</Text>
            <TextInput placeholder="Name" value={newProduct.name} onChangeText={text => setNewProduct({...newProduct, name: text})} style={styles.input} />
            <TextInput placeholder="Price" keyboardType="numeric" value={newProduct.price} onChangeText={text => setNewProduct({...newProduct, price: text})} style={styles.input} />
            <TextInput placeholder="Quantity" keyboardType="numeric" value={newProduct.quantity} onChangeText={text => setNewProduct({...newProduct, quantity: text})} style={styles.input} />
            <Button title="Add Product" onPress={addProduct} />
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, padding: 20 },
    title: { fontSize: 20, fontWeight: 'bold', marginBottom: 10 },
    subtitle: { fontSize: 18, marginVertical: 10 },
    productItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginVertical: 5, borderBottomWidth: 1, paddingVertical: 5 },
    input: { borderWidth: 1, borderColor: '#ccc', padding: 8, marginVertical: 5, borderRadius: 5 }
});
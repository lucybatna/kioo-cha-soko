import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API = axios.create({ baseURL: 'http://10.0.2.2:5000/api' }); // Use your computer's IP for real device

API.interceptors.request.use(async (req) => {
    const token = await AsyncStorage.getItem('token');
    if (token) req.headers.Authorization = `Bearer ${token}`;
    return req;
});

export default API;
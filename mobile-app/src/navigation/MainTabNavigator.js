import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import FarmerHomeScreen from '../screens/FarmerHomeScreen';
import BuyerHomeScreen from '../screens/BuyerHomeScreen';
import OrdersScreen from '../screens/OrdersScreen';
import ChatScreen from '../screens/ChatScreen';
import ProfileScreen from '../screens/ProfileScreen';
import { useAuth } from '../context/AuthContext';

const Tab = createBottomTabNavigator();

export default () => {
    const { user } = useAuth();
    const isFarmer = user?.role === 'farmer';
    return (
        <Tab.Navigator>
            <Tab.Screen name={isFarmer ? "My Products" : "Marketplace"} component={isFarmer ? FarmerHomeScreen : BuyerHomeScreen} />
            <Tab.Screen name="Orders" component={OrdersScreen} />
            <Tab.Screen name="Chat" component={ChatScreen} />
            <Tab.Screen name="Profile" component={ProfileScreen} />
        </Tab.Navigator>
    );
};
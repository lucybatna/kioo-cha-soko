import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import AuthNavigator from './AuthNavigator';
import MainTabNavigator from './MainTabNavigator';

export default () => {
    const { user, loading } = useAuth();
    if (loading) return null;
    return (
        <NavigationContainer>
            {user ? <MainTabNavigator /> : <AuthNavigator />}
        </NavigationContainer>
    );
};
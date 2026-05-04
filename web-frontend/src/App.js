import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { useAuth } from './hooks/useAuth';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import FarmerDashboard from './pages/FarmerDashboard';
import BuyerDashboard from './pages/BuyerDashboard';
import ProductDetail from './pages/ProductDetail';
import Orders from './pages/Orders';
import Messages from './pages/Messages';
import Regions from './pages/Regions';
import RegionProducts from './pages/RegionProducts';
import Checkout from './pages/Checkout';
import Payment from './pages/Payment';
import PaymentFlow from './pages/PaymentFlow';
import Cart from './pages/Cart';
import Markets from './pages/Markets';  // ADD THIS IMPORT

// Protected Route Component
const ProtectedRoute = ({ children, allowedRoles = [] }) => {
    const { user, loading } = useAuth();
    
    if (loading) {
        return <div className="text-center py-10 text-green-600 text-xl">Loading...</div>;
    }
    
    if (!user) {
        return <Navigate to="/login" />;
    }
    
    if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
        return <Navigate to="/" />;
    }
    
    return children;
};

function App() {
    return (
        <AuthProvider>
            <BrowserRouter
                future={{
                    v7_startTransition: true,
                    v7_relativeSplatPath: true,
                }}
            >
                <div className="min-h-screen flex flex-col bg-gray-50">
                    <Navbar />
                    <main className="flex-grow container mx-auto px-4 py-8 max-w-7xl">
                        <Routes>
                            {/* Public Routes */}
                            <Route path="/" element={<Home />} />
                            <Route path="/products" element={<Regions />} />
                            <Route path="/markets" element={<Markets />} />
                            <Route path="/region/:regionName" element={<RegionProducts />} />
                            <Route path="/product/:id" element={<ProductDetail />} />
                            <Route path="/login" element={<Login />} />
                            <Route path="/register" element={<Register />} />
                            
                            {/* Protected Routes - Farmers Only */}
                            <Route path="/farmer" element={
                                <ProtectedRoute allowedRoles={['farmer']}>
                                    <FarmerDashboard />
                                </ProtectedRoute>
                            } />
                            
                            {/* Protected Routes - Buyers Only */}
                            <Route path="/buyer" element={
                                <ProtectedRoute allowedRoles={['buyer']}>
                                    <BuyerDashboard />
                                </ProtectedRoute>
                            } />
                            
                            {/* Protected Routes - Both Farmers and Buyers */}
                            <Route path="/cart" element={
                                <ProtectedRoute>
                                    <Cart />
                                </ProtectedRoute>
                            } />
                            
                            <Route path="/checkout" element={
                                <ProtectedRoute>
                                    <Checkout />
                                </ProtectedRoute>
                            } />
                            
                            {/* Payment Routes */}
                            <Route path="/payment" element={
                                <ProtectedRoute>
                                    <Payment />
                                </ProtectedRoute>
                            } />
                            
                            <Route path="/payment-flow" element={
                                <ProtectedRoute>
                                    <PaymentFlow />
                                </ProtectedRoute>
                            } />
                            
                            <Route path="/orders" element={
                                <ProtectedRoute>
                                    <Orders />
                                </ProtectedRoute>
                            } />
                            
                            <Route path="/messages" element={
                                <ProtectedRoute>
                                    <Messages />
                                </ProtectedRoute>
                            } />
                            
                            {/* Catch all - redirect to home */}
                            <Route path="*" element={<Navigate to="/" />} />
                        </Routes>
                    </main>
                    <Footer />
                </div>
            </BrowserRouter>
        </AuthProvider>
    );
}

export default App;
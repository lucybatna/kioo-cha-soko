import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { register } from '../services/auth.service';
import { useAuth } from '../hooks/useAuth';

const Register = () => {
    const [form, setForm] = useState({
        name: '',
        email: '',
        password: '',
        role: 'farmer',
        phone: '',
        location: '',
        region: ''
    });
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const { login } = useAuth();

    // All 31 regions of Tanzania
    const regions = [
        'Arusha', 'Dar es Salaam', 'Dodoma', 'Geita', 'Iringa', 'Kagera',
        'Kaskazini Pemba', 'Kaskazini Unguja', 'Katavi', 'Kigoma', 'Kilimanjaro',
        'Kusini Pemba', 'Kusini Unguja', 'Lindi', 'Manyara', 'Mara', 'Mbeya',
        'Mjini Magharibi', 'Morogoro', 'Mtwara', 'Mwanza', 'Njombe', 'Pwani',
        'Rukwa', 'Ruvuma', 'Shinyanga', 'Simiyu', 'Singida', 'Songwe', 'Tabora', 'Tanga'
    ];

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (form.role === 'farmer' && !form.region) {
            alert('Please select your region');
            return;
        }
        
        setLoading(true);
        try {
            const res = await register(form);
            login(res.data.token, res.data.user);
            // Redirect to home page instead of farmer/buyer specific pages
            navigate('/');
        } catch (err) {
            alert(err.response?.data?.message || 'Registration failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-md mx-auto bg-white p-8 rounded shadow">
            <h2 className="text-2xl font-bold mb-4 text-center text-green-800">Register</h2>
            <form onSubmit={handleSubmit}>
                <input
                    name="name"
                    placeholder="Full Name"
                    onChange={handleChange}
                    className="w-full p-2 border rounded mb-3"
                    required
                />
                <input
                    name="email"
                    type="email"
                    placeholder="Email"
                    onChange={handleChange}
                    className="w-full p-2 border rounded mb-3"
                    required
                />
                
                <div className="relative mb-3">
                    <input
                        type={showPassword ? 'text' : 'password'}
                        name="password"
                        placeholder="Password"
                        onChange={handleChange}
                        className="w-full p-2 border rounded pr-10"
                        required
                    />
                    <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-2.5 text-gray-500 hover:text-green-600"
                    >
                        {showPassword ? '👁️' : '👁️‍🗨️'}
                    </button>
                </div>
                
                <select
                    name="role"
                    onChange={handleChange}
                    className="w-full p-2 border rounded mb-3"
                    required
                >
                    <option value="farmer">Farmer</option>
                    <option value="buyer">Buyer</option>
                </select>
                
                <input
                    name="phone"
                    placeholder="Phone Number"
                    onChange={handleChange}
                    className="w-full p-2 border rounded mb-3"
                />
                
                <input
                    name="location"
                    placeholder="Town/City"
                    onChange={handleChange}
                    className="w-full p-2 border rounded mb-3"
                />
                
                <select
                    name="region"
                    onChange={handleChange}
                    value={form.region}
                    className="w-full p-2 border rounded mb-3"
                    required={form.role === 'farmer'}
                >
                    <option value="">Select Your Region</option>
                    {regions.map(region => (
                        <option key={region} value={region}>{region}</option>
                    ))}
                </select>
                
                <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-green-600 text-white p-2 rounded hover:bg-green-700 disabled:bg-gray-400"
                >
                    {loading ? 'Registering...' : 'Register'}
                </button>
            </form>
            <p className="text-center mt-4">
                Already have an account? <a href="/login" className="text-green-600">Login</a>
            </p>
        </div>
    );
};

export default Register;
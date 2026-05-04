import React, { useEffect, useState } from 'react';
import API from '../services/api';

const TestApi = () => {
    const [data, setData] = useState(null);
    const [error, setError] = useState(null);

    useEffect(() => {
        API.get('/products')
            .then(res => {
                console.log('API Response:', res.data);
                setData(res.data);
            })
            .catch(err => {
                console.error('API Error:', err);
                setError(err.message);
            });
    }, []);

    return (
        <div>
            <h1>API Test Page</h1>
            {error && <p style={{ color: 'red' }}>Error: {error}</p>}
            {data && (
                <pre>{JSON.stringify(data, null, 2)}</pre>
            )}
        </div>
    );
};

export default TestApi;

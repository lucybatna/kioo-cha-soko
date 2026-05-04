import React from 'react';
import { Link } from 'react-router-dom';

const regions = [
    { name: 'Arusha', products: ['Maize', 'Beans', 'Wheat', 'Potatoes', 'Coffee'], icon: '🌿', description: 'Known for coffee, wheat, and maize production' },
    { name: 'Dar es Salaam', products: ['Vegetables', 'Fruits', 'Maize', 'Rice', 'Beans', 'Sweet Potatoes'], icon: '🌿', description: 'Urban farming hub' },
    { name: 'Dodoma', products: ['Maize', 'Sorghum', 'Groundnuts', 'Sunflower', 'Onions', 'Grapes'], icon: '🌿', description: 'Major sorghum, groundnut, and grape producer' },
    { name: 'Geita', products: ['Maize', 'Rice', 'Sunflower', 'Cassava', 'Beans'], icon: '🌿', description: 'Known for maize and rice' },
    { name: 'Iringa', products: ['Maize', 'Sunflower', 'Beans', 'Tomatoes', 'Tea'], icon: '🌿', description: 'Major tea and tomato producer' },
    { name: 'Kagera', products: ['Coffee', 'Bananas', 'Maize', 'Beans', 'Rice'], icon: '🌿', description: 'Famous for robusta coffee and bananas' },
    { name: 'Kaskazini Pemba', products: ['Cloves', 'Coconuts', 'Rice', 'Cassava', 'Spices'], icon: '🌿', description: 'Famous for cloves production' },
    { name: 'Kaskazini Unguja', products: ['Spices', 'Seaweed', 'Rice', 'Cassava', 'Fruits'], icon: '🌿', description: 'Known for spices and seaweed' },
    { name: 'Katavi', products: ['Maize', 'Rice', 'Sunflower', 'Beans', 'Groundnuts'], icon: '🌿', description: 'Maize and rice producer' },
    { name: 'Kigoma', products: ['Maize', 'Rice', 'Cassava', 'Beans', 'Palm Oil'], icon: '🌿', description: 'Known for palm oil and cassava' },
    { name: 'Kilimanjaro', products: ['Coffee', 'Bananas', 'Maize', 'Beans', 'Avocado'], icon: '🌿', description: 'Famous for Arabica coffee and bananas' },
    { name: 'Kusini Pemba', products: ['Cloves', 'Coconuts', 'Rice', 'Cassava', 'Spices'], icon: '🌿', description: 'Major clove producer' },
    { name: 'Kusini Unguja', products: ['Spices', 'Seaweed', 'Rice', 'Cassava', 'Fruits'], icon: '🌿', description: 'Spice and seaweed farming' },
    { name: 'Lindi', products: ['Cashew nuts', 'Sesame', 'Maize', 'Cassava', 'Coconuts'], icon: '🌿', description: 'Leading cashew nut producer' },
    { name: 'Manyara', products: ['Maize', 'Beans', 'Rice', 'Sunflower', 'Sorghum'], icon: '🌿', description: 'Known for maize, beans, and rice' },
    { name: 'Mara', products: ['Rice', 'Maize', 'Sunflower', 'Beans', 'Cotton'], icon: '🌿', description: 'Known for rice and cotton production' },
    { name: 'Mbeya', products: ['Maize', 'Rice', 'Coffee', 'Tea', 'Potatoes'], icon: '🌿', description: 'Known for tea, coffee, and potatoes' },
    { name: 'Mjini Magharibi', products: ['Spices', 'Seaweed', 'Vegetables', 'Fruits', 'Rice'], icon: '🌿', description: 'Urban agricultural hub' },
    { name: 'Morogoro', products: ['Maize', 'Rice', 'Sugarcane', 'Cotton', 'Sesame'], icon: '🌿', description: 'Major sugarcane producer' },
    { name: 'Mtwara', products: ['Cashew nuts', 'Sesame', 'Maize', 'Cassava', 'Coconuts'], icon: '🌿', description: 'Major cashew nut region' },
    { name: 'Mwanza', products: ['Rice', 'Maize', 'Sunflower', 'Cotton', 'Sweet Potatoes'], icon: '🌿', description: 'Major rice and cotton producer' },
    { name: 'Njombe', products: ['Tea', 'Maize', 'Potatoes', 'Beans', 'Avocado'], icon: '🌿', description: 'Famous for tea production' },
    { name: 'Pwani', products: ['Cashew nuts', 'Coconuts', 'Maize', 'Cassava', 'Rice'], icon: '🌿', description: 'Coastal region with cashew nuts' },
    { name: 'Rukwa', products: ['Rice', 'Maize', 'Sunflower', 'Beans', 'Groundnuts'], icon: '🌿', description: 'Known for rice and sunflower' },
    { name: 'Ruvuma', products: ['Maize', 'Rice', 'Beans', 'Groundnuts', 'Sunflower'], icon: '🌿', description: 'Known for maize and rice' },
    { name: 'Shinyanga', products: ['Cotton', 'Maize', 'Rice', 'Groundnuts', 'Sunflower'], icon: '🌿', description: 'Leading cotton growing region' },
    { name: 'Simiyu', products: ['Cotton', 'Maize', 'Rice', 'Sunflower', 'Groundnuts'], icon: '🌿', description: 'Cotton and sunflower producer' },
    { name: 'Singida', products: ['Maize', 'Sunflower', 'Sorghum', 'Groundnuts', 'Beans'], icon: '🌿', description: 'Known for sunflower and sorghum' },
    { name: 'Songwe', products: ['Maize', 'Rice', 'Coffee', 'Tea', 'Beans'], icon: '🌿', description: 'Known for coffee and tea' },
    { name: 'Tabora', products: ['Maize', 'Rice', 'Groundnuts', 'Tobacco', 'Sorghum'], icon: '🌿', description: 'Leading tobacco producer' },
    { name: 'Tanga', products: ['Sisal', 'Maize', 'Cashew nuts', 'Coconuts', 'Rice'], icon: '🌿', description: 'Major producer of sisal and cashew nuts' }
];

const Regions = () => {
    return (
        <div>
            <h1 className="text-3xl font-bold text-center mb-8 text-green-800">
                🌍 Agricultural Regions of Tanzania
            </h1>
            <p className="text-center text-gray-600 mb-8">
                Click on any region to see available agricultural products
            </p>
            <div className="regions-grid">
                {regions.map((region) => (
                    <Link 
                        key={region.name} 
                        to={`/region/${region.name}`}
                        className="region-card"
                    >
                        <div className="region-card-inner">
                            <div className="region-icon">{region.icon}</div>
                            <h2 className="region-name">{region.name} Region</h2>
                            <p className="region-description">{region.description}</p>
                            <div className="region-products">
                                {region.products.slice(0, 6).map((product, idx) => (
                                    <span key={idx} className="region-product-tag">
                                        {product}
                                    </span>
                                ))}
                            </div>
                            <p className="region-link">Click to view products →</p>
                        </div>
                    </Link>
                ))}
            </div>
        </div>
    );
};

export default Regions;
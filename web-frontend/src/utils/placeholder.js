// Simple placeholder images for products
export const getProductImage = (productName) => {
    const images = {
        'Maize': 'https://images.unsplash.com/photo-1551754655-cd27e9f5e8b9?w=300',
        'Beans': 'https://images.unsplash.com/photo-1605000797499-95a51c8669fc?w=300',
        'Wheat': 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=300',
        'Potatoes': 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=300',
        'Coffee': 'https://images.unsplash.com/photo-1442512595331-e89e73853f31?w=300',
        'Rice': 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=300',
        'Sunflower': 'https://images.unsplash.com/photo-1595626232200-76b33e5a0c36?w=300',
        'Sorghum': 'https://images.unsplash.com/photo-1598977125570-7d5c0e8cec0d?w=300',
        'Bananas': 'https://images.unsplash.com/photo-1603833665858-e61d17a86224?w=300',
        'Avocado': 'https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?w=300',
        'Tea': 'https://images.unsplash.com/photo-1594631252845-29fc4cc8cde9?w=300',
        'Tomatoes': 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=300'
    };
    return images[productName] || 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=300';
};
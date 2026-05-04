USE kioo_cha_soko_db;

-- Insert sample farmers
INSERT INTO users (name, email, password, role, phone, location) VALUES
('John Farmer', 'john@example.com', '$2a$10$N9qo8uLOickgx2ZMRZoMy.MrCqLqR8YqCqLqR8YqCqLqR8YqCqLqR8', 'farmer', '0712345678', 'Arusha'),
('Jane Grower', 'jane@example.com', '$2a$10$N9qo8uLOickgx2ZMRZoMy.MrCqLqR8YqCqLqR8YqCqLqR8YqCqLqR8', 'farmer', '0723456789', 'Morogoro');

-- Insert sample buyer
INSERT INTO users (name, email, password, role, phone, location) VALUES
('Buyer One', 'buyer@example.com', '$2a$10$N9qo8uLOickgx2ZMRZoMy.MrCqLqR8YqCqLqR8YqCqLqR8YqCqLqR8', 'buyer', '0734567890', 'Dar es Salaam');

-- Insert sample products
INSERT INTO products (farmer_id, name, category, price, quantity, description) VALUES
(1, 'Fresh Tomatoes', 'Vegetables', 1500.00, 100, 'Organic tomatoes from Arusha'),
(1, 'Green Peppers', 'Vegetables', 2000.00, 50, 'Fresh green peppers'),
(2, 'Maize', 'Grains', 800.00, 500, 'White maize, non-GMO');

-- Insert sample order
INSERT INTO orders (buyer_id, product_id, quantity, total_price, status) VALUES
(3, 1, 2, 3000.00, 'pending');
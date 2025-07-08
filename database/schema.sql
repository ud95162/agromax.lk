CREATE DATABASE IF NOT EXISTS agromax;
USE agromax;

-- USERS
CREATE TABLE IF NOT EXISTS users (
                                     id INT AUTO_INCREMENT PRIMARY KEY,
                                     name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    contactNumber VARCHAR(50),
    address TEXT,
    role ENUM('user', 'admin') DEFAULT 'user',
    dateOfBirth DATE,
    isActive BOOLEAN DEFAULT TRUE,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    );

-- CATEGORIES
CREATE TABLE IF NOT EXISTS categories (
                                          id INT AUTO_INCREMENT PRIMARY KEY,
                                          name VARCHAR(255) NOT NULL,
    isActive BOOLEAN DEFAULT TRUE,
    slug VARCHAR(255) NOT NULL,
    imageUrl VARCHAR(255),
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    );

-- SUBCATEGORIES
CREATE TABLE IF NOT EXISTS subCategories (
                                             id INT AUTO_INCREMENT PRIMARY KEY,
                                             name VARCHAR(255) NOT NULL,
    categoryId INT,
    isActive BOOLEAN DEFAULT TRUE,
    imageUrl VARCHAR(255),
    subCategoryId  INT,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (categoryId) REFERENCES categories(id) ON DELETE CASCADE,
    FOREIGN KEY (subCategoryId) REFERENCES subCategories(id) ON DELETE SET NULL
    );

-- PRODUCTS
CREATE TABLE IF NOT EXISTS products (
                                        id INT AUTO_INCREMENT PRIMARY KEY,
                                        subCategoryId INT,
                                        name VARCHAR(255) NOT NULL,
    description VARCHAR(255),
    shortDescription VARCHAR(255),
    specification VARCHAR(255),
    slug VARCHAR(255) NOT NULL,
    isFeatured BOOLEAN DEFAULT FALSE,
    isStock BOOLEAN DEFAULT TRUE,
    stock INT DEFAULT 0,
    isSelling BOOLEAN DEFAULT TRUE,
    imageUrl VARCHAR(255),
    regularPrice DECIMAL(10, 2) NOT NULL,
    discountPrice DECIMAL(10, 2),
    warranty VARCHAR(255),
    code VARCHAR(255),
    sku VARCHAR(255),
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (subCategoryId) REFERENCES subCategories(id) ON DELETE CASCADE
    );

-- GALLERY
CREATE TABLE IF NOT EXISTS gallery (
                                       id INT AUTO_INCREMENT PRIMARY KEY,
                                       productId INT NOT NULL,
                                       imageUrl VARCHAR(255) NOT NULL,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (productId) REFERENCES products(id) ON DELETE CASCADE
    );


CREATE TABLE IF NOT EXISTS orders (
                                      id INT AUTO_INCREMENT PRIMARY KEY,
                                      userId INT,

    -- Total and payment
                                      totalPrice DECIMAL(10, 2) NOT NULL,
    paymentMethod VARCHAR(50) NOT NULL,
    paymentStatus ENUM('pending', 'paid', 'failed', 'refund') DEFAULT 'pending',
    orderStatus ENUM('pending', 'confirmed', 'shipped', 'delivered', 'cancelled') DEFAULT 'pending',

    -- Shipping details
    shippingName VARCHAR(100),
    shippingAddress TEXT,
    shippingPhone VARCHAR(50),
    email VARCHAR(100),

    -- Billing details
    billingName VARCHAR(100),
    billingAddress TEXT,
    billingPhone VARCHAR(50),

    -- Timestamps
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    -- Foreign key
    FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
    );


CREATE TABLE IF NOT EXISTS order_items (
                                           id INT AUTO_INCREMENT PRIMARY KEY,
                                           orderId INT,
                                           productId INT,
                                           quantity INT NOT NULL DEFAULT 1,
                                           price DECIMAL(10, 2) NOT NULL,

    -- Timestamps
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    -- Foreign keys
    FOREIGN KEY (orderId) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (productId) REFERENCES products(id) ON DELETE CASCADE
    );

CREATE TABLE IF NOT EXISTS carts (
                                     id INT AUTO_INCREMENT PRIMARY KEY,
                                     userId INT NOT NULL,
                                     createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

                                     FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
    );

CREATE TABLE IF NOT EXISTS cart_items (
                                          id INT AUTO_INCREMENT PRIMARY KEY,
                                          cartId INT NOT NULL,
                                          productId INT NOT NULL,
                                          quantity INT NOT NULL DEFAULT 1,
                                          addedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

                                          FOREIGN KEY (cartId) REFERENCES carts(id) ON DELETE CASCADE,
    FOREIGN KEY (productId) REFERENCES products(id) ON DELETE CASCADE
    );


INSERT INTO users (
    id, name, email, password, contactNumber, address, role, dateOfBirth, isActive, createdAt, updatedAt
) VALUES (
    -1, 'Guest User', 'guest@agromax.com', 'guest', NULL, NULL, 'user', NULL, TRUE, NOW(), NOW()
);
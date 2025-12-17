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
    specification TEXT,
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

    -- Billing details
    billingName VARCHAR(100),
    billingAddress TEXT,
    billingPhone VARCHAR(50),
    email VARCHAR(100),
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


INSERT INTO categories (name, slug)
VALUES
    ('Surface Mount Pumps', 'surface-mount-pumps'),
    ('Submersible Pumps', 'submersible-pumps'),
    ('Tube Well Pumps', 'tube-well-pumps'),
    ('Engine Driven Pumps', 'engine-driven-pumps'),
    ('Booster Control System', 'booster-control-system'),
    ('Solar Powered Water Pump', 'solar-pumps');

INSERT INTO subCategories (name, categoryId, subCategoryId)
VALUES
    ('Domestic series', 1, NULL),
    ('Agricultural Series', 1, NULL),
    ('Clean Water Series', 2, NULL),
    ('Dirty Water Series', 2, NULL),
    ('SEWAGE PUMPS', 2, NULL),
    ('KEROSENE ENGINE PUMP', 4, NULL),
    ('DIESEL ENGINE PUMP', 4, NULL),
    ('Booster Controll System', 5, NULL),
    ('Domestic series', 3, NULL),
    ('High Jet Series', 3, NULL),
    ('Agri Flow Series', 3, NULL),
    ('Agri Flow Plus Series', 3, NULL),
    ('Bowser Series', 3, NULL),
    ('HIGH HEAD PUMP', 1, NULL),
    ('Solar Powered Water Pump', 6, NULL);

INSERT INTO subCategories (name, categoryId, subCategoryId)
VALUES
    ('Industrial Double Knife Cutting Pumps', 2, 5),
    ('Non Clogging Pump', 2, 5),
    ('Large Flow Submersible Pump', 2, 5);



INSERT INTO products ( subCategoryId, name, specification, slug, isFeatured, isStock, stock, isSelling, imageUrl, regularPrice, discountPrice, warranty, code, sku ) VALUES
                                                                                                                                                                         ( 1, 'Agromax Domestic Pump 1"x1" / 0.5HP / 108Ft', '{"Pipe Diameter": {"Inlet Size": "1 Inch", "Outlet Size": "1 Inch"}, "Hose Power": "0.5HP", "Total Head": {"Feet": "108", "Meter": "32"}, "Maximum Capacity": {"Liter Per Hour": "2100"}, "Frequencies": {"Hertz": "50Hz"}, "Voltage": "180V-220V", "R.P.M.": "2850", "Motor Protection": "Thermal Overload Cutout Inside The Motor"}', 'agromax-domestic-pump', FALSE, TRUE, 0, TRUE, 'https://agromax.lk/wp-content/uploads/2024/04/Agromax.jpg', 0.00, null, '2 Years manufacturer warranty. (01 Year Comprehensive Warranty + 01 Years Service Warranty)', 'AMP30', 'AMP30' ),

                                                                                                                                                                         ( 1, 'Agromax Domestic Pump 1"x1" / 0.5HP / 72Ft', '{"Pipe Diameter": {"Inlet Size": "1 Inch", "Outlet Size": "1 Inch"}, "Hose Power": "0.5HP", "Total Head": {"Feet": "72", "Meter": "22"}, "Maximum Capacity": {"Liter Per Hour": "5400"}, "Frequencies": {"Hertz": "50Hz"}, "Voltage": "180V-220V", "R.P.M.": "2850", "Motor Protection": "Thermal Overload Cutout Inside The Motor"}', 'agromax-domestic-pump-1x1-0-5hp-72ft', FALSE, TRUE, 0, TRUE, 'https://agromax.lk/wp-content/uploads/2024/04/Untitled-design-2024-04-05T161556.140.jpg', 0.00, null, '5 Years manufacturer warranty. (01 Year Comprehensive Warranty, 04 Years Service Warranty)', 'AMP50', 'AMP50' ),

                                                                                                                                                                         ( 1, 'Agromax Domestic Pump 1"x1" / 0.75HP / 82Ft', '{"Pipe Diameter": {"Inlet Size": "1 Inch", "Outlet Size": "1 Inch"}, "Hose Power": "0.75HP", "Total Head": {"Feet": "82", "Meter": "25"}, "Maximum Capacity": {"Liter Per Hour": "6000"}, "Frequencies": {"Hertz": "50Hz"}, "Voltage": "180V-220V", "R.P.M.": "2850", "Motor Protection": "Thermal Overload Cutout Inside The Motor"}', 'agromax-domestic-pump-1x1-0-75hp-82ft', FALSE, TRUE, 0, TRUE, 'https://agromax.lk/wp-content/uploads/2024/04/Untitled-design-2024-04-05T161556.140.jpg', 0.00, null, '5 Years manufacturer warranty. (01 Year Comprehensive Warranty, 04 Years Service Warranty)', 'AMP75', 'AMP75' ),

                                                                                                                                                                         ( 1, 'Agromax Domestic Pump 1"x1" / 1HP / 102Ft', '{"Pipe Diameter": {"Inlet Size": "1 Inch", "Outlet Size": "1 Inch"}, "Hose Power": "1.0HP", "Total Head": {"Feet": "102", "Meter": "31"}, "Maximum Capacity": {"Liter Per Hour": "6600"}, "Frequencies": {"Hertz": "50Hz"}, "Voltage": "180V-220V", "R.P.M.": "2850", "Motor Protection": "Thermal Overload Cutout Inside The Motor"}', 'agromax-domestic-pump-1x1-1hp-72ft', FALSE, TRUE, 0, TRUE, 'https://agromax.lk/wp-content/uploads/2024/04/Untitled-design-2024-04-05T161556.140.jpg', 0.00, null, '5 Years manufacturer warranty. (01 Year Comprehensive Warranty, 04-Year Service Warranty)', 'AMP100', 'AMP100' ),

                                                                                                                                                                         ( 1, 'Agromax Domestic Pump 1½" x 1½" / 1HP / 52Ft', '{"Pipe Diameter": {"Inlet Size": "1½ Inch", "Outlet Size": "1½ Inch"}, "Hose Power": "1.0HP", "Total Head": {"Feet": "52", "Meter": "15"}, "Maximum Capacity": {"Liter Per Hour": "14400"}, "Frequencies": {"Hertz": "50Hz"}, "Voltage": "180V-220V", "R.P.M.": "2850", "Motor Protection": "Thermal Overload Cutout Inside The Motor"}', 'agromax-domestic-pump-1½-x-1½-1hp-102ft', FALSE, TRUE, 0, TRUE, 'https://agromax.lk/wp-content/uploads/2024/04/Agromax-2.jpg', 0.00, null, '5 Years manufacturer warranty. (01 Year Comprehensive Warranty, 04 Years Service Warranty)', 'AMP100DK', 'AMP100DK' ),

                                                                                                                                                                         ( 2, 'Agromax Agriculture Pump 2"x2" / 2.0HP / 72Ft', '{"Pipe Diameter": {"Inlet Size": "2 Inch", "Outlet Size": "2 Inch"}, "Total Head": {"Feet": "72", "Meter": "22"}, "Maximum Capacity": {"Liter Per Hour": "30000"}, "Frequencies": {"Hertz": "50Hz"}, "Voltage": "180V-220V", "R.P.M.": "2850", "Motor Protection": "Thermal Overload Cutout Inside The Motor"}', 'agromax-agriculture-pump-2x2-2-0hp-72ft', FALSE, TRUE, 0, TRUE, 'https://agromax.lk/wp-content/uploads/2024/04/Agromax-3.jpg', 0.00, null, '5 Years manufacturer warranty. (01 Year Comprehensive Warranty, 04 Years Service Warranty)', 'AMP200', 'AMP200' ),

                                                                                                                                                                         ( 2, 'Agromax Agriculture Pump 2"x2" / 3.0HP / 98Ft', '{"Pipe Diameter": {"Inlet Size": "2 Inch", "Outlet Size": "2 Inch"}, "Hose Power": "3.0 HP", "Total Head": {"Feet": "98", "Meter": "29"}, "Maximum Capacity": {"Liter Per Hour": "27000"}, "Frequencies": {"Hertz": "50Hz"}, "Voltage": "180V-220V", "R.P.M.": "2850", "Motor Protection": "Thermal Overload Cutout Inside The Motor"}', 'agromax-agriculture-pump-3x3-3-0hp-98ft', FALSE, TRUE, 0, TRUE, 'https://agromax.lk/wp-content/uploads/2024/04/Agromax-3.jpg', 0.00, null, '5 Years manufacturer warranty. (01 Year Comprehensive Warranty, 04-Year Service Warranty)', 'AMP300', 'AMP300' ),

                                                                                                                                                                         ( 3, 'Agromax Domestic Clean Water Pump 0.75hp , 1¼" , 118ft', '{"Pipe Diameter": {"Outlet Size": "1¼ Inch"}, "Hose Power": "0.75 HP", "Total Head": {"Feet": "118", "Meter": "36"}, "Maximum Capacity": {"Liter Per Hour": "6000"}, "Frequencies": {"Hertz": "50Hz"}, "Voltage": "180V-220V", "R.P.M.": "2850", "Motor Protection": "Thermal Overload Cutout Inside The Motor"}', 'agromax-domestic-clean-water-pump', FALSE, TRUE, 0, TRUE, 'https://agromax.lk/wp-content/uploads/2024/04/Agromax-5.jpg', 0.00, null, '6 Month manufacturer warranty.', 'SCM3', 'SCM3' ),

                                                                                                                                                                         ( 3, 'Agromax Domestic Clean Water Pump 0.75hp, 1", 66ft', '{"Pipe Diameter": {"Outlet Size": "1 Inch"}, "Hose Power": "0.75 HP", "Total Head": {"Feet": "66", "Meter": "22"}, "Maximum Capacity": {"Liter Per Hour": "6000"}, "Frequencies": {"Hertz": "50Hz"}, "Voltage": "180V-220V", "R.P.M.": "2850", "Motor Protection": "Thermal Overload Cutout Inside The Motor"}', 'agromax-domestic-clean-water-pump-0-75-hp', FALSE, TRUE, 0, TRUE, 'https://agromax.lk/wp-content/uploads/2024/04/Agromax-6.jpg', 0.00, null, '6 Month manufacturer warranty.', 'AQDX75F', 'AQDX75F' ),

                                                                                                                                                                         ( 3, 'Agromax Domestic Clean Water Pump 1.0hp , 1" , 108ft', '{"Pipe Diameter": {"Outlet Size": "1 Inch"}, "Hose Power": "0.75 HP", "Total Head": {"Feet": "66", "Meter": "22"}, "Maximum Capacity": {"Liter Per Hour": "6000"}, "Frequencies": {"Hertz": "50Hz"}, "Voltage": "180V-220V", "R.P.M.": "2850", "Motor Protection": "Thermal Overload Cutout Inside The Motor"}', 'agromax-domestic-clean-water-pump-1-hp', FALSE, TRUE, 0, TRUE, 'https://agromax.lk/wp-content/uploads/2024/04/Agromax-6.jpg', 0.00, null, '6 Month manufacturer warranty.', 'AQDX100F', 'AQDX100F' ),

                                                                                                                                                                         ( 3, 'Agromax High Head Domestic &  Agriculture Clean Water Pump 1.5hp, 2", 148ft', '{"Pipe Diameter": {"Outlet Size": "2 Inch"}, "Hose Power": "1.5 HP", "Total Head": {"Feet": "148", "Meter": "45"}, "Maximum Capacity": {"Liter Per Hour": "10000"}, "Frequencies": {"Hertz": "50Hz"}, "Voltage": "180V-220V", "R.P.M.": "2850", "Motor Protection": "Thermal Overload Cutout Inside The Motor"}', 'agromax-domestic-agriculture-clean-water-pump', FALSE, TRUE, 0, TRUE, 'https://agromax.lk/wp-content/uploads/2024/04/Agromax-8.jpg', 0.00, null, '6 Month manufacturer warranty.', 'AQDX150', 'AQDX150' ),

                                                                                                                                                                         ( 4, 'Agromax  Dirty Water Pump  0.75hp, 2", 33ft', '{"Pipe Diameter": {"Outlet Size": "2 Inch"}, "Hose Power": "0.75HP", "Total Head": {"Feet": "33", "Meter": "10"}, "Maximum Capacity": {"Liter Per Hour": "10000"}, "Frequencies": {"Hertz": "50Hz"}, "Voltage": "180V-220V", "R.P.M.": "2850", "Motor Protection": "Thermal Overload Cutout Inside The Motor"}', 'agromax-dirty-water-pump-0-75-hp', FALSE, TRUE, 0, TRUE, 'https://agromax.lk/wp-content/uploads/2024/04/Untitled-design-2024-06-05T110354.088.jpg', 0.00, null, '6 Month manufacturer warranty.', 'APW75', 'APW75' ),

                                                                                                                                                                         ( 4, 'Agromax  Dirty Water Pump  1hp, 2" , 49ft', '{"Pipe Diameter": {"Outlet Size": "2 Inch"}, "Hose Power": "1.0 HP", "Total Head": {"Feet": "49", "Meter": "15"}, "Maximum Capacity": {"Liter Per Hour": "18000"}, "Frequencies": {"Hertz": "50Hz"}, "Voltage": "180V-220V", "R.P.M.": "2850", "Motor Protection": "Thermal Overload Cutout Inside The Motor"}', 'agromax-dirty-water-pump-1-hp', FALSE, TRUE, 0, TRUE, 'https://agromax.lk/wp-content/uploads/2024/04/Untitled-design-2024-06-05T105350.829.jpg', 0.00, null, '6 Month manufacturer warranty.', 'AWQD100', 'AWQD100' ),

                                                                                                                                                                         ( 4, 'Agromax  Dirty Water Pump  1.5hp, 2", 52ft', '{"Pipe Diameter": {"Outlet Size": "2 Inch"}, "Hose Power": "1.5 HP", "Total Head": {"Feet": "52", "Meter": "15"}, "Maximum Capacity": {"Liter Per Hour": "18000"}, "Frequencies": {"Hertz": "50Hz"}, "Voltage": "180V-220V", "R.P.M.": "2850", "Motor Protection": "Thermal Overload Cutout Inside The Motor"}', 'agromax-dirty-water-pump-1-5-hp', FALSE, TRUE, 0, TRUE, 'https://agromax.lk/wp-content/uploads/2024/04/Untitled-design-2024-06-05T105350.829.jpg', 0.00, null, '6-month manufacturer warranty.', 'AWQD150', 'AWQD150' ),

                                                                                                                                                                         ( 4, 'Agromax  Dirty Water Pump 2hp, 2", 59ft', '{"Pipe Diameter": {"Outlet Size": "2 Inch"}, "Hose Power": "2.0HP", "Total Head": {"Feet": "59", "Meter": "18"}, "Maximum Capacity": {"Liter Per Hour": "21000"}, "Frequencies": {"Hertz": "50Hz"}, "Voltage": "180V-220V", "R.P.M.": "2850", "Motor Protection": "Thermal Overload Cutout Inside The Motor"}', 'agromax-dirty-water-pump-2-hp', FALSE, TRUE, 0, TRUE, 'https://agromax.lk/wp-content/uploads/2024/04/Untitled-design-2024-06-05T105350.829.jpg', 0.00, null, '6 Month manufacturer warranty.', 'AWQD200', 'AWQD200' ),

                                                                                                                                                                         ( 4, 'Agromax  Dirty Water Cutter Blade  Pump  2hp, 2" , 59ft', '{"Pipe Diameter": {"Outlet Size": "2 Inch"}, "Hose Power": "2 HP", "Total Head": {"Feet": "59", "Meter": "18"}, "Maximum Capacity": {"Liter Per Hour": "21000"}, "Frequencies": {"Hertz": "50Hz"}, "Voltage": "180V-220V", "R.P.M.": "2850", "Motor Protection": "Thermal Overload Cutout Inside The Motor"}', 'agromax-dirty-water-cutter-pump-2-hp', FALSE, TRUE, 0, TRUE, 'https://agromax.lk/wp-content/uploads/2024/04/Untitled-design-2024-06-05T105350.829.jpg', 0.00, null, '6 Month manufacturer warranty.', 'AWQK200', 'AWQK200' ),

                                                                                                                                                                         ( 4, 'Agromax High Head  Dirty Water Pump  2hp , 2" ,82ft', '{"Pipe Diameter": {"Outlet Size": "2 Inch"}, "Hose Power": "2 HP", "Total Head": {"Feet": "82", "Meter": "25"}, "Maximum Capacity": {"Liter Per Hour": "8000"}, "Frequencies": {"Hertz": "50Hz"}, "Voltage": "180V-220V", "R.P.M.": "2850", "Motor Protection": "Thermal Overload Cutout Inside The Motor"}', 'agromax-dirty-water-pump-2-hp-2', FALSE, TRUE, 0, TRUE, 'https://agromax.lk/wp-content/uploads/2024/04/Untitled-design-2024-06-05T105123.062.jpg', 0.00, null, '6 Month manufacturer warranty.', 'AV1500', 'AV1500' ),

                                                                                                                                                                         ( 16, 'Agromax Industrial Double Knife Cutting Submersible Sewage Water Pump 1hp , 2" , 49ft', '{"Pipe Diameter": {"Outlet Size": "2 Inch"}, "Hose Power": "1 HP", "Total Head": {"Feet": "49", "Meter": "15"}, "Maximum Capacity": {"Liter Per Hour": "20000"}, "Frequencies": {"Hertz": "50Hz"}, "Voltage": "180V-220V", "R.P.M.": "2850", "Motor Protection": "Thermal Overload Cutout Inside The Motor"}', 'agromax-ndustrial-double-knife-cutting-water-pump-1-hp', FALSE, TRUE, 0, TRUE, 'https://agromax.lk/wp-content/uploads/2024/04/Untitled-design-2024-06-05T111602.655.jpg', 0.00, null, '6 Month Manufacturer Warranty', 'AWQK750', 'AWQK750' ),

                                                                                                                                                                         ( 16, 'Agromax Industrial Double Knife Cutting Submersible Sewage Water Pump 1.5hp , 2" , 55ft', '{"Pipe Diameter": {"Outlet Size": "2 Inch"}, "Hose Power": "1.5 HP", "Total Head": {"Feet": "56", "Meter": "17"}, "Maximum Capacity": {"Liter Per Hour": "23000"}, "Frequencies": {"Hertz": "50Hz"}, "Voltage": "180V-220V", "R.P.M.": "2850", "Motor Protection": "Thermal Overload Cutout Inside The Motor"}', 'agromax-ndustrial-double-knife-cutting-water-pump-1-5-hp', FALSE, TRUE, 0, TRUE, 'https://agromax.lk/wp-content/uploads/2024/04/Untitled-design-2024-06-05T111602.655.jpg', 0.00, null, '6 Month Manufacturer Warranty', 'AWQK1100', 'AWQK1100' ),

                                                                                                                                                                         (16, 'Agromax Industrial Double Knife Cutting Submersible Sewage Water Pump 2hp, 2", 59ft', '{"Pipe Diameter": {"Outlet Size": "2 Inch"}, "Hose Power": "2 HP", "Total Head": {"Feet": "59", "Meter": "18"}, "Maximum Capacity": {"Liter Per Hour": "26000"}, "Frequencies": {"Hertz": "50Hz"}, "Voltage": "180V-220V", "R.P.M.": "2850", "Motor Protection": "Thermal Overload Cutout Inside The Motor", "Advanced Features": "Double Knife Cutting Blade Impeller"}', 'agromax-ndustrial-double-knife-cutting-water-pump-2-hp', FALSE, TRUE, 0, TRUE, 'https://agromax.lk/wp-content/uploads/2024/04/Untitled-design-2024-06-05T111602.655.jpg', 0.00, NULL, '6 Month Manufacturer Warranty', 'AWQK1500', 'AWQK1500'),

                                                                                                                                                                         (16, 'Agromax Industrial Double Knife Cutting Submersible Sewage Water Pump 3hp, 2", 66ft', '{"Pipe Diameter": {"Outlet Size": "2 Inch"}, "Hose Power": "3 HP", "Total Head": {"Feet": "66", "Meter": "20"}, "Maximum Capacity": {"Liter Per Hour": "32000"}, "Frequencies": {"Hertz": "50Hz"}, "Voltage": "180V-220V", "R.P.M.": "2850", "Motor Protection": "Thermal Overload Cutout Inside The Motor", "Advanced Features": "Double Knife Cutting Blade Impeller"}', 'agromax-ndustrial-double-knife-cutting-water-pump-3-hp', FALSE, TRUE, 0, TRUE, 'https://agromax.lk/wp-content/uploads/2024/04/Untitled-design-2024-06-05T111602.655.jpg', 0.00, NULL, '6 Month Manufacturer Warranty', 'AWQK2200', 'AWQK2200'),

-- Non Clogging Submersible Sewage Water Pumps
                                                                                                                                                                         (17, 'Agromax Non Clogging Submersible Sewage Water Pump 1hp, 2", 49ft', '{"Pipe Diameter": {"Outlet Size": "2 Inch"}, "Hose Power": "1 HP", "Total Head": {"Feet": "49", "Meter": "15"}, "Maximum Capacity": {"Liter Per Hour": "24000"}, "Frequencies": {"Hertz": "50Hz"}, "Voltage": "180V-220V", "R.P.M.": "2850", "Motor Protection": "Thermal Overload Cutout Inside The Motor"}', 'agromax-non-clogging-sewage-water-pump-1-hp', FALSE, TRUE, 0, TRUE, 'https://agromax.lk/wp-content/uploads/2024/04/Untitled-design-2024-06-05T132834.684.jpg', 0.00, NULL, '6 Month Manufacturer Warranty', 'AWQD750-10-10', 'AWQD750-10-10'),

                                                                                                                                                                         (17, 'Agromax Non Clogging Submersible Sewage Water Pump 1.5hp, 2", 59ft', '{"Pipe Diameter": {"Outlet Size": "2 Inch"}, "Hose Power": "1.5 HP", "Total Head": {"Feet": "59", "Meter": "18"}, "Maximum Capacity": {"Liter Per Hour": "26000"}, "Frequencies": {"Hertz": "50Hz"}, "Voltage": "180V-220V", "R.P.M.": "2850", "Motor Protection": "Thermal Overload Cutout Inside The Motor"}', 'agromax-non-clogging-sewage-water-pump-1-5-hp', FALSE, TRUE, 0, TRUE, 'https://agromax.lk/wp-content/uploads/2024/04/Untitled-design-2024-06-05T132834.684.jpg', 0.00, NULL, '6 Month Manufacturer Warranty', 'AWQD1100-10-12', 'AWQD1100-10-12'),

                                                                                                                                                                         (17, 'Agromax Non Clogging Submersible Sewage Water Pump 2hp, 2", 65ft', '{"Pipe Diameter": {"Outlet Size": "2 Inch"}, "Hose Power": "2 HP", "Total Head": {"Feet": "65", "Meter": "20"}, "Maximum Capacity": {"Liter Per Hour": "32000"}, "Frequencies": {"Hertz": "50Hz"}, "Voltage": "180V-220V", "R.P.M.": "2850", "Motor Protection": "Thermal Overload Cutout Inside The Motor"}', 'agromax-non-clogging-sewage-water-pump-2-hp', FALSE, TRUE, 0, TRUE, 'https://agromax.lk/wp-content/uploads/2024/04/Untitled-design-2024-06-05T132834.684.jpg', 0.00, NULL, '6 Month Manufacturer Warranty', 'AWQD1500-15-15', 'AWQD1500-15-15'),

                                                                                                                                                                         (17, 'Agromax Non Clogging Submersible Sewage Water Pump 3hp, 2", 82ft', '{"Pipe Diameter": {"Outlet Size": "2 Inch"}, "Hose Power": "3 HP", "Total Head": {"Feet": "82", "Meter": "25"}, "Maximum Capacity": {"Liter Per Hour": "39000"}, "Frequencies": {"Hertz": "50Hz"}, "Voltage": "180V-220V", "R.P.M.": "2850", "Motor Protection": "Thermal Overload Cutout Inside The Motor"}', 'agromax-non-clogging-sewage-water-pump-3-hp', FALSE, TRUE, 0, TRUE, 'https://agromax.lk/wp-content/uploads/2024/04/Untitled-design-2024-06-05T132834.684.jpg', 0.00, NULL, '6 Month Manufacturer Warranty', 'AWQD2200-25-15', 'AWQD2200-25-15'),

-- Large Flow Submersible Sewage Water Pumps
                                                                                                                                                                         (18, 'Agromax Large Flow Submersible Sewage Water Pump 1.5hp, 3", 42ft', '{"Pipe Diameter": {"Outlet Size": "3 Inch"}, "Hose Power": "1.5 HP", "Total Head": {"Feet": "42", "Meter": "13"}, "Maximum Capacity": {"Liter Per Hour": "40000"}, "Frequencies": {"Hertz": "50Hz"}, "Voltage": "180V-220V", "R.P.M.": "2850", "Motor Protection": "Thermal Overload Cutout Inside The Motor"}', 'agromax-large-flow-submersible-water-pump-1-5-hp', FALSE, TRUE, 0, TRUE, 'https://agromax.lk/wp-content/uploads/2024/04/Untitled-design-2024-06-05T132428.916.jpg', 0.00, NULL, '6 Month Manufacturer Warranty', 'WQD30-7-1.1', 'WQD30-7-1.1'),

                                                                                                                                                                         (18, 'Agromax Large Flow Submersible Sewage Water Pump 2hp, 3", 49ft', '{"Pipe Diameter": {"Outlet Size": "3 Inch"}, "Hose Power": "2 HP", "Total Head": {"Feet": "49", "Meter": "15"}, "Maximum Capacity": {"Liter Per Hour": "45000"}, "Frequencies": {"Hertz": "50Hz"}, "Voltage": "180V-220V", "R.P.M.": "2850", "Motor Protection": "Thermal Overload Cutout Inside The Motor"}', 'agromax-large-flow-submersible-water-pump-2-hp', FALSE, TRUE, 0, TRUE, 'https://agromax.lk/wp-content/uploads/2024/04/Untitled-design-2024-06-05T132428.916.jpg', 0.00, NULL, '6 Month Manufacturer Warranty', 'WQD40-8-1.5', 'WQD40-8-1.5'),

                                                                                                                                                                         (18, 'Agromax Large Flow Submersible Sewage Water Pump 3hp, 3", 59ft', '{"Pipe Diameter": {"Outlet Size": "3 Inch"}, "Hose Power": "3 HP", "Total Head": {"Feet": "59", "Meter": "18"}, "Maximum Capacity": {"Liter Per Hour": "50000"}, "Frequencies": {"Hertz": "50Hz"}, "Voltage": "180V-220V", "R.P.M.": "2850", "Motor Protection": "Thermal Overload Cutout Inside The Motor"}', 'agromax-large-flow-submersible-water-pump-3-hp', FALSE, TRUE, 0, TRUE, 'https://agromax.lk/wp-content/uploads/2024/04/Untitled-design-2024-06-05T132428.916.jpg', 0.00, NULL, '6 Month Manufacturer Warranty', 'WQD45-12-2.2', 'WQD45-12-2.2'),

-- Engine Driven Agriculture Water Pumps (Petrol)
                                                                                                                                                                         (6, 'Agromax Engine Driven (Nsp) Agriculture Water Pump 6.5hp, 2", 187ft', '{"Engine": "Petrol Start, Kerosene Run", "Engine Hose Power": "6.5 HP", "Pipe Diameter": {"Inlet Size": "2 Inch", "Outlet Size": "2 Inch"}, "Total Head": {"Feet": "187", "Meter": "57"}, "Maximum Capacity": {"Liter Per Hour": "26000"}, "Features": "Cast iron Camshaft, muffler, or silencer with low noise", "Advanced Features": ["Auto Oil Alert", "Japanese Design Carburetor"], "Accessories": ["Foot Valve", "Coupling Set", "Hose Clip", "Tool Kit"]}', 'agromax-engine-driven-nsp-agriculture-water-pump', FALSE, TRUE, 0, TRUE, 'https://agromax.lk/wp-content/uploads/2024/04/K168FNSP-scaled.jpg', 0.00, NULL, '6-Month Manufacturer Warranty', 'K168FNSP', 'K168FNSP'),

                                                                                                                                                                         (6, 'Agromax Engine Driven (Sp) Agriculture Water Pump 6.5hp, 2", 85ft', '{"Engine": "Petrol Start, Kerosene Run", "Engine Hose Power": "6.5 HP", "Pipe Diameter": {"Inlet Size": "2 Inch", "Outlet Size": "2 Inch"}, "Total Head": {"Feet": "85", "Meter": "26"}, "Maximum Capacity": {"Liter Per Hour": "26000"}, "Features": "Cast iron Camshaft, Muffler/Silencer with low noise", "Advanced Features": ["Auto Oil Alert", "Japanese Design Carburetor"], "Accessories": ["Coupling Set", "Hose Clip", "Strainer", "Tool Kit"]}', 'agromax-engine-driven-sp-agriculture-water-pump', FALSE, TRUE, 0, TRUE, 'https://agromax.lk/wp-content/uploads/2024/04/K168FSP-scaled.jpg', 0.00, NULL, '6-Month Manufacturer Warranty', 'K168FSP', 'K168FSP'),

-- Diesel Engine Driven Agriculture Water Pumps (NSP Series)
                                                                                                                                                                         (7, 'Agromax Diesel Engine Driven (Nsp) Agriculture Water Pump 5.4hp, 2", 197ft', '{"Engine": "Diesel Run", "Engine Hose Power": "5.4 HP", "Pipe Diameter": {"Inlet Size": "2 Inch", "Outlet Size": "2 Inch"}, "Total Head": {"Feet": "197", "Meter": "60"}, "Maximum Capacity": {"Liter Per Hour": "27000"}, "Advanced Features": ["Auto Governor", "Direct Injection"], "Accessories": ["Foot Valve", "Coupling Set", "Hose Clip", "Tool Kit"]}', 'agromax-diesel-engine-driven-nsp-agriculture-water-pump', FALSE, TRUE, 0, TRUE, 'https://agromax.lk/wp-content/uploads/2024/04/D-178NSP.png', 0.00, NULL, '6-Month Manufacturer Warranty', 'D-178NSP', 'D-178NSP'),

                                                                                                                                                                         (7, 'Agromax Diesel Engine Driven (Nsp) Agriculture Water Pump 9hp, 3", 157ft', '{"Engine": "Diesel Run", "Engine Hose Power": "9 HP", "Pipe Diameter": {"Inlet Size": "3 Inch", "Outlet Size": "3 Inch"}, "Total Head": {"Feet": "157", "Meter": "48"}, "Maximum Capacity": {"Liter Per Hour": "43000"}, "Advanced Features": ["Auto Governor", "Direct Injection"], "Accessories": ["Foot Valve", "Coupling Set", "Hose Clip", "Tool Kit"]}', 'agromax-diesel-engine-driven-nsp-agriculture-water-pump-9-hp', FALSE, TRUE, 0, TRUE, 'https://agromax.lk/wp-content/uploads/2024/04/D-178NSP.png', 0.00, NULL, '6-Month Manufacturer Warranty', 'D-186FANSP', 'D-186FANSP'),

                                                                                                                                                                         (7, 'Agromax Diesel Engine Driven (Nsp) Agriculture Water Pump 11.7hp, 4", 131ft', '{"Engine": "Diesel Run", "Engine Hose Power": "11.7 HP", "Pipe Diameter": {"Inlet Size": "4 Inch", "Outlet Size": "4 Inch"}, "Total Head": {"Feet": "131", "Meter": "40"}, "Maximum Capacity": {"Liter Per Hour": "65000"}, "Advanced Features": ["Self start", "Auto Governor", "Direct Injection"], "Accessories": ["Foot Valve", "SS Coupling Set", "Hose Clip", "Tool Kit"]}', 'agromax-diesel-engine-driven-nsp-agriculture-water-pump-11-7-hp', FALSE, TRUE, 0, TRUE, 'https://agromax.lk/wp-content/uploads/2024/04/D-192FNSP.png', 0.00, NULL, '6-Month Manufacturer Warranty', 'D-192FNSP', 'D-192FNSP'),

-- Diesel Engine Driven Agriculture Water Pumps (SP Series)
                                                                                                                                                                         (7, 'Agromax Diesel Engine Driven (Sp) Agriculture Water Pump 3.8hp, 2", 112ft', '{"Engine": "Diesel Run", "Engine Hose Power": "3.8 HP", "Pipe Diameter": {"Inlet Size": "2 Inch", "Outlet Size": "2 Inch"}, "Total Head": {"Feet": "112", "Meter": "34"}, "Maximum Capacity": {"Liter Per Hour": "20000"}, "Advanced Features": ["Auto Governor", "Direct Injection"], "Accessories": ["Strainer", "Coupling Set", "Hose Clip", "Tool Kit"]}', 'agromax-diesel-engine-driven-sp-agriculture-water-pump-3-8-hp', FALSE, TRUE, 0, TRUE, 'https://agromax.lk/wp-content/uploads/2024/04/D-170FSP.png', 0.00, NULL, '6-Month Manufacturer Warranty', 'D-170FSP', 'D-170FSP'),

                                                                                                                                                                         (7, 'Agromax Diesel Engine Driven (Sp) Agriculture Water Pump 5.4hp, 3", 112ft', '{"Engine": "Diesel Run", "Engine Hose Power": "5.4 HP", "Pipe Diameter": {"Inlet Size": "3 Inch", "Outlet Size": "3 Inch"}, "Total Head": {"Feet": "112", "Meter": "34"}, "Maximum Capacity": {"Liter Per Hour": "35000"}, "Advanced Features": ["Auto Governor", "Direct Injection"], "Accessories": ["Strainer", "Coupling Set", "Hose Clip", "Tool Kit"]}', 'agromax-diesel-engine-driven-sp-agriculture-water-pump-3-8-hp-3-inch', FALSE, TRUE, 0, TRUE, 'https://agromax.lk/wp-content/uploads/2024/04/D-170FSP.png', 0.00, NULL, '6-Month Manufacturer Warranty', 'D-178FSP', 'D-178FSP'),


                                                                                                                                                                         (7, 'Agromax Diesel Engine Driven (Sp) Agriculture Water Pump 9hp, 4", 112ft', '{"Engine": "Diesel Run", "Engine Hose Power": "9 HP", "Pipe Diameter": {"Inlet Size": "4 Inch", "Outlet Size": "4 Inch"}, "Total Head": {"Feet": "112", "Meter": "34"}, "Maximum Capacity": {"Liter Per Hour": "40000"}, "Advanced Features": ["Auto Governor", "Direct Injection"], "Accessories": ["Strainer", "Coupling Set", "Hose Clip", "Tool Kit"]}', 'agromax-diesel-engine-driven-sp-agriculture-water-pump-9-hp', FALSE, TRUE, 0, TRUE, 'https://agromax.lk/wp-content/uploads/2024/04/D-170FSP.png', 0.00, NULL, '6-Month Manufacturer Warranty', 'D-186FASP', 'D-186FASP'),

-- Booster Control System
                                                                                                                                                                         (8, 'Booster Control System', '{"Features": ["Ideal for jet pumps and centrifugal pumps", "Full IP class protection", "Adjustable pressure control unit", "Easy to operate and install", "Fully automatic control switch operate the pump efficiently by saving water and electricity"]}', 'booster-controll-system', FALSE, TRUE, 0, TRUE, 'https://agromax.lk/wp-content/uploads/2024/04/Untitled-design-2-1.png', 0.00, NULL, 'Standard Warranty', 'APS1100', 'APS1100'),

-- Tube Well Pumps
                                                                                                                                                                         (9, 'Agromax Tube Well Pumps | Domestic series | 0.33 HP | 135Ft', '{"Pipe Diameter": {"Outlet Size": "1¼ Inch"}, "Hose Power": "0.33 HP", "Total Head": {"Feet": "135", "Meter": "41"}, "Maximum Capacity": {"Liter Per Hour": "2700"}, "Frequencies": {"Hertz": "50Hz"}, "Voltage": "180V-220V", "R.P.M.": "2850", "Wire": "100 Ft / 100% Copper 4 Core Wire", "Pump Diameter": "3 Inch", "Motor Protection": "Thermal Overload Cutout Inside The Motor", "Accessories": ["Control Box"]}', 'agromax-deep-well-pumps-domestic-series-0-33-hp', FALSE, TRUE, 0, TRUE, 'https://agromax.lk/wp-content/uploads/2024/04/Deep-Well-Pumps.jpg', 0.00, NULL, '1-Year Manufacturer Warranty', '3SDm1.8/10-0.25', '3SDm1.8/10-0.25'),

                                                                                                                                                                         ( 9, 'Agromax Tube Well Pumps | Domestic series | 0.75 HP | 188Ft', '{"Pipe Diameter": {"Outlet Size": "1¼ Inch"}, "Hose Power": "0.75", "Total Head": {"Feet": "267", "Meter": "81"}, "Maximum Capacity": {"Liter Per Hour": "2700"}, "Frequencies": {"Hertz": "50Hz"}, "Voltage": "180V- 220V", "R.P.M.": "2850", "Wire": "100 Ft / 100% Copper 4 Core Wire", "Pump Diameter": "3 Inch", "Motor Protection": "Thermal Overload Cutout Inside The Motor"}', 'agromax-deep-well-pumps-domestic-series-0-5', FALSE, TRUE, 0, TRUE, 'https://agromax.lk/wp-content/uploads/2024/04/Deep-Well-Pumps.jpg', 0.00, null, '1-Year Manufacturer Warranty', '3SDm1.8/20-0.55', '3SDm1.8/20-0.55' ),

-- High Jet Series
                                                                                                                                                                         ( 10, 'Agromax Tube Well Pumps | High Jet Series | 0.5 HP | 152Ft', '{"Pipe Diameter": {"Outlet Size": "1¼ Inch"}, "Hose Power": "0.5", "Total Head": {"Feet": "152", "Meter": "46"}, "Maximum Capacity": {"Liter Per Hour": "6000"}, "Frequencies": {"Hertz": "50Hz"}, "Voltage": "180V- 220V", "R.P.M.": "2850", "Wire": "100 Ft / 100% Copper 4 Core Wire", "Pump Diameter": "4 Inch", "Motor Protection": "Thermal Overload Cutout Inside The Motor"}', 'agromax-deep-well-pumps-high-jet-series-0-5-hp', FALSE, TRUE, 0, TRUE, 'https://agromax.lk/wp-content/uploads/2024/04/Deep-Well-Pumps.jpg', 0.00, null, '1-Year Manufacturer Warranty', '4QJM2/7-0.37', '4QJM2/7-0.37' ),

                                                                                                                                                                         ( 10, 'Agromax Tube Well Pumps | High Jet Series | 0.75 HP | 195Ft', '{"Pipe Diameter": {"Outlet Size": "1¼ Inch"}, "Hose Power": "0.75HP", "Total Head": {"Feet": "195", "Meter": "59"}, "Maximum Capacity": {"Liter Per Hour": "6000"}, "Frequencies": {"Hertz": "50Hz"}, "Voltage": "180V- 220V", "R.P.M.": "2850", "Wire": "100 Ft / 100% Copper 4 Core Wire", "Pump Diameter": "4 Inch", "Motor Protection": "Thermal Overload Cutout Inside The Motor"}', 'agromax-deep-well-pumps-high-jet-series-0-75-hp', FALSE, TRUE, 0, TRUE, 'https://agromax.lk/wp-content/uploads/2024/04/Deep-Well-Pumps.jpg', 0.00, null, '1-Year Manufacturer Warranty', '4QJM2/9-0.55', '4QJM2/9-0.55' ),

                                                                                                                                                                         ( 10, 'Agromax Tube Well Pumps | High Jet Series | 1 HP | 238Ft', '{"Pipe Diameter": {"Outlet Size": "1¼ Inch"}, "Hose Power": "1.0HP", "Total Head": {"Feet": "238", "Meter": "72"}, "Maximum Capacity": {"Liter Per Hour": "6000"}, "Frequencies": {"Hertz": "50Hz"}, "Voltage": "180V- 220V", "R.P.M.": "2850", "Wire": "100 Ft / 100% Copper 4 Core Wire", "Pump Diameter": "4 Inch", "Motor Protection": "Thermal Overload Cutout Inside The Motor"}', 'agromax-deep-well-pumps-high-jet-series-1-hp', FALSE, TRUE, 0, TRUE, 'https://agromax.lk/wp-content/uploads/2024/04/Deep-Well-Pumps.jpg', 0.00, null, '1-Year Manufacturer Warranty', '4QJM2/11-0.75', '4QJM2/11-0.75' ),

                                                                                                                                                                         ( 10, 'Agromax Tube Well Pumps | High Jet Series | 1.5 HP | 343Ft', '{"Pipe Diameter": {"Outlet Size": "1¼ Inch"}, "Hose Power": "1.5", "Total Head": {"Feet": "343", "Meter": "46"}, "Maximum Capacity": {"Liter Per Hour": "6000"}, "Frequencies": {"Hertz": "50Hz"}, "Voltage": "180V- 220V", "R.P.M.": "2850", "Wire": "100 Ft / 100% Copper 4 Core Wire", "Pump Diameter": "4 Inch", "Motor Protection": "Thermal Overload Cutout Inside The Motor"}', 'agromax-deep-well-pumps-high-jet-series-1-5-hp', FALSE, TRUE, 0, TRUE, 'https://agromax.lk/wp-content/uploads/2024/04/Deep-Well-Pumps.jpg', 0.00, null, '1-Year Manufacturer Warranty', '4QJM2/16-1.1', '4QJM2/16-1.1' ),

                                                                                                                                                                         ( 10, 'Agromax Tube Well Pumps | High Jet Series | 2 HP | 429Ft', '{"Pipe Diameter": {"Outlet Size": "1¼ Inch"}, "Hose Power": "2.0HP", "Total Head": {"Feet": "429", "Meter": "130"}, "Maximum Capacity": {"Liter Per Hour": "6000"}, "Frequencies": {"Hertz": "50Hz"}, "Voltage": "180V- 220V", "R.P.M.": "2850", "Wire": "100 Ft / 100% Copper 4 Core Wire", "Pump Diameter": "4 Inch", "Motor Protection": "Thermal Overload Cutout Inside The Motor"}', 'agromax-deep-well-pumps-high-jet-series-2-hp', FALSE, TRUE, 0, TRUE, 'https://agromax.lk/wp-content/uploads/2024/04/Deep-Well-Pumps.jpg', 0.00, null, '1-Year Manufacturer Warranty', '4QJM2/20-1.5', '4QJM2/20-1.5' ),

                                                                                                                                                                         ( 10, 'Agromax Tube Well Pumps | High Jet Series | 3 HP | 620Ft', '{"Pipe Diameter": {"Outlet Size": "1¼ Inch"}, "Hose Power": "3.0HP", "Total Head": {"Feet": "620", "Meter": "188"}, "Maximum Capacity": {"Liter Per Hour": "6000"}, "Frequencies": {"Hertz": "50Hz"}, "Voltage": "180V- 220V", "R.P.M.": "2850", "Wire": "100 Ft / 100% Copper 4 Core Wire", "Pump Diameter": "4 Inch", "Motor Protection": "Thermal Overload Cutout Inside The Motor"}', 'agromax-deep-well-pumps-high-jet-series-3-hp', FALSE, TRUE, 0, TRUE, 'https://agromax.lk/wp-content/uploads/2024/04/Deep-Well-Pumps.jpg', 0.00, null, '1-Year Manufacturer Warranty', '4QJM2/26-2.2', '4QJM2/26-2.2' ),

-- Agri Flow Series
                                                                                                                                                                         ( 11, 'Agromax Tube Well Pumps | Agri Flow Series | 0.75 HP | 139Ft', '{"Pipe Diameter": {"Outlet Size": "1½ Inch"}, "Hose Power": "0.75HP", "Total Head": {"Feet": "139", "Meter": "42"}, "Maximum Capacity": {"Liter Per Hour": "9000"}, "Frequencies": {"Hertz": "50Hz"}, "Voltage": "180V- 220V", "R.P.M.": "2850", "Wire": "100 Ft / 100% Copper 4 Core Wire", "Pump Diameter": "4 Inch", "Motor Protection": "Thermal Overload Cutout Inside The Motor"}', 'agromax-deep-well-pumps-agri-flow-series-0-75-hp', FALSE, TRUE, 0, TRUE, 'https://agromax.lk/wp-content/uploads/2024/04/Deep-Well-Pumps.jpg', 0.00, null, '1-Year Manufacturer Warranty', '4QJM4/7-0.55', '4QJM4/7-0.55' ),

                                                                                                                                                                         ( 11, 'Agromax Tube Well Pumps | Agri Flow Series | 1 HP | 178Ft', '{"Pipe Diameter": {"Outlet Size": "1½ Inch"}, "Hose Power": "1.0HP", "Total Head": {"Feet": "178", "Meter": "54"}, "Maximum Capacity": {"Liter Per Hour": "9000"}, "Frequencies": {"Hertz": "50Hz"}, "Voltage": "180V- 220V", "R.P.M.": "2850", "Wire": "100 Ft / 100% Copper 4 Core Wire", "Pump Diameter": "4 Inch", "Motor Protection": "Thermal Overload Cutout Inside The Motor"}', 'agromax-deep-well-pumps-agri-flow-series-1-hp', FALSE, TRUE, 0, TRUE, 'https://agromax.lk/wp-content/uploads/2024/04/Deep-Well-Pumps.jpg', 0.00, null, '1-Year Manufacturer Warranty', '4QJM4/9-0.75', '4QJM4/9-0.75' ),

                                                                                                                                                                         ( 11, 'Agromax Tube Well Pumps | Agri Flow Series | 1.5 HP | 234Ft', '{"Pipe Diameter": {"Outlet Size": "1½ Inch"}, "Hose Power": "1.5HP", "Total Head": {"Feet": "234", "Meter": "71"}, "Maximum Capacity": {"Liter Per Hour": "9000"}, "Frequencies": {"Hertz": "50Hz"}, "Voltage": "180V- 220V", "R.P.M.": "2850", "Wire": "100 Ft / 100% Copper 4 Core Wire", "Pump Diameter": "4 Inch", "Motor Protection": "Thermal Overload Cutout Inside The Motor"}', 'agromax-deep-well-pumps-agri-flow-series-1-5-hp', FALSE, TRUE, 0, TRUE, 'https://agromax.lk/wp-content/uploads/2024/04/Deep-Well-Pumps.jpg', 0.00, null, '1-Year Manufacturer Warranty', '4QJM4/12-1.1', '4QJM4/12-1.1' ),

-- Agri Flow Plus Series
                                                                                                                                                                         ( 12, 'Agromax Tube Well Pumps | Agri Flow Plus Series | 1.25 HP | 122Ft', '{"Pipe Diameter": {"Outlet Size": "2 Inch"}, "Hose Power": "1.25HP", "Total Head": {"Feet": "122", "Meter": "37"}, "Maximum Capacity": {"Liter Per Hour": "12000"}, "Frequencies": {"Hertz": "50Hz"}, "Voltage": "180V- 220V", "R.P.M.": "2850", "Wire": "100 Ft / 100% Copper 4 Core Wire", "Pump Diameter": "4 Inch", "Motor Protection": "Thermal Overload Cutout Inside The Motor"}', 'agromax-deep-well-pumps-agri-flow-plus-series-1-hp', FALSE, TRUE, 0, TRUE, 'https://agromax.lk/wp-content/uploads/2024/04/Deep-Well-Pumps.jpg', 0.00, null, '1-Year Manufacturer Warranty', '4QJM6/6-0.75', '4QJM6/6-0.75' ),

                                                                                                                                                                         ( 12, 'Agromax Tube Well Pumps | Agri Flow Plus Series | 1.75 HP | 165Ft', '{"Pipe Diameter": {"Outlet Size": "2 Inch"}, "Hose Power": "1.75HP", "Total Head": {"Feet": "165", "Meter": "50"}, "Maximum Capacity": {"Liter Per Hour": "12000"}, "Frequencies": {"Hertz": "50Hz"}, "Voltage": "180V- 220V", "R.P.M.": "2850", "Wire": "100 Ft / 100% Copper 4 Core Wire", "Pump Diameter": "4 Inch", "Motor Protection": "Thermal Overload Cutout Inside The Motor"}', 'agromax-deep-well-pumps-agri-flow-plus-series-1-5-hp', FALSE, TRUE, 0, TRUE, 'https://agromax.lk/wp-content/uploads/2024/04/Deep-Well-Pumps.jpg', 0.00, null, '1-Year Manufacturer Warranty', '4QJM6/8-1.1', '4QJM6/8-1.1' ),

                                                                                                                                                                         ( 12, 'Agromax Tube Well Pumps | Agri Flow Plus Series | 2 HP | 205Ft', '{"Pipe Diameter": {"Outlet Size": "2 Inch"}, "Hose Power": "2HP", "Total Head": {"Feet": "205", "Meter": "62"}, "Maximum Capacity": {"Liter Per Hour": "12000"}, "Frequencies": {"Hertz": "50Hz"}, "Voltage": "180V- 220V", "R.P.M.": "2850", "Wire": "100 Ft / 100% Copper 4 Core Wire", "Pump Diameter": "4 Inch", "Motor Protection": "Thermal Overload Cutout Inside The Motor"}', 'agromax-deep-well-pumps-agri-flow-plus-series-2-hp', FALSE, TRUE, 0, TRUE, 'https://agromax.lk/wp-content/uploads/2024/04/Deep-Well-Pumps.jpg', 0.00, null, '1-Year Manufacturer Warranty', '4QJM6/10-1.5', '4QJM6/10-1.5' ),

-- Bowser Series
                                                                                                                                                                         ( 13, 'Agromax Tube Well Pumps | Bowser Series | 2 HP | 108Ft', '{"Pipe Diameter": {"Outlet Size": "2 Inch"}, "Hose Power": "2HP", "Total Head": {"Feet": "108", "Meter": "33"}, "Maximum Capacity": {"Liter Per Hour": "21000"}, "Frequencies": {"Hertz": "50Hz"}, "Voltage": "180V- 220V", "R.P.M.": "2850", "Wire": "100 Ft / 100% Copper 4 Core Wire", "Pump Diameter": "4 Inch", "Motor Protection": "Thermal Overload Cutout Inside The Motor"}', 'agromax-deep-well-pumps-bowser-series-2-hp', FALSE, TRUE, 0, TRUE, 'https://agromax.lk/wp-content/uploads/2024/04/Deep-Well-Pumps.jpg', 0.00, null, '1-Year Manufacturer Warranty', '4QJ1000/7IMP/150KW', '4QJ1000/7IMP/150KW' ),

                                                                                                                                                                         (13, 'Agromax Tube Well Pumps | Bowser Series | 2.5 HP | 144Ft', '{"Pipe Diameter": {"Outlet Size": "2 Inch"}, "Hose Power": "2.5HP", "Total Head": {"Feet": "144", "Meter": "44"}, "Maximum Capacity": {"Liter Per Hour": "21000"}, "Frequencies": {"Hertz": "50Hz"}, "Voltage": "180V-220V", "R.P.M.": "2850", "Wire": "100 Ft / 100% Copper 4 Core Wire", "Pump Diameter": "4 Inch", "Motor Protection": "Thermal Overload Cutout Inside The Motor"}', 'agromax-deep-well-pumps-bowser-series-2-5-hp', FALSE, TRUE, 0, TRUE, 'https://agromax.lk/wp-content/uploads/2024/04/Deep-Well-Pumps.jpg', 0.00, null, '1-Year Manufacturer Warranty', '4QJ1000/8IMP/180KW', '4QJ1000/8IMP/180KW'),

                                                                                                                                                                         (13, 'Agromax Tube Well Pumps | Bowser Series | 3 HP | 164Ft', '{"Pipe Diameter": {"Outlet Size": "2 Inch"}, "Hose Power": "3.0HP", "Total Head": {"Feet": "164", "Meter": "50"}, "Maximum Capacity": {"Liter Per Hour": "21000"}, "Frequencies": {"Hertz": "50Hz"}, "Voltage": "180V-220V", "R.P.M.": "2850", "Wire": "100 Ft / 100% Copper 4 Core Wire", "Pump Diameter": "4 Inch", "Motor Protection": "Thermal Overload Cutout Inside The Motor"}', 'agromax-deep-well-pumps-bowser-series-3-hp', FALSE, TRUE, 0, TRUE, 'https://agromax.lk/wp-content/uploads/2024/04/Deep-Well-Pumps.jpg', 0.00, null, '1-Year Manufacturer Warranty', '4QJ1000/9IMP/220KW', '4QJ1000/9IMP/220KW'),

                                                                                                                                                                         (13, 'Agromax Tube Well Pumps | Bowser Series | 3.5 HP | 200Ft', '{"Pipe Diameter": {"Outlet Size": "2 Inch"}, "Hose Power": "3.5HP", "Total Head": {"Feet": "200", "Meter": "61"}, "Maximum Capacity": {"Liter Per Hour": "21000"}, "Frequencies": {"Hertz": "50Hz"}, "Voltage": "180V-220V", "R.P.M.": "2850", "Wire": "100 Ft / 100% Copper 4 Core Wire", "Pump Diameter": "4 Inch", "Motor Protection": "Thermal Overload Cutout Inside The Motor"}', 'agromax-deep-well-pumps-bowser-series-3-5-hp', FALSE, TRUE, 0, TRUE, 'https://agromax.lk/wp-content/uploads/2024/04/Deep-Well-Pumps.jpg', 0.00, null, '1-Year Manufacturer Warranty', '4QJ1000/11IMP/260KW', '4QJ1000/11IMP/260KW'),

                                                                                                                                                                         (9, 'Agromax Tube Well Pumps | Domestic series | 1 HP | 363Ft', '{"Pipe Diameter": {"Outlet Size": "1¼ Inch"}, "Hose Power": "1.0HP", "Total Head": {"Feet": "363", "Meter": "110"}, "Maximum Capacity": {"Liter Per Hour": "2700"}, "Frequencies": {"Hertz": "50Hz"}, "Voltage": "180V-220V", "R.P.M.": "2850", "Wire": "100 Ft / 100% Copper 4 Core Wire", "Pump Diameter": "3 Inch", "Motor Protection": "Thermal Overload Cutout Inside The Motor"}', 'agromax-tube-well-pumps-domestic-series-1-hp-363ft', FALSE, TRUE, 0, TRUE, 'https://agromax.lk/wp-content/uploads/2024/04/Deep-Well-Pumps.jpg', 0.00, null, '1-Year Manufacturer Warranty', '3SDm1.8/27-0.75', '3SDm1.8/27-0.75'),

                                                                                                                                                                         (9, 'Agromax Tube Well Pumps | Domestic series | 1.5 HP | 460Ft', '{"Pipe Diameter": {"Outlet Size": "1¼ Inch"}, "Hose Power": "1.5HP", "Total Head": {"Feet": "460", "Meter": "140"}, "Maximum Capacity": {"Liter Per Hour": "2700"}, "Frequencies": {"Hertz": "50Hz"}, "Voltage": "180V-220V", "R.P.M.": "2850", "Wire": "100 Ft / 100% Copper 4 Core Wire", "Pump Diameter": "3 Inch", "Motor Protection": "Thermal Overload Cutout Inside The Motor"}', 'agromax-tube-well-pumps-domestic-series-1-5-hp-490ft', FALSE, TRUE, 0, TRUE, 'https://agromax.lk/wp-content/uploads/2024/04/Deep-Well-Pumps.jpg', 0.00, null, '1-Year Manufacturer Warranty', '3SDm1.8/33-1.1', '3SDm1.8/33-1.1'),

                                                                                                                                                                         (11, 'Agromax Tube Well Pumps | Agri Flow Series | 1.75 HP | 295Ft', '{"Pipe Diameter": {"Outlet Size": "1½ Inch"}, "Hose Power": "1.75HP", "Total Head": {"Feet": "295", "Meter": "89"}, "Maximum Capacity": {"Liter Per Hour": "9000"}, "Frequencies": {"Hertz": "50Hz"}, "Voltage": "180V-220V", "R.P.M.": "2850", "Wire": "100 Ft / 100% Copper 4 Core Wire", "Pump Diameter": "4 Inch", "Motor Protection": "Thermal Overload Cutout Inside The Motor"}', 'agromax-tube-well-pumps-agri-flow-series-1-75-hp-295ft', FALSE, TRUE, 0, TRUE, 'https://agromax.lk/wp-content/uploads/2024/04/Deep-Well-Pumps.jpg', 0.00, null, '1-Year Manufacturer Warranty', '4QJM4/13-1.3', '4QJM4/13-1.3'),

                                                                                                                                                                         (14, 'Agromax Horizontal Multistage Pump 1 ¼ "x 1" / 2.0HP / 262Ft', '{"Pipe Diameter": {"Inlet Size": "1 ¼ Inch", "Outlet Size": "1 Inch"}, "Hose Power": "2.0HP", "Total Head": {"Feet": "262", "Meter": "79"}, "Maximum Capacity": {"Liter Per Hour": "6600"}, "Frequencies": {"Hertz": "50Hz"}, "Voltage": "180V-220V", "R.P.M.": "2850", "Motor Protection": "Thermal Overload Cutout Inside The Motor"}', 'agromax-horizontal-multistage-pump-1-¼-x-1-2-0hp-262ft', FALSE, TRUE, 0, TRUE, 'https://agromax.lk/wp-content/uploads/2024/04/engine-2.jpg', 0.00, null, '5 Years manufacturer warranty. (01 Year Comprehensive Warranty, 04 Years Service Warranty)', 'AMP200MS', 'AMP200MS'),

                                                                                                                                                                         (3, 'Agromax Sea Water & Chemical Stainless Steel Pump 1 Hp , 1" , 105ft', '{"Pipe Diameter": {"Outlet Size": "1 Inch"}, "Hose Power": "1.0HP", "Total Head": {"Feet": "105", "Meter": "31"}, "Maximum Capacity": {"Liter Per Hour": "1500"}, "Frequencies": {"Hertz": "50Hz"}, "Voltage": "180V-220V", "R.P.M.": "2850", "Motor Protection": "Thermal Overload Cutout Inside The Motor"}', 'agromax-sea-water-chemical-stainless-steel-pump-1-hp-1-105ft', FALSE, TRUE, 0, TRUE, 'https://agromax.lk/wp-content/uploads/2024/04/engine-3.jpg', 0.00, null, '6 Month manufacturer warranty.', 'AQDX100SS', 'AQDX100SS'),

                                                                                                                                                                         (3, 'Agromax Sea Water & Chemical Stainless Steel Pump 1 Hp , 2" , 52ft', '{"Pipe Diameter": {"Outlet Size": "2 Inch"}, "Hose Power": "1.0HP", "Total Head": {"Feet": "52", "Meter": "16"}, "Maximum Capacity": {"Liter Per Hour": "10000"}, "Frequencies": {"Hertz": "50Hz"}, "Voltage": "180V-220V", "R.P.M.": "2850", "Motor Protection": "Thermal Overload Cutout Inside The Motor"}', 'agromax-sea-water-chemical-stainless-steel-pump-1-hp-2-52ft', FALSE, TRUE, 0, TRUE, 'https://agromax.lk/wp-content/uploads/2024/04/engine-3.jpg', 0.00, null, '6 Month manufacturer warranty.', 'AQDX101SS', 'AQDX101SS'),

                                                                                                                                                                         (3, 'Agromax Food Grade Stainless Steel Pump 0.35hp , 1" , 23ft', '{"Pipe Diameter": {"Outlet Size": "1 Inch"}, "Hose Power": "0.35HP", "Total Head": {"Feet": "23", "Meter": "7"}, "Maximum Capacity": {"Liter Per Hour": "3000"}, "Frequencies": {"Hertz": "50Hz"}, "Voltage": "180V-220V", "R.P.M.": "2850", "Motor Protection": "Thermal Overload Cutout Inside The Motor"}', 'agromax-food-grade-stainless-steel-pump-0-35hp-1-23ft', FALSE, TRUE, 0, TRUE, 'https://agromax.lk/wp-content/uploads/2024/04/engine-4.jpg', 0.00, null, '6 Month manufacturer warranty.', 'HSP250', 'HSP250'),

                                                                                                                                                                         (3, 'Agromax Garden Pump 0.5hp , 1" , 23ft', '{"Pipe Diameter": {"Outlet Size": "1 Inch"}, "Hose Power": "0.5HP", "Total Head": {"Feet": "23", "Meter": "7"}, "Maximum Capacity": {"Liter Per Hour": "1200"}, "Frequencies": {"Hertz": "50Hz"}, "Voltage": "180V-220V", "R.P.M.": "2850", "Motor Protection": "Thermal Overload Cutout Inside The Motor"}', 'agromax-garden-pump-0-5hp-1-23ft', FALSE, TRUE, 0, TRUE, 'https://agromax.lk/wp-content/uploads/2024/04/engine-5.jpg', 0.00, null, '6 Month manufacturer warranty.', 'AGS150', 'AGS150'),

                                                                                                                                                                         (3, 'Agromax Dc Boat Pump 0.35hp, 1", 23ft', '{"Pipe Diameter": {"Outlet Size": "1 Inch"}, "Hose Power": "0.35HP", "Total Head": {"Feet": "23", "Meter": "7"}, "Maximum Capacity": {"Liter Per Hour": "3000"}, "Voltage": "250V"}', 'agromax-dc-boat-pump-0-35hp-1-23ft', FALSE, TRUE, 0, TRUE, 'https://agromax.lk/wp-content/uploads/2024/04/Untitled-design-2024-04-29T123920.234.jpg', 0.00, null, '6 Month manufacturer warranty.', 'ABTDC250', 'ABTDC250'),

                                                                                                                                                                         (15, 'Solar Powered Water Pump | Package 1', '{"Components": ["1 Submersible Pump - 750W", "1 Inventer - 750W / 1HP", "2 Panal - 350W", "1 Structure"]}', 'solar-powered-water-pump-package-1', FALSE, TRUE, 0, TRUE, 'https://agromax.lk/wp-content/uploads/2024/05/Untitled-design-2024-05-07T171145.218.jpg', 0.00, null, '', '', ''),

                                                                                                                                                                         (15, 'Solar Powered Water Pump | Package 2', '{}', 'solar-powered-water-pump-package-2', FALSE, TRUE, 0, TRUE, 'https://agromax.lk/wp-content/uploads/2024/05/Untitled-design-2024-05-07T171145.218.jpg', 0.00, null, '', '', '');

INSERT INTO users (
    id,
    name,
    email,
    password,
    role,
    isActive
) VALUES (
             -1,
             'Test User',
             'testuser@example.com',
             'password123',
             'user',
             TRUE
         );





ALTER TABLE orders ADD COLUMN orderNumber VARCHAR(255);
ALTER TABLE orders ADD UNIQUE(orderNumber);

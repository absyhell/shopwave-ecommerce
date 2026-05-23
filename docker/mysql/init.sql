-- =====================================================
-- ShopWave E-Commerce Platform — Database Schema
-- MySQL 8.0+  |  UTF-8 Unicode
-- =====================================================

SET NAMES utf8mb4;
SET time_zone = '+00:00';

-- ── USERS ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
    id                   BIGINT AUTO_INCREMENT PRIMARY KEY,
    first_name           VARCHAR(50)  NOT NULL,
    last_name            VARCHAR(50)  NOT NULL,
    email                VARCHAR(100) NOT NULL UNIQUE,
    password             VARCHAR(255) NOT NULL,
    phone                VARCHAR(15),
    avatar_url           VARCHAR(500),
    role                 ENUM('USER','ADMIN') NOT NULL DEFAULT 'USER',
    is_enabled           BOOLEAN NOT NULL DEFAULT TRUE,
    is_email_verified    BOOLEAN NOT NULL DEFAULT FALSE,
    refresh_token        TEXT,
    password_reset_token VARCHAR(255),
    created_at           DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at           DATETIME(6),
    INDEX idx_user_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── CATEGORIES ────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS categories (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(100) NOT NULL UNIQUE,
    slug        VARCHAR(120) NOT NULL UNIQUE,
    description TEXT,
    image_url   VARCHAR(500),
    is_active   BOOLEAN NOT NULL DEFAULT TRUE,
    parent_id   BIGINT,
    created_at  DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at  DATETIME(6),
    CONSTRAINT fk_category_parent FOREIGN KEY (parent_id) REFERENCES categories(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── PRODUCTS ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS products (
    id                   BIGINT AUTO_INCREMENT PRIMARY KEY,
    name                 VARCHAR(200) NOT NULL,
    slug                 VARCHAR(220) NOT NULL UNIQUE,
    description          TEXT         NOT NULL,
    short_description    VARCHAR(500),
    price                DECIMAL(10,2) NOT NULL,
    compare_price        DECIMAL(10,2),
    cost_price           DECIMAL(10,2),
    stock_quantity       INT          NOT NULL DEFAULT 0,
    low_stock_threshold  INT                   DEFAULT 10,
    sku                  VARCHAR(100)  UNIQUE,
    brand                VARCHAR(100),
    weight               DOUBLE,
    is_active            BOOLEAN NOT NULL DEFAULT TRUE,
    is_featured          BOOLEAN NOT NULL DEFAULT FALSE,
    is_digital           BOOLEAN NOT NULL DEFAULT FALSE,
    average_rating       DECIMAL(3,2)  DEFAULT 0.00,
    review_count         INT           DEFAULT 0,
    sold_count           INT           DEFAULT 0,
    category_id          BIGINT NOT NULL,
    created_at           DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at           DATETIME(6),
    INDEX idx_product_slug      (slug),
    INDEX idx_product_category  (category_id),
    INDEX idx_product_active    (is_active),
    INDEX idx_product_featured  (is_featured),
    INDEX idx_product_price     (price),
    FULLTEXT INDEX ft_product_search (name, description, brand),
    CONSTRAINT fk_product_category FOREIGN KEY (category_id) REFERENCES categories(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── PRODUCT IMAGES ────────────────────────────────────────
CREATE TABLE IF NOT EXISTS product_images (
    id         BIGINT AUTO_INCREMENT PRIMARY KEY,
    image_url  VARCHAR(500) NOT NULL,
    public_id  VARCHAR(200),
    alt_text   VARCHAR(200),
    sort_order INT           DEFAULT 0,
    is_primary BOOLEAN       DEFAULT FALSE,
    product_id BIGINT NOT NULL,
    created_at DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6),
    CONSTRAINT fk_img_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── ADDRESSES ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS addresses (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    full_name       VARCHAR(100) NOT NULL,
    phone           VARCHAR(15)  NOT NULL,
    address_line1   VARCHAR(200) NOT NULL,
    address_line2   VARCHAR(200),
    city            VARCHAR(100) NOT NULL,
    state           VARCHAR(100) NOT NULL,
    postal_code     VARCHAR(10)  NOT NULL,
    country         VARCHAR(100) NOT NULL,
    is_default      BOOLEAN       DEFAULT FALSE,
    address_type    VARCHAR(20)   DEFAULT 'HOME',
    user_id         BIGINT NOT NULL,
    created_at      DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at      DATETIME(6),
    CONSTRAINT fk_addr_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── CARTS ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS carts (
    id         BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id    BIGINT NOT NULL UNIQUE,
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6),
    CONSTRAINT fk_cart_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── CART ITEMS ────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS cart_items (
    id         BIGINT AUTO_INCREMENT PRIMARY KEY,
    cart_id    BIGINT NOT NULL,
    product_id BIGINT NOT NULL,
    quantity   INT    NOT NULL,
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6),
    UNIQUE KEY uq_cart_product (cart_id, product_id),
    CONSTRAINT fk_ci_cart    FOREIGN KEY (cart_id)    REFERENCES carts(id)    ON DELETE CASCADE,
    CONSTRAINT fk_ci_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── WISHLISTS ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS wishlists (
    id         BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id    BIGINT NOT NULL UNIQUE,
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6),
    CONSTRAINT fk_wl_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS wishlist_products (
    wishlist_id BIGINT NOT NULL,
    product_id  BIGINT NOT NULL,
    PRIMARY KEY (wishlist_id, product_id),
    CONSTRAINT fk_wp_wishlist FOREIGN KEY (wishlist_id) REFERENCES wishlists(id)  ON DELETE CASCADE,
    CONSTRAINT fk_wp_product  FOREIGN KEY (product_id)  REFERENCES products(id)   ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── ORDERS ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS orders (
    id                    BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_number          VARCHAR(50)   NOT NULL UNIQUE,
    user_id               BIGINT        NOT NULL,
    status                ENUM('PENDING','CONFIRMED','PROCESSING','SHIPPED','DELIVERED','CANCELLED','REFUNDED','RETURNED') NOT NULL DEFAULT 'PENDING',
    subtotal              DECIMAL(10,2) NOT NULL,
    discount_amount       DECIMAL(10,2)          DEFAULT 0.00,
    shipping_amount       DECIMAL(10,2)          DEFAULT 0.00,
    tax_amount            DECIMAL(10,2)          DEFAULT 0.00,
    total_amount          DECIMAL(10,2) NOT NULL,
    payment_method        ENUM('STRIPE','RAZORPAY','CASH_ON_DELIVERY','BANK_TRANSFER'),
    payment_status        ENUM('PENDING','PAID','FAILED','REFUNDED','PARTIALLY_REFUNDED') NOT NULL DEFAULT 'PENDING',
    payment_intent_id     VARCHAR(200),
    coupon_code           VARCHAR(50),
    shipping_full_name    VARCHAR(100),
    shipping_phone        VARCHAR(15),
    shipping_address_line1 VARCHAR(200),
    shipping_address_line2 VARCHAR(200),
    shipping_city         VARCHAR(100),
    shipping_state        VARCHAR(100),
    shipping_postal_code  VARCHAR(10),
    shipping_country      VARCHAR(100),
    tracking_number       VARCHAR(100),
    notes                 TEXT,
    estimated_delivery    DATETIME,
    delivered_at          DATETIME,
    created_at            DATETIME(6)   NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at            DATETIME(6),
    INDEX idx_order_user    (user_id),
    INDEX idx_order_status  (status),
    INDEX idx_order_number  (order_number),
    INDEX idx_order_payment (payment_status),
    CONSTRAINT fk_order_user FOREIGN KEY (user_id) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── ORDER ITEMS ───────────────────────────────────────────
CREATE TABLE IF NOT EXISTS order_items (
    id                BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_id          BIGINT        NOT NULL,
    product_id        BIGINT        NOT NULL,
    quantity          INT           NOT NULL,
    unit_price        DECIMAL(10,2) NOT NULL,
    total_price       DECIMAL(10,2) NOT NULL,
    product_name      VARCHAR(200)  NOT NULL,
    product_image_url VARCHAR(500),
    product_sku       VARCHAR(100),
    created_at        DATETIME(6)   NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at        DATETIME(6),
    CONSTRAINT fk_oi_order   FOREIGN KEY (order_id)   REFERENCES orders(id)   ON DELETE CASCADE,
    CONSTRAINT fk_oi_product FOREIGN KEY (product_id) REFERENCES products(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── REVIEWS ───────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS reviews (
    id                BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id           BIGINT NOT NULL,
    product_id        BIGINT NOT NULL,
    rating            INT    NOT NULL CHECK (rating BETWEEN 1 AND 5),
    title             VARCHAR(200) NOT NULL,
    comment           TEXT         NOT NULL,
    is_verified_purchase BOOLEAN    DEFAULT FALSE,
    is_approved       BOOLEAN       DEFAULT TRUE,
    helpful_count     INT           DEFAULT 0,
    created_at        DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at        DATETIME(6),
    UNIQUE KEY uq_user_product_review (user_id, product_id),
    CONSTRAINT fk_rev_user    FOREIGN KEY (user_id)    REFERENCES users(id)    ON DELETE CASCADE,
    CONSTRAINT fk_rev_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── COUPONS ───────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS coupons (
    id                       BIGINT AUTO_INCREMENT PRIMARY KEY,
    code                     VARCHAR(50)   NOT NULL UNIQUE,
    description              VARCHAR(200)  NOT NULL,
    discount_type            ENUM('PERCENTAGE','FIXED_AMOUNT') NOT NULL,
    discount_value           DECIMAL(10,2) NOT NULL,
    minimum_order_amount     DECIMAL(10,2),
    maximum_discount_amount  DECIMAL(10,2),
    usage_limit              INT,
    usage_count              INT           DEFAULT 0,
    per_user_limit           INT           DEFAULT 1,
    start_date               DATETIME      NOT NULL,
    end_date                 DATETIME      NOT NULL,
    is_active                BOOLEAN       DEFAULT TRUE,
    created_at               DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at               DATETIME(6)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- SEED DATA
-- =====================================================

-- Admin user  (password: Admin@123)
INSERT INTO users (first_name, last_name, email, password, role, is_enabled, is_email_verified)
VALUES ('Admin', 'ShopWave', 'admin@shopwave.com',
        '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewkLCcPg5cW3BFBO', 'ADMIN', TRUE, TRUE);

-- Regular user  (password: User@123)
INSERT INTO users (first_name, last_name, email, password, role, is_enabled, is_email_verified)
VALUES ('John', 'Doe', 'user@shopwave.com',
        '$2a$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2uheWG/igi', 'USER', TRUE, TRUE);

-- Categories
INSERT INTO categories (name, slug, description, image_url, is_active) VALUES
('Electronics',   'electronics',   'Gadgets, phones, laptops and more',         'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=400', TRUE),
('Fashion',       'fashion',       'Clothing, shoes and accessories',            'https://images.unsplash.com/photo-1445205170230-053b83016050?w=400', TRUE),
('Home & Living', 'home-living',   'Furniture, decor and kitchen essentials',    'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400', TRUE),
('Sports',        'sports',        'Sports equipment and fitness gear',          'https://images.unsplash.com/photo-1517649763962-0c623066013b?w=400', TRUE),
('Books',         'books',         'Fiction, non-fiction and educational books', 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400', TRUE),
('Beauty',        'beauty',        'Skincare, makeup and personal care',         'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=400', TRUE);

-- Products (Electronics)
INSERT INTO products (name, slug, description, short_description, price, compare_price, stock_quantity, sku, brand, is_active, is_featured, category_id) VALUES
('iPhone 15 Pro Max 256GB', 'iphone-15-pro-max-256gb',
 'The most advanced iPhone yet with the A17 Pro chip, titanium design, and a pro camera system.',
 'Apple A17 Pro chip, 48MP main camera, titanium frame', 134900.00, 149900.00, 50, 'APL-IP15PM-256', 'Apple', TRUE, TRUE, 1),
('Samsung Galaxy S24 Ultra', 'samsung-galaxy-s24-ultra',
 'The ultimate Galaxy experience with AI-powered features and a built-in S Pen.',
 'Galaxy AI, 200MP camera, built-in S Pen', 124999.00, 134999.00, 35, 'SAM-S24U-256', 'Samsung', TRUE, TRUE, 1),
('Sony WH-1000XM5 Headphones', 'sony-wh-1000xm5',
 'Industry-leading noise canceling headphones with exceptional sound quality.',
 'Best-in-class noise cancellation, 30hr battery', 26990.00, 34990.00, 100, 'SNY-WH1000XM5', 'Sony', TRUE, FALSE, 1),
('MacBook Air M3 13"', 'macbook-air-m3-13',
 'Supercharged by the M3 chip. Up to 18 hours of battery life.',
 'Apple M3 chip, 8GB RAM, 256GB SSD', 114900.00, 119900.00, 25, 'APL-MBA-M3-256', 'Apple', TRUE, TRUE, 1);

-- Products (Fashion)
INSERT INTO products (name, slug, description, short_description, price, compare_price, stock_quantity, sku, brand, is_active, is_featured, category_id) VALUES
('Nike Air Max 270', 'nike-air-max-270',
 'The Nike Air Max 270 delivers an ultra-comfortable ride with Max Air cushioning.',
 'Max Air heel unit, mesh upper, lightweight', 12995.00, 14995.00, 80, 'NKE-AM270-42', 'Nike', TRUE, TRUE, 2),
('Levi 501 Original Jeans', 'levis-501-original-jeans',
 'The original blue jean since 1873. A timeless classic with a straight leg fit.',
 'Classic straight fit, button fly, authentic denim', 3999.00, 5499.00, 150, 'LVI-501-32', 'Levi''s', TRUE, FALSE, 2),
('Adidas Ultraboost 23', 'adidas-ultraboost-23',
 'Responsive Boost midsole for incredible energy return with every step.',
 'Boost cushioning, Primeknit+ upper, Continental rubber', 17999.00, 19999.00, 60, 'ADI-UB23-42', 'Adidas', TRUE, TRUE, 2);

-- Products (Home & Living)
INSERT INTO products (name, slug, description, short_description, price, compare_price, stock_quantity, sku, brand, is_active, is_featured, category_id) VALUES
('Dyson V15 Detect Vacuum', 'dyson-v15-detect',
 'The most powerful, intelligent cordless vacuum. Laser detects invisible dust.',
 'Laser dust detection, LCD screen, 60min runtime', 52900.00, 59900.00, 30, 'DYS-V15-DET', 'Dyson', TRUE, TRUE, 3),
('Instant Pot Duo 7-in-1', 'instant-pot-duo-7in1',
 'The world''s best-selling multi-cooker. Pressure cooker, slow cooker, rice cooker and more.',
 '7-in-1 cooking, 6 Quart capacity, 13 smart programs', 7999.00, 9999.00, 75, 'IPC-DUO-6QT', 'Instant Pot', TRUE, FALSE, 3);

-- Products (Sports)
INSERT INTO products (name, slug, description, short_description, price, compare_price, stock_quantity, sku, brand, is_active, is_featured, category_id) VALUES
('Yoga Mat Premium 6mm', 'yoga-mat-premium-6mm',
 'Extra thick 6mm non-slip yoga mat with alignment lines. Eco-friendly TPE material.',
 '6mm thickness, non-slip surface, 183x61cm', 1499.00, 2499.00, 200, 'YGA-MAT-6MM', 'YogaBliss', TRUE, FALSE, 4),
('Whey Protein Gold Standard 2kg', 'whey-protein-gold-standard-2kg',
 '24g of whey protein per serving. Fast absorbing, supports muscle recovery.',
 '24g protein per serving, 5.5g BCAAs, 73 servings', 5499.00, 6999.00, 120, 'OPT-WP-2KG-CH', 'Optimum Nutrition', TRUE, TRUE, 4);

-- Coupons
INSERT INTO coupons (code, description, discount_type, discount_value, minimum_order_amount, maximum_discount_amount, usage_limit, per_user_limit, start_date, end_date, is_active) VALUES
('WELCOME10', 'Welcome discount — 10% off your first order', 'PERCENTAGE', 10.00, 500.00, 500.00, 1000, 1, NOW(), DATE_ADD(NOW(), INTERVAL 1 YEAR), TRUE),
('FLAT500',   'Flat ₹500 off on orders above ₹2000',         'FIXED_AMOUNT', 500.00, 2000.00, 500.00,  500, 1, NOW(), DATE_ADD(NOW(), INTERVAL 6 MONTH), TRUE),
('SAVE20',    'Save 20% — limited time offer',                'PERCENTAGE',   20.00, 1000.00, 1000.00, 200, 1, NOW(), DATE_ADD(NOW(), INTERVAL 30 DAY),    TRUE);

-- Product images (thumbnails using Unsplash)
INSERT INTO product_images (image_url, alt_text, sort_order, is_primary, product_id) VALUES
('https://images.unsplash.com/photo-1696446701796-da61225697cc?w=800', 'iPhone 15 Pro Max', 0, TRUE,  1),
('https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=800', 'Samsung S24 Ultra',  0, TRUE,  2),
('https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800', 'Sony Headphones',    0, TRUE,  3),
('https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800', 'MacBook Air M3',     0, TRUE,  4),
('https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800', 'Nike Air Max 270',  0, TRUE,  5),
('https://images.unsplash.com/photo-1542272604-787c3835535d?w=800', 'Levi Jeans',        0, TRUE,  6),
('https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=800', 'Adidas Ultraboost', 0, TRUE,  7),
('https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800', 'Dyson Vacuum',      0, TRUE,  8),
('https://images.unsplash.com/photo-1585515320310-259814833e62?w=800', 'Instant Pot',       0, TRUE,  9),
('https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800', 'Yoga Mat',          0, TRUE,  10),
('https://images.unsplash.com/photo-1593095948071-474c5cc2989d?w=800', 'Whey Protein',      0, TRUE,  11);

-- Carts & wishlists for seed users
INSERT INTO carts (user_id) VALUES (1), (2);
INSERT INTO wishlists (user_id) VALUES (1), (2);

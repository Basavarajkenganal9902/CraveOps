-- ============================================================================
-- CraveOps - Premium Restaurant Ordering & Management System
-- Complete MySQL 8 Database Setup Script
--
-- How to run:
--   Open this file in MySQL Workbench and execute the entire script once
--   against a fresh MySQL 8 server. It creates the database, all tables,
--   constraints, indexes, and rich sample data for immediate exploration.
-- ============================================================================

-- 1. Create and select database
CREATE DATABASE IF NOT EXISTS craveops_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE craveops_db;

-- Disable FK checks temporarily so tables can be recreated cleanly if needed
SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS order_items;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS menu_items;
DROP TABLE IF EXISTS menu_categories;
DROP TABLE IF EXISTS restaurants;
DROP TABLE IF EXISTS addresses;
DROP TABLE IF EXISTS users;

SET FOREIGN_KEY_CHECKS = 1;

-- ============================================================================
-- TABLE: users
-- Stores all platform accounts across CUSTOMER, RESTAURANT_OWNER, and ADMIN.
-- Passwords are stored strictly as BCrypt hashes (never plain text).
-- ============================================================================
CREATE TABLE users (
    id             BIGINT       NOT NULL AUTO_INCREMENT,
    full_name      VARCHAR(120) NOT NULL,
    email          VARCHAR(160) NOT NULL,
    password_hash  VARCHAR(255) NOT NULL,
    phone          VARCHAR(30)  NULL,
    role           VARCHAR(30)  NOT NULL DEFAULT 'CUSTOMER',
    active         BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at     DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at     DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    CONSTRAINT uk_users_email UNIQUE (email),
    CONSTRAINT chk_users_role CHECK (role IN ('CUSTOMER', 'RESTAURANT_OWNER', 'ADMIN')),
    INDEX idx_users_role (role),
    INDEX idx_users_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- TABLE: addresses
-- Saved delivery addresses belonging to registered users (1-to-many).
-- ============================================================================
CREATE TABLE addresses (
    id                     BIGINT       NOT NULL AUTO_INCREMENT,
    user_id                BIGINT       NOT NULL,
    label                  VARCHAR(60)  NOT NULL,
    recipient_name         VARCHAR(120) NOT NULL,
    phone                  VARCHAR(30)  NULL,
    address_line1          VARCHAR(255) NOT NULL,
    address_line2          VARCHAR(255) NULL,
    city                   VARCHAR(100) NOT NULL,
    state                  VARCHAR(100) NULL,
    postal_code            VARCHAR(30)  NULL,
    delivery_instructions  VARCHAR(300) NULL,
    is_default             BOOLEAN      NOT NULL DEFAULT FALSE,
    created_at             DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    CONSTRAINT fk_addresses_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    INDEX idx_addresses_user_id (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- TABLE: restaurants
-- Partner restaurant profiles managed by RESTAURANT_OWNER users.
-- is_available = kitchen open/closed toggle controlled by owner.
-- is_active    = platform enable/disable toggle controlled by admin.
-- ============================================================================
CREATE TABLE restaurants (
    id                BIGINT        NOT NULL AUTO_INCREMENT,
    owner_id          BIGINT        NOT NULL,
    name              VARCHAR(140)  NOT NULL,
    slug              VARCHAR(160)  NOT NULL,
    description       TEXT          NULL,
    cuisine_type      VARCHAR(80)   NOT NULL,
    image_url         VARCHAR(500)  NULL,
    address           VARCHAR(255)  NOT NULL,
    city              VARCHAR(100)  NOT NULL,
    phone             VARCHAR(30)   NULL,
    rating            DECIMAL(3, 2) NOT NULL DEFAULT 4.50,
    delivery_time_min INT           NOT NULL DEFAULT 25,
    delivery_time_max INT           NOT NULL DEFAULT 35,
    min_order_amount  DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    delivery_fee      DECIMAL(10, 2) NOT NULL DEFAULT 2.99,
    is_available      BOOLEAN       NOT NULL DEFAULT TRUE,
    is_active         BOOLEAN       NOT NULL DEFAULT TRUE,
    created_at        DATETIME(6)   NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at        DATETIME(6)   NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    CONSTRAINT uk_restaurants_slug UNIQUE (slug),
    CONSTRAINT fk_restaurants_owner FOREIGN KEY (owner_id) REFERENCES users (id),
    CONSTRAINT chk_restaurants_rating CHECK (rating >= 0.00 AND rating <= 5.00),
    INDEX idx_restaurants_owner_id (owner_id),
    INDEX idx_restaurants_cuisine (cuisine_type),
    INDEX idx_restaurants_active_available (is_active, is_available)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- TABLE: menu_categories
-- Logical sections inside each restaurant's menu (e.g., Starters, Mains).
-- ============================================================================
CREATE TABLE menu_categories (
    id             BIGINT      NOT NULL AUTO_INCREMENT,
    restaurant_id  BIGINT      NOT NULL,
    name           VARCHAR(80) NOT NULL,
    display_order  INT         NOT NULL DEFAULT 0,
    PRIMARY KEY (id),
    CONSTRAINT uk_category_restaurant_name UNIQUE (restaurant_id, name),
    CONSTRAINT fk_menu_categories_restaurant FOREIGN KEY (restaurant_id) REFERENCES restaurants (id) ON DELETE CASCADE,
    INDEX idx_menu_categories_restaurant (restaurant_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- TABLE: menu_items
-- Individual dishes belonging to a restaurant and menu category.
-- ============================================================================
CREATE TABLE menu_items (
    id             BIGINT         NOT NULL AUTO_INCREMENT,
    restaurant_id  BIGINT         NOT NULL,
    category_id    BIGINT         NOT NULL,
    name           VARCHAR(140)   NOT NULL,
    description    TEXT           NULL,
    price          DECIMAL(10, 2) NOT NULL,
    image_url      VARCHAR(500)   NULL,
    is_vegetarian  BOOLEAN        NOT NULL DEFAULT FALSE,
    is_popular     BOOLEAN        NOT NULL DEFAULT FALSE,
    is_available   BOOLEAN        NOT NULL DEFAULT TRUE,
    created_at     DATETIME(6)    NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at     DATETIME(6)    NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    CONSTRAINT fk_menu_items_restaurant FOREIGN KEY (restaurant_id) REFERENCES restaurants (id) ON DELETE CASCADE,
    CONSTRAINT fk_menu_items_category FOREIGN KEY (category_id) REFERENCES menu_categories (id),
    CONSTRAINT chk_menu_items_price CHECK (price >= 0.00),
    INDEX idx_menu_items_restaurant (restaurant_id),
    INDEX idx_menu_items_category (category_id),
    INDEX idx_menu_items_popular (is_popular, is_available)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- TABLE: orders
-- Customer orders with server-calculated totals and delivery snapshot.
-- Lifecycle: PLACED -> ACCEPTED -> PREPARING -> READY -> OUT_FOR_DELIVERY -> DELIVERED
-- ============================================================================
CREATE TABLE orders (
    id                    BIGINT         NOT NULL AUTO_INCREMENT,
    order_number          VARCHAR(40)    NOT NULL,
    customer_id           BIGINT         NOT NULL,
    restaurant_id         BIGINT         NOT NULL,
    status                VARCHAR(30)    NOT NULL DEFAULT 'PLACED',
    payment_method        VARCHAR(30)    NOT NULL DEFAULT 'CASH_ON_DELIVERY',
    payment_status        VARCHAR(30)    NOT NULL DEFAULT 'PENDING',
    subtotal              DECIMAL(10, 2) NOT NULL,
    delivery_fee          DECIMAL(10, 2) NOT NULL,
    tax_amount            DECIMAL(10, 2) NOT NULL,
    total_amount          DECIMAL(10, 2) NOT NULL,
    delivery_address      VARCHAR(500)   NOT NULL,
    delivery_city         VARCHAR(100)   NULL,
    delivery_postal_code  VARCHAR(30)    NULL,
    delivery_phone        VARCHAR(30)    NULL,
    customer_notes        VARCHAR(300)   NULL,
    rejection_reason      VARCHAR(300)   NULL,
    created_at            DATETIME(6)    NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at            DATETIME(6)    NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    CONSTRAINT uk_orders_order_number UNIQUE (order_number),
    CONSTRAINT fk_orders_customer FOREIGN KEY (customer_id) REFERENCES users (id),
    CONSTRAINT fk_orders_restaurant FOREIGN KEY (restaurant_id) REFERENCES restaurants (id),
    CONSTRAINT chk_orders_status CHECK (status IN ('PLACED', 'ACCEPTED', 'PREPARING', 'READY', 'OUT_FOR_DELIVERY', 'DELIVERED', 'REJECTED', 'CANCELLED')),
    CONSTRAINT chk_orders_payment_method CHECK (payment_method IN ('CASH_ON_DELIVERY', 'SIMULATED_ONLINE')),
    CONSTRAINT chk_orders_payment_status CHECK (payment_status IN ('PENDING', 'PAID', 'REFUNDED')),
    INDEX idx_orders_customer (customer_id, created_at),
    INDEX idx_orders_restaurant (restaurant_id, status),
    INDEX idx_orders_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- TABLE: order_items
-- Line items belonging to an order. Stores name & price snapshots so future
-- menu updates never alter historical receipts.
-- ============================================================================
CREATE TABLE order_items (
    id            BIGINT         NOT NULL AUTO_INCREMENT,
    order_id      BIGINT         NOT NULL,
    menu_item_id  BIGINT         NULL,
    item_name     VARCHAR(140)   NOT NULL,
    unit_price    DECIMAL(10, 2) NOT NULL,
    quantity      INT            NOT NULL,
    line_total    DECIMAL(10, 2) NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT fk_order_items_order FOREIGN KEY (order_id) REFERENCES orders (id) ON DELETE CASCADE,
    CONSTRAINT fk_order_items_menu_item FOREIGN KEY (menu_item_id) REFERENCES menu_items (id) ON DELETE SET NULL,
    CONSTRAINT chk_order_items_qty CHECK (quantity >= 1),
    INDEX idx_order_items_order (order_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- ============================================================================
-- SEED DATA
-- All seeded demo accounts use the BCrypt hash of: CraveOps@123
-- (You can also register new accounts directly through the UI.)
-- ============================================================================

INSERT INTO users (id, full_name, email, password_hash, phone, role, active, created_at) VALUES
(1, 'Elena Vance',      'admin@craveops.com',          '$2a$10$fZAYh.SqSIadMv4Vq7rLJO8CQJufsY3sK2W2YfMTVC9Xe.I0v9L6.', '+1 512 555 0100', 'ADMIN',            TRUE, DATE_SUB(NOW(6), INTERVAL 20 DAY)),
(2, 'Chef Marco Rossi', 'marco@casaoliva.com',         '$2a$10$fZAYh.SqSIadMv4Vq7rLJO8CQJufsY3sK2W2YfMTVC9Xe.I0v9L6.', '+1 512 555 0112', 'RESTAURANT_OWNER', TRUE, DATE_SUB(NOW(6), INTERVAL 18 DAY)),
(3, 'Nadia Haddad',     'nadia@botanicakitchen.com',   '$2a$10$fZAYh.SqSIadMv4Vq7rLJO8CQJufsY3sK2W2YfMTVC9Xe.I0v9L6.', '+1 512 555 0114', 'RESTAURANT_OWNER', TRUE, DATE_SUB(NOW(6), INTERVAL 17 DAY)),
(4, 'Kenji Takahashi',  'kenji@kuroizakaya.com',       '$2a$10$fZAYh.SqSIadMv4Vq7rLJO8CQJufsY3sK2W2YfMTVC9Xe.I0v9L6.', '+1 512 555 0116', 'RESTAURANT_OWNER', TRUE, DATE_SUB(NOW(6), INTERVAL 16 DAY)),
(5, 'Priya Nair',       'priya@saffronhearth.com',     '$2a$10$fZAYh.SqSIadMv4Vq7rLJO8CQJufsY3sK2W2YfMTVC9Xe.I0v9L6.', '+1 512 555 0118', 'RESTAURANT_OWNER', TRUE, DATE_SUB(NOW(6), INTERVAL 15 DAY)),
(6, 'Mateo Alvarez',    'mateo@verdetaqueria.com',     '$2a$10$fZAYh.SqSIadMv4Vq7rLJO8CQJufsY3sK2W2YfMTVC9Xe.I0v9L6.', '+1 512 555 0120', 'RESTAURANT_OWNER', TRUE, DATE_SUB(NOW(6), INTERVAL 14 DAY)),
(7, 'Claire Moreau',    'claire@levaincrumb.com',      '$2a$10$fZAYh.SqSIadMv4Vq7rLJO8CQJufsY3sK2W2YfMTVC9Xe.I0v9L6.', '+1 512 555 0122', 'RESTAURANT_OWNER', TRUE, DATE_SUB(NOW(6), INTERVAL 12 DAY)),
(8, 'Maya Lin',         'maya.lin@example.com',        '$2a$10$fZAYh.SqSIadMv4Vq7rLJO8CQJufsY3sK2W2YfMTVC9Xe.I0v9L6.', '+1 512 555 0190', 'CUSTOMER',         TRUE, DATE_SUB(NOW(6), INTERVAL 10 DAY)),
(9, 'Daniel Brooks',    'daniel.brooks@example.com',   '$2a$10$fZAYh.SqSIadMv4Vq7rLJO8CQJufsY3sK2W2YfMTVC9Xe.I0v9L6.', '+1 512 555 0194', 'CUSTOMER',         TRUE, DATE_SUB(NOW(6), INTERVAL 6 DAY));

-- Sample saved addresses for customers
INSERT INTO addresses (user_id, label, recipient_name, phone, address_line1, address_line2, city, state, postal_code, delivery_instructions, is_default) VALUES
(8, 'Home',   'Maya Lin',      '+1 512 555 0190', '412 South Congress Ave', 'Apt 4B',   'Austin', 'TX', '78704', 'Leave with concierge desk', TRUE),
(8, 'Studio', 'Maya Lin',      '+1 512 555 0190', '908 East 6th Street',    'Suite 202','Austin', 'TX', '78702', 'Ring buzzer #202',          FALSE),
(9, 'Home',   'Daniel Brooks', '+1 512 555 0194', '1520 Barton Springs Rd', NULL,       'Austin', 'TX', '78704', 'Gate code 4812',            TRUE);

-- 6 curated partner restaurants
INSERT INTO restaurants (id, owner_id, name, slug, description, cuisine_type, image_url, address, city, phone, rating, delivery_time_min, delivery_time_max, min_order_amount, delivery_fee, is_available, is_active) VALUES
(1, 3, 'Botanica Kitchen',  'botanica-kitchen',  'Sun-drenched Mediterranean plates built around heirloom produce, whipped labneh, wood-roasted vegetables, and cold-pressed olive oils.', 'Mediterranean', 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&w=1000&q=85', '214 West 2nd St',       'Austin', '+1 512 555 0114', 4.85, 22, 32, 15.00, 2.99, TRUE,  TRUE),
(2, 5, 'Saffron & Hearth',  'saffron-and-hearth','Contemporary regional Indian kitchen specializing in slow-simmered curries, clay-oven flatbreads, and aromatic saffron biryanis.',      'Indian',        'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=1000&q=85', '804 North Lamar Blvd',  'Austin', '+1 512 555 0118', 4.90, 28, 38, 18.00, 3.49, TRUE,  TRUE),
(3, 4, 'Kuro Izakaya',      'kuro-izakaya',      'Intimate Japanese noodle and small-plates counter serving 18-hour broths, crisp katsu sandos, and hand-torched coastal nigiri.',         'Japanese',      'https://images.unsplash.com/photo-1557872943-16a5ac26437e?auto=format&fit=crop&w=1000&q=85', '1102 East Cesar Chavez','Austin', '+1 512 555 0116', 4.78, 20, 30, 16.00, 2.49, TRUE,  TRUE),
(4, 2, 'Casa Oliva',        'casa-oliva',        'Wood-fired Neapolitan sourdough pizzas, house-extruded bronze-die pastas, and classic Tuscan aperitivo plates made fresh daily.',        'Italian',       'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=1000&q=85', '509 South 1st St',      'Austin', '+1 512 555 0112', 4.88, 25, 35, 15.00, 2.99, TRUE,  TRUE),
(5, 6, 'Verde Taqueria',    'verde-taqueria',    'Vibrant coastal Mexican grill pressing heirloom blue-corn tortillas to order with charcoal-seared proteins and bright citrus salsas.',   'Mexican',       'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?auto=format&fit=crop&w=1000&q=85', '1720 East 7th St',      'Austin', '+1 512 555 0120', 4.68, 15, 25, 12.00, 1.99, TRUE,  TRUE),
(6, 7, 'Levain & Crumb',    'levain-and-crumb',  'Small-batch naturally leavened bakery and daytime bistro offering laminated viennoiserie, tartines, and seasonal soups.',                'Bakery',        'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=1000&q=85', '3401 Guadalupe St',     'Austin', '+1 512 555 0122', 4.92, 20, 30, 10.00, 2.49, FALSE, TRUE);

-- Menu categories
INSERT INTO menu_categories (id, restaurant_id, name, display_order) VALUES
-- Botanica Kitchen
(1,  1, 'Small Plates',      1),
(2,  1, 'Seasonal Bowls',    2),
(3,  1, 'Sweets & Drinks',   3),
-- Saffron & Hearth
(4,  2, 'Tandoor Starters',  1),
(5,  2, 'Signature Mains',   2),
(6,  2, 'Breads & Rice',     3),
-- Kuro Izakaya
(7,  3, 'Izakaya Bites',     1),
(8,  3, 'Ramen & Rice',      2),
(9,  3, 'Drinks',            3),
-- Casa Oliva
(10, 4, 'Antipasti',         1),
(11, 4, 'Wood-Fired Pizza',  2),
(12, 4, 'Fresh Pasta',       3),
-- Verde Taqueria
(13, 5, 'Starters',          1),
(14, 5, 'Artisan Tacos',     2),
(15, 5, 'Bowls & Drinks',    3),
-- Levain & Crumb
(16, 6, 'Morning Pastries',  1),
(17, 6, 'Bistro Tartines',   2);

-- Sample menu items (36 dishes)
INSERT INTO menu_items (restaurant_id, category_id, name, description, price, image_url, is_vegetarian, is_popular, is_available) VALUES
-- Botanica Kitchen (1)
(1, 1, 'Whipped Labneh & Warm Za''atar Pita',   'Strained yogurt drizzled with wildflower honey, toasted pistachios, pomegranate, and olive oil.', 11.50, 'https://images.unsplash.com/photo-1541518763669-27fef04b14ea?auto=format&fit=crop&w=800&q=80', TRUE,  TRUE,  TRUE),
(1, 1, 'Crispy Halloumi & Fig Skewers',         'Charred Cypriot halloumi glazed with balsamic figs, mint oil, and cracked black pepper.',       13.00, 'https://images.unsplash.com/photo-1529042410759-befb1204b468?auto=format&fit=crop&w=800&q=80', TRUE,  FALSE, TRUE),
(1, 2, 'Herb-Grilled Chicken Mezze Bowl',       'Lemon-oregano chicken thighs, saffron farro, roasted heirloom carrots, hummus, and tzatziki.',  18.50, 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800&q=80', FALSE, TRUE,  TRUE),
(1, 2, 'Roasted Cauliflower & Tahini Grain Bowl','Spiced cauliflower florets, crispy chickpeas, pickled red cabbage, herb quinoa, green tahini.',16.50, 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80', TRUE,  FALSE, TRUE),
(1, 2, 'Harissa Glazed Salmon Plate',           'Seared Atlantic salmon over cucumber-dill tabbouleh, charred lemon, and sumac yogurt.',          22.00, 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=800&q=80', FALSE, TRUE,  TRUE),
(1, 3, 'Orange Blossom Baklava Tart',           'Crisp layered phyllo with crushed pistachios, cardamom syrup, and whipped mascarpone.',          8.50, 'https://images.unsplash.com/photo-1519676867240-f03562e64548?auto=format&fit=crop&w=800&q=80', TRUE,  FALSE, TRUE),

-- Saffron & Hearth (2)
(2, 4, 'Smoked Paneer Tikka',                   'House-pressed cottage cheese marinated in Kashmiri chili, hung curd, and charred bell peppers.',14.00, 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=800&q=80', TRUE,  TRUE,  TRUE),
(2, 4, 'Crisp Spinach & Chaat Tart',            'Delicate flash-fried baby spinach topped with sweet tamarind chutney, yogurt, and pomegranate.',11.00, 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=800&q=80', TRUE,  FALSE, TRUE),
(2, 5, 'Old Delhi Butter Chicken',              'Tandoor-roasted chicken simmered in velvety heirloom tomato, fenugreek, and cultured butter sauce.',19.50,'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=800&q=80', FALSE, TRUE,  TRUE),
(2, 5, 'Slow-Simmered Dal Makhani',             'Black urad lentils cooked overnight over charcoal embers with ginger, cream, and charred garlic.',16.50, 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=800&q=80', TRUE,  FALSE, TRUE),
(2, 5, 'Hyderabadi Saffron Lamb Biryani',       'Aged basmati layered with spiced braised lamb, caramelized shallots, mint, and rose water.',    23.00, 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=800&q=80', FALSE, FALSE, TRUE),
(2, 6, 'Garlic & Coriander Butter Naan',        'Blistered sourdough flatbread brushed with roasted garlic ghee and fresh cilantro.',              5.00, 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=800&q=80', TRUE,  FALSE, TRUE),

-- Kuro Izakaya (3)
(3, 7, 'Yuzu Kosho Crispy Chicken Karaage',     'Twice-fried ginger-soy marinated chicken served with charred lemon and yuzu kewpie mayo.',       12.50, 'https://images.unsplash.com/photo-1562967914-608f82629710?auto=format&fit=crop&w=800&q=80', FALSE, FALSE, TRUE),
(3, 7, 'Charred Edamame with Sea Salt',         'Blistered edamame pods tossed in smoked maldon salt, toasted sesame oil, and togarashi.',        8.00, 'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&w=800&q=80', TRUE,  FALSE, TRUE),
(3, 8, 'Black Garlic Tonkotsu Ramen',           '18-hour silky pork broth, chashu belly, soft-boiled ajitama egg, scallions, and sesame oil.',   18.00, 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=800&q=80', FALSE, TRUE,  TRUE),
(3, 8, 'Spicy Sesame Miso Mushroom Ramen',      'Roasted shiitake tare broth, charred bok choy, crispy tofu, sweet corn, and chili oil.',        17.00, 'https://images.unsplash.com/photo-1591814468924-caf88d1232e1?auto=format&fit=crop&w=800&q=80', TRUE,  FALSE, TRUE),
(3, 8, 'Seared Salmon Chirashi Bowl',           'Fresh salmon sashimi, tamagoyaki, avocado, ikura, and pickled ginger over warm sushi rice.',    21.50, 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=800&q=80', FALSE, TRUE,  TRUE),
(3, 9, 'Ceremonial Matcha Iced Latte',          'Whisked Uji matcha layered lightly over chilled oat milk and organic cane syrup.',              6.50, 'https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=800&q=80', TRUE,  FALSE, TRUE),

-- Casa Oliva (4)
(4, 10, 'Burrata & Heirloom Tomato Bruschetta', 'Creamy Pugliese burrata over charred sourdough with macerated tomatoes, basil, and aged balsamic.',14.50,'https://images.unsplash.com/photo-1572695157366-5e585ab2b69f?auto=format&fit=crop&w=800&q=80', TRUE,  FALSE, TRUE),
(4, 11, 'Margherita Classica DOP',              'San Marzano tomatoes, fior di latte mozzarella, fresh sweet basil, and extra-virgin olive oil.', 16.50, 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=800&q=80', TRUE,  TRUE,  TRUE),
(4, 11, 'Truffle Wild Mushroom Bianca',         'Roasted cremini and maitake mushrooms, fontina, thyme, garlic cream, and white truffle oil.',  19.50, 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=800&q=80', TRUE,  FALSE, TRUE),
(4, 11, 'Diavola Honey Pepperoni Pizza',        'Crisp cup-and-char pepperoni, calabrian chili oil, smoked mozzarella, and wildflower hot honey.',19.00, 'https://images.unsplash.com/photo-1595854341625-f33ee10dbf94?auto=format&fit=crop&w=800&q=80', FALSE, FALSE, TRUE),
(4, 12, 'Hand-Cut Tagliatelle Bolognese',       'Slow-braised beef and pork ragu finished with aged Parmigiano-Reggiano and nutmeg.',             20.50, 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?auto=format&fit=crop&w=800&q=80', FALSE, FALSE, TRUE),
(4, 12, 'Cacio e Pepe Tonnarelli',              'Al dente fresh pasta emulsified with toasted black peppercorns and 24-month Pecorino Romano.',   17.50, 'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=800&q=80', TRUE,  FALSE, FALSE),

-- Verde Taqueria (5)
(5, 13, 'Charred Pineapple Guacamole & Chips',  'Hand-mashed Hass avocados folded with grilled pineapple, serrano, lime, and blue-corn totopos.', 10.50, 'https://images.unsplash.com/photo-1541696432-82c6da8ce7bf?auto=format&fit=crop&w=800&q=80', TRUE,  FALSE, TRUE),
(5, 13, 'Grilled Elote Street Corn',            'Fire-roasted sweet corn slathered in lime crema, cotija cheese, cilantro, and Tajin chili.',      8.50, 'https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?auto=format&fit=crop&w=800&q=80', TRUE,  FALSE, TRUE),
(5, 14, 'Al Pastor Trio on Blue Corn',          'Achiote-marinated pork shaved from the trompo with grilled pineapple, onion, and salsa verde.',  15.00, 'https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?auto=format&fit=crop&w=800&q=80', FALSE, TRUE,  TRUE),
(5, 14, 'Crispy Baja Avocado Tacos',            'Beer-battered avocado wedges, shaved cabbage slaw, pickled jalapeno, and chipotle crema.',       13.50, 'https://images.unsplash.com/photo-1599974579688-8dbdd335c77f?auto=format&fit=crop&w=800&q=80', TRUE,  FALSE, TRUE),
(5, 14, 'Carne Asada Charcoal Tacos',           'Citrus-marinated skirt steak grilled over mesquite with charred scallions and smoked salsa.',    16.50, 'https://images.unsplash.com/photo-1613514785940-daed07799d9b?auto=format&fit=crop&w=800&q=80', FALSE, FALSE, TRUE),
(5, 15, 'Hibiscus Ginger Agua Fresca',          'Steeped organic jamaica petals shaken with fresh ginger juice, lime, and raw agave.',             5.50, 'https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=800&q=80', TRUE,  FALSE, TRUE),

-- Levain & Crumb (6 - currently closed by owner to demo availability filter)
(6, 16, 'Cardamom & Brown Butter Morning Bun',  'Flaky naturally leavened croissant dough swirled with freshly ground cardamom and demerara.',     6.25, 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80', TRUE,  FALSE, TRUE),
(6, 16, 'Pistachio Twice-Baked Croissant',      'Crisp butter croissant filled with roasted Sicilian pistachio frangipane and orange zest.',       6.95, 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=800&q=80', TRUE,  FALSE, TRUE),
(6, 17, 'Whipped Ricotta & Heirloom Tartine',   'Country sourdough toasted golden with lemon ricotta, snap peas, mint, and flaky sea salt.',      13.50, 'https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=800&q=80', TRUE,  FALSE, TRUE),
(6, 17, 'Smoked Trout & Fennel Open Sandwich',  'Cold-smoked trout, herb creme fraiche, shaved fennel, capers, and dill on seeded rye.',         15.50, 'https://images.unsplash.com/photo-1482049016688-2d3e1b311543?auto=format&fit=crop&w=800&q=80', FALSE, FALSE, TRUE);

-- Sample historical & active orders so owner & admin dashboards display real analytics right away
INSERT INTO orders (id, order_number, customer_id, restaurant_id, status, payment_method, payment_status, subtotal, delivery_fee, tax_amount, total_amount, delivery_address, delivery_city, delivery_postal_code, delivery_phone, customer_notes, created_at, updated_at) VALUES
(1, 'CRV-261225-ALPHA', 8, 1, 'DELIVERED',        'SIMULATED_ONLINE', 'PAID',    41.50, 2.99, 2.08, 46.57, '412 South Congress Ave, Apt 4B', 'Austin', '78704', '+1 512 555 0190', 'Leave with concierge desk', DATE_SUB(NOW(6), INTERVAL 4 DAY), DATE_SUB(NOW(6), INTERVAL 4 DAY)),
(2, 'CRV-261226-BRAVO', 9, 4, 'DELIVERED',        'CASH_ON_DELIVERY', 'PAID',    36.00, 2.99, 1.80, 40.79, '1520 Barton Springs Rd',         'Austin', '78704', '+1 512 555 0194', NULL,                        DATE_SUB(NOW(6), INTERVAL 3 DAY), DATE_SUB(NOW(6), INTERVAL 3 DAY)),
(3, 'CRV-261227-CHARL', 8, 2, 'DELIVERED',        'SIMULATED_ONLINE', 'PAID',    38.50, 3.49, 1.93, 43.92, '412 South Congress Ave, Apt 4B', 'Austin', '78704', '+1 512 555 0190', 'Mild spice if possible',    DATE_SUB(NOW(6), INTERVAL 2 DAY), DATE_SUB(NOW(6), INTERVAL 2 DAY)),
(4, 'CRV-261228-DELTA', 9, 3, 'OUT_FOR_DELIVERY', 'SIMULATED_ONLINE', 'PAID',    39.50, 2.49, 1.98, 43.97, '1520 Barton Springs Rd',         'Austin', '78704', '+1 512 555 0194', 'Extra napkins please',      DATE_SUB(NOW(6), INTERVAL 1 DAY), NOW(6)),
(5, 'CRV-261229-ECHOS', 8, 1, 'PREPARING',        'CASH_ON_DELIVERY', 'PENDING', 30.00, 2.99, 1.50, 34.49, '412 South Congress Ave, Apt 4B', 'Austin', '78704', '+1 512 555 0190', NULL,                        DATE_SUB(NOW(6), INTERVAL 30 MINUTE), NOW(6)),
(6, 'CRV-261229-FOXT1', 9, 4, 'PLACED',           'SIMULATED_ONLINE', 'PAID',    33.00, 2.99, 1.65, 37.64, '1520 Barton Springs Rd',         'Austin', '78704', '+1 512 555 0194', 'Call on arrival',           DATE_SUB(NOW(6), INTERVAL 10 MINUTE), NOW(6));

INSERT INTO order_items (order_id, menu_item_id, item_name, unit_price, quantity, line_total) VALUES
(1, 1,  'Whipped Labneh & Warm Za''atar Pita',   11.50, 2, 23.00),
(1, 3,  'Herb-Grilled Chicken Mezze Bowl',       18.50, 1, 18.50),
(2, 20, 'Margherita Classica DOP',               16.50, 1, 16.50),
(2, 21, 'Truffle Wild Mushroom Bianca',          19.50, 1, 19.50),
(3, 7,  'Smoked Paneer Tikka',                   14.00, 1, 14.00),
(3, 9,  'Old Delhi Butter Chicken',              19.50, 1, 19.50),
(3, 12, 'Garlic & Coriander Butter Naan',         5.00, 1,  5.00),
(4, 15, 'Black Garlic Tonkotsu Ramen',           18.00, 1, 18.00),
(4, 17, 'Seared Salmon Chirashi Bowl',           21.50, 1, 21.50),
(5, 1,  'Whipped Labneh & Warm Za''atar Pita',   11.50, 1, 11.50),
(5, 3,  'Herb-Grilled Chicken Mezze Bowl',       18.50, 1, 18.50),
(6, 20, 'Margherita Classica DOP',               16.50, 2, 33.00);


-- ============================================================================
-- OPTIONAL: Role Promotion Queries (for newly registered users)
-- After registering a user through /register, uncomment and run the query
-- below to promote them to ADMIN or RESTAURANT_OWNER.
-- ============================================================================

-- Promote a registered user to ADMIN:
-- UPDATE users SET role = 'ADMIN' WHERE email = 'your-email@example.com';

-- Promote a registered user to RESTAURANT_OWNER:
-- UPDATE users SET role = 'RESTAURANT_OWNER' WHERE email = 'owner-email@example.com';

-- Reassign an existing restaurant to a newly promoted owner:
-- UPDATE restaurants
-- SET owner_id = (SELECT id FROM users WHERE email = 'owner-email@example.com')
-- WHERE id = 1;

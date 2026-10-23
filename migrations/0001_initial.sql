CREATE TABLE IF NOT EXISTS categories (
    id TEXT PRIMARY KEY NOT NULL,
    name TEXT NOT NULL UNIQUE
        CHECK (length(trim(name)) > 0),
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY NOT NULL,

    name TEXT NOT NULL
        CHECK (length(trim(name)) > 0),

    description TEXT NOT NULL DEFAULT '',

    price_grosz INTEGER NOT NULL
        CHECK (
            typeof(price_grosz) = 'integer'
            AND price_grosz >= 0
        ),

    unit TEXT NOT NULL DEFAULT 'szt.'
        CHECK (
            unit IN ('szt.', 'porcja', 'kg', 'l', 'zestaw')
        ),

    min_quantity REAL NOT NULL DEFAULT 10
        CHECK (min_quantity > 0),

    available INTEGER NOT NULL DEFAULT 1
        CHECK (available IN (0, 1)),

    archived INTEGER NOT NULL DEFAULT 0
        CHECK (archived IN (0, 1)),

    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS product_categories (
    product_id TEXT NOT NULL,
    category_id TEXT NOT NULL,

    PRIMARY KEY (product_id, category_id),

    FOREIGN KEY (product_id)
        REFERENCES products(id)
        ON DELETE CASCADE,

    FOREIGN KEY (category_id)
        REFERENCES categories(id)
        ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS
    product_categories_category_id_idx
ON product_categories(category_id);

INSERT INTO categories (id, name, sort_order)
VALUES
    ('cat-grill', 'Menu grillowe', 10),
    ('cat-lunch', 'Dania obiadowe', 20),
    ('cat-sides', 'Dodatki', 30),
    ('cat-vegetarian', 'Dania wegetariańskie', 40)
ON CONFLICT DO NOTHING;

INSERT INTO products (
    id,
    name,
    description,
    price_grosz,
    unit,
    min_quantity,
    available,
    archived
)
VALUES (
    'product-test-szaszlyk',
    'Szaszłyk drobiowy',
    'Przykładowa pozycja do testowania panelu',
    1800,
    'szt.',
    10,
    1,
    0
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO product_categories (
    product_id,
    category_id
)
VALUES (
    'product-test-szaszlyk',
    'cat-grill'
)
ON CONFLICT DO NOTHING;
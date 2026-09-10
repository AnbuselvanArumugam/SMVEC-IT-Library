-- ====================================================================
-- SMVEC Department of Information Technology - Digital Library
-- Complete Supabase PostgreSQL Schema & Seed Migration Script
-- ====================================================================

-- 1. ENABLE EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. USERS TABLE
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('admin', 'librarian', 'user')),
    stream TEXT DEFAULT 'Information Technology',
    year INT DEFAULT 1,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. BOOKS TABLE
CREATE TABLE IF NOT EXISTS books (
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    title TEXT NOT NULL,
    author TEXT NOT NULL,
    category TEXT NOT NULL,
    isbn TEXT UNIQUE NOT NULL,
    book_id TEXT,
    publications TEXT,
    local_or_foreign TEXT,
    rack_no TEXT,
    description TEXT,
    available_copies INT DEFAULT 5,
    total_copies INT DEFAULT 5,
    added_by UUID REFERENCES users(id) ON DELETE SET NULL,
    cover_image TEXT,
    cloudinary_id TEXT DEFAULT 'sample_cover',
    price NUMERIC DEFAULT 450,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. BORROW REQUESTS TABLE
CREATE TABLE IF NOT EXISTS borrow_requests (
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    book_id TEXT NOT NULL REFERENCES books(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    issue_date TIMESTAMPTZ DEFAULT NOW(),
    due_date TIMESTAMPTZ NOT NULL,
    return_date TIMESTAMPTZ DEFAULT NULL,
    fine_amount NUMERIC DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'Requested' CHECK (status IN ('Requested', 'Issued', 'Requested Return', 'Returned')),
    approved_by UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. CONTACT MESSAGES TABLE
CREATE TABLE IF NOT EXISTS contact_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    subject TEXT,
    message TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. OTPS TABLE (FOR PASSWORD RESET)
CREATE TABLE IF NOT EXISTS otps (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT NOT NULL,
    otp TEXT NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. INDEXES FOR HIGH-PERFORMANCE SEARCH & FILTERING
CREATE INDEX IF NOT EXISTS idx_books_title ON books (title);
CREATE INDEX IF NOT EXISTS idx_books_author ON books (author);
CREATE INDEX IF NOT EXISTS idx_books_category ON books (category);
CREATE INDEX IF NOT EXISTS idx_books_isbn ON books (isbn);
CREATE INDEX IF NOT EXISTS idx_borrow_user_id ON borrow_requests (user_id);
CREATE INDEX IF NOT EXISTS idx_borrow_book_id ON borrow_requests (book_id);
CREATE INDEX IF NOT EXISTS idx_borrow_status ON borrow_requests (status);
CREATE INDEX IF NOT EXISTS idx_users_email ON users (email);

-- 8. ROW LEVEL SECURITY (RLS) POLICIES
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE books ENABLE ROW LEVEL SECURITY;
ALTER TABLE borrow_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE otps ENABLE ROW LEVEL SECURITY;

-- Allow public read/write via Service Role & Anon Key for application access
CREATE POLICY "Allow public read books" ON books FOR SELECT USING (true);
CREATE POLICY "Allow authenticated manage books" ON books FOR ALL USING (true);
CREATE POLICY "Allow all users access" ON users FOR ALL USING (true);
CREATE POLICY "Allow all borrow access" ON borrow_requests FOR ALL USING (true);
CREATE POLICY "Allow all contact messages" ON contact_messages FOR ALL USING (true);
CREATE POLICY "Allow all otps" ON otps FOR ALL USING (true);

-- 9. DEFAULT SEED ACCOUNTS (Bcrypt Hashed)
-- Password for admin: admin123
-- Password for librarian: librarian123
-- Password for student: student123
INSERT INTO users (name, email, password, role, stream, year)
VALUES 
    ('SMVEC Administrator', 'admin@smvec.ac.in', '$2a$10$w3U/d95c5Z6sF2xW5Zg/IuM85Ff771m3LygM7gY4Jv1ZqP.L6yPje', 'admin', 'Department of Information Technology', 4),
    ('SMVEC IT Department Librarian', 'librarian@smvec.ac.in', '$2a$10$42z1qKzQ5HjY8U7f9X/l0eB7pX9nZ8wR6uT4vM2kY0pW9oI8uT7ya', 'librarian', 'Department of Information Technology', 4),
    ('Anbuselvan R', 'student@smvec.ac.in', '$2a$10$85w2vKzR6IkZ9V8g0Y/m1fC8qY0oA9xS7vU5wN3lZ1qX0pJ9vU8zb', 'user', 'Information Technology', 3)
ON CONFLICT (email) DO UPDATE SET 
    name = EXCLUDED.name,
    role = EXCLUDED.role;

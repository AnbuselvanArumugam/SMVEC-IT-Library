-- ====================================================================
-- SMVEC Department of Information Technology - Digital Library
-- Complete Supabase PostgreSQL Schema (Idempotent Migration)
-- ====================================================================

-- 1. Enable Required Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. Profiles Table (Linked to Supabase auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('admin', 'librarian', 'user')),
    stream TEXT DEFAULT 'Information Technology',
    year INT DEFAULT 1,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Auto-sync Trigger on auth.users creation
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, name, email, role, stream, year)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'role', 'user'),
    COALESCE(NEW.raw_user_meta_data->>'stream', 'Information Technology'),
    COALESCE((NEW.raw_user_meta_data->>'year')::INT, 1)
  )
  ON CONFLICT (id) DO UPDATE SET
    name = COALESCE(EXCLUDED.name, profiles.name),
    email = COALESCE(EXCLUDED.email, profiles.email),
    role = COALESCE(EXCLUDED.role, profiles.role),
    stream = COALESCE(EXCLUDED.stream, profiles.stream),
    year = COALESCE(EXCLUDED.year, profiles.year),
    updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- 3. Books Table
CREATE TABLE IF NOT EXISTS public.books (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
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
    added_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    cover_image TEXT,
    storage_path TEXT,
    price NUMERIC DEFAULT 450,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Borrowed Books Table
CREATE TABLE IF NOT EXISTS public.borrowed_books (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    book_id UUID NOT NULL REFERENCES public.books(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    issue_date TIMESTAMPTZ DEFAULT NOW(),
    due_date TIMESTAMPTZ NOT NULL,
    return_date TIMESTAMPTZ DEFAULT NULL,
    fine_amount NUMERIC DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'Requested' CHECK (status IN ('Requested', 'Issued', 'Requested Return', 'Returned')),
    approved_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Contacts Table
CREATE TABLE IF NOT EXISTS public.contacts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    subject TEXT,
    message TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Performance Indexes
CREATE INDEX IF NOT EXISTS idx_books_title ON public.books USING gin (to_tsvector('english', title));
CREATE INDEX IF NOT EXISTS idx_books_author ON public.books (author);
CREATE INDEX IF NOT EXISTS idx_books_category ON public.books (category);
CREATE INDEX IF NOT EXISTS idx_books_isbn ON public.books (isbn);
CREATE INDEX IF NOT EXISTS idx_books_book_id ON public.books (book_id);
CREATE INDEX IF NOT EXISTS idx_borrowed_user ON public.borrowed_books (user_id);
CREATE INDEX IF NOT EXISTS idx_borrowed_book ON public.borrowed_books (book_id);
CREATE INDEX IF NOT EXISTS idx_borrowed_status ON public.borrowed_books (status);
CREATE INDEX IF NOT EXISTS idx_profiles_email ON public.profiles (email);

-- 7. Row Level Security (RLS) Configuration
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.books ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.borrowed_books ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contacts ENABLE ROW LEVEL SECURITY;

-- Profiles Policies
DROP POLICY IF EXISTS "Public profiles are viewable by everyone" ON public.profiles;
CREATE POLICY "Public profiles are viewable by everyone" ON public.profiles FOR SELECT USING (true);

DROP POLICY IF EXISTS "Users can insert their own profile" ON public.profiles;
CREATE POLICY "Users can insert their own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- Books Policies
DROP POLICY IF EXISTS "Books are viewable by everyone" ON public.books;
CREATE POLICY "Books are viewable by everyone" ON public.books FOR SELECT USING (true);

DROP POLICY IF EXISTS "Authenticated users can insert books" ON public.books;
CREATE POLICY "Authenticated users can insert books" ON public.books FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated users can update books" ON public.books;
CREATE POLICY "Authenticated users can update books" ON public.books FOR UPDATE TO authenticated USING (true);

-- Borrowed Books Policies
DROP POLICY IF EXISTS "Users can view own borrowed records" ON public.borrowed_books;
CREATE POLICY "Users can view own borrowed records" ON public.borrowed_books FOR SELECT USING (auth.uid() = user_id OR auth.jwt()->>'role' IN ('admin', 'librarian'));

DROP POLICY IF EXISTS "Users can insert borrow requests" ON public.borrowed_books;
CREATE POLICY "Users can insert borrow requests" ON public.borrowed_books FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users and staff can update borrow status" ON public.borrowed_books;
CREATE POLICY "Users and staff can update borrow status" ON public.borrowed_books FOR UPDATE TO authenticated USING (auth.uid() = user_id OR auth.jwt()->>'role' IN ('admin', 'librarian'));

-- Contacts Policies
DROP POLICY IF EXISTS "Anyone can submit contact message" ON public.contacts;
CREATE POLICY "Anyone can submit contact message" ON public.contacts FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Staff can view contact messages" ON public.contacts;
CREATE POLICY "Staff can view contact messages" ON public.contacts FOR SELECT TO authenticated USING (true);

-- 8. Storage Bucket for Book Covers
INSERT INTO storage.buckets (id, name, public)
VALUES ('book-covers', 'book-covers', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- Storage Policies for book-covers
DROP POLICY IF EXISTS "Public Access to Book Covers" ON storage.objects;
CREATE POLICY "Public Access to Book Covers" ON storage.objects FOR SELECT USING (bucket_id = 'book-covers');

DROP POLICY IF EXISTS "Authenticated Uploads to Book Covers" ON storage.objects;
CREATE POLICY "Authenticated Uploads to Book Covers" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'book-covers');

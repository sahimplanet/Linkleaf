# Linkleaf

A modern, customizable Linktree-style link-in-bio web app built with **Next.js (App Router)**, **Supabase** (Auth, Postgres with RLS, Storage), and **Vercel**.

## Features

- **Public profile pages (`/[username]`)** with dynamic OpenGraph metadata and clean 404 pages for unclaimed handles
- **Live studio editor (`/dashboard`)** with a sticky real-time mobile phone preview
- **Profile customization**: avatar upload to Supabase Storage (`avatars` bucket), display name, handle availability check, bio, location, and 10 social icon links
- **Link management**: add, inline-edit, reorder, toggle visibility, and delete links
- **6 curated themes & 4 button shapes** with instant persistence
- **Privacy-friendly click analytics**: atomic click counting via Postgres RPC (`increment_link_click`), 7-day trend chart, and per-link breakdown
- **QR code sharing**: copyable profile link and downloadable PNG QR code

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Configure environment variables by copying `.env.example` to `.env.local`:
   ```bash
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_your-key-here
   NEXT_PUBLIC_SITE_URL=http://localhost:3000
   ```

3. Apply the database schema migration in `supabase/migrations/0001_initial_schema.sql` to your Supabase project.

4. Start the development server:
   ```bash
   npm run dev
   ```

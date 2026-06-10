# Event Registration Manager

A Tailwind-based web UI for the Customer Events Reservations database design, with Next.js and Supabase integration.

## Quick Start

```bash
git clone <repo-url>
cd COMP4522
npm install
cp .env.example .env.local
# Add your Supabase URL and publishable key to .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) for the Event Registration Manager UI.

## Included Screens

- **Events** — add, edit, and delete event records
- **Customers** — add, edit, and delete customer records
- **Bookings** — add, edit, and delete customer booking records

Delete actions show a confirmation dialog before removing a record.

## Seat Booking Rule

Each venue has a fixed seat capacity. Bookings are displayed in the order they were created, and a booking cannot reserve more seats than remain available for the selected event.

## Project Structure

- `public/index.html` — main UI served at `/`
- `public/assets/js/` — client-side app logic (state, API layer, forms, tables)
- `app/todos/` — Supabase-connected todos demo page at `/todos`
- `utils/supabase/` — Supabase client helpers for browser, server, and middleware

## Supabase Setup

1. Create a Supabase project at [supabase.com](https://supabase.com)
2. Copy `.env.example` to `.env.local` and fill in your project URL and publishable key
3. Share `.env.local` values with teammates (publishable key only — never share the service role key)

## Backend Connection

The main UI loads and saves data through Next.js API routes backed by Supabase. Configure `.env.local` with your Supabase project URL and publishable key, then run `npm run dev`.

Database tables used:

- `events`, `venues`, `ref_event_types`
- `customers`, `ref_payment_methods`
- `customer_bookings`, `booking_payments`

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Production build |
| `npm run start` | Run production server |

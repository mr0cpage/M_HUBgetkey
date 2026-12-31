# M HUB GETKEY

Vercel-ready Next.js site that randomly returns either a Link4M URL or an active free license key from the existing MR0C SV Key Manager Supabase database. Owner can switch the output mode and pause GET KEY from the private dashboard.

## 1. Connect the existing SV Key Manager database

In Vercel project Environment Variables, set:

- `NEXT_PUBLIC_SUPABASE_URL`: the same Supabase project URL used by svmanager.indevs.in.
- `SUPABASE_SERVICE_ROLE_KEY`: that same project's service-role key. Server-side only; never use a `NEXT_PUBLIC_` prefix.
- `MR0C_GETKEY_ADMIN_SECRET`: a long random secret used to access `/admin`.

Do not commit real credentials to GitHub or share the service-role key in chat.

## 2. Database setup

Run `supabase/getkey_settings.sql` once in the SQL Editor of the same Supabase project. The app reads the existing `license_shortlinks` and `license_keys` tables created by MR0C SV Key Manager; it does not create or duplicate license records.

## 3. Deploy

Import this repository into Vercel. Framework: Next.js; root directory: repository root. Add the environment variables and deploy. Every push to `main` will trigger a deployment after Git integration is enabled.

## 4. Use

- Public page: `/` — click GET KEY.
- Owner page: `/admin` — enter `MR0C_GETKEY_ADMIN_SECRET`, choose Link4M or Key Free, and enable/disable public requests.

Link4M mode selects a random row from `license_shortlinks` where `source = 'link4m'`. Key Free mode first reads the explicit `getkey_free_pool` allowlist, then returns a random active, non-expired matching row from `license_keys`. Only keys deliberately added to this pool can be exposed. Both are read server-side. The browser never receives database credentials.

## Add keys to the public free pool

After running the SQL migration, add only keys explicitly reserved for public/free distribution to `getkey_free_pool`:

```sql
insert into public.getkey_free_pool (license_key, enabled)
values ('PASTE-A-PUBLIC-FREE-KEY-HERE', true);
```

To pause one key, set `enabled = false`. Do not add paid/customer keys. The current implementation selects randomly from up to 500 enabled pool entries and does not enforce one-time redemption.

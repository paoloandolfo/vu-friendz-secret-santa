# 🎅 Secret Santa 2026 · Amsterdam VU Friendz

A Secret Santa app for Paolo, Frenkie, Philip, Kat, Lasse, Gabi, Gui, Nikki, Sander, Sophie, Ivana & Max.
Everyone picks their own bauble, sets a 4-digit PIN, writes a wishlist and, after the draw, unwraps who
they're buying for. Paolo is the head elf and runs everything from the **Elf HQ** tab.

- **Budget:** €30 · **Gift swap:** Saturday 12 December, 19:00 at BoLo
- **Kept apart:** Paolo & Frenkie, Sander & Ivana, Sophie & Gui, Philip & Nikki, Lasse & Gabi, Max & Kat

Based on [Jelmer's Secret Santa 2026](https://github.com/jelmer408/secret-santa-2026).

## Setup
This group shares a Supabase project with another group. Each group is its own *event* (`vu-friendz-2026` here),
so names, PINs, wishlists and draws never mix.

1. **Database:** the schema already exists in the project. Run only `supabase/02_seed.sql` in the SQL Editor.
   (On a brand-new Supabase project, run `supabase/01_schema.sql` first.)
2. **Website:** repo **Settings → Pages → Source: GitHub Actions**, then **Actions → Deploy to GitHub Pages →
   Run workflow**. The site appears at `https://paoloandolfo.github.io/vu-friendz-secret-santa/`.
3. Open the site, tap **Paolo**, pick your PIN, check Elf HQ, then share the link.

The Supabase URL and publishable key are in `src/lib/supabase.js` (both are public by design).

## Head elf tips
- People without a PIN are left out of the draw automatically. To tidy them away: Elf HQ → *remove* (before the draw).
- Forgot a PIN? Elf HQ → *reset PIN*. Need to redo the draw? *Undo draw*, then draw again.
- To swap a portrait, replace `public/avatars/<name>.jpg` with a new square image and push.

## Running locally
```bash
npm install
npm run dev                  # http://localhost:2026
```

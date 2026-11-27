# 🎅 Secret Santa 2026 · Amsterdam VU Friendz

A Secret Santa app for Paolo, Frenkie, Philip, Kat, Lasse, Gabi, Gui, Nikki, Sander, Sophie, Ivana & Max.
This year it's a **gift swap**: everyone brings one wrapped gift (around €30) to one big pile. On game night
people take turns in a random order to unwrap a new gift or steal one that's already open. A gift can be
stolen 2 times, then it's locked. If your gift is stolen, you go straight away: open a new one or steal a
different one. Whatever you hold when the last gift is open is yours.

Before the night, the app has a shared **idea board**: add ideas, heart them, and claim one with
"I'll buy this". Claimed ideas disappear from the board for everyone else, so nobody knows what's in the pile.
Everyone ticks "my gift is wrapped". Paolo is the head elf and runs everything from **Elf HQ**.

- **Budget:** €30 · **Gift swap:** Saturday 12 December, 19:00 at BoLo

Based on [Jelmer's Secret Santa 2026](https://github.com/jelmer408/secret-santa-2026).

## Setup
This group shares a Supabase project with another group. Each group is its own *event* (`vu-friendz-2026` here),
so names, PINs, wishlists and draws never mix.

1. **Database:** in the SQL Editor run `supabase/02_seed.sql` (the group), `supabase/03_gift_swap.sql`
   (the idea board) and `supabase/04_game_night.sql` (the game). On a brand-new Supabase project, run
   `supabase/01_schema.sql` first.
2. **Website:** repo **Settings → Pages → Source: GitHub Actions**, then **Actions → Deploy to GitHub Pages →
   Run workflow**. The site appears at `https://paoloandolfo.github.io/vu-friendz-secret-santa/`.
3. Open the site, tap **Paolo**, pick your PIN, check Elf HQ, then share the link.

The Supabase URL and publishable key are in `src/lib/supabase.js` (both are public by design).

## Game night
Open the **Game** tab. The head elf ticks who's at the table and presses **Shuffle the turn order**. Then for
each turn: **Unwrap a gift** (type what's inside) or **Steal a gift** (tap it). The app enforces the rules
(nothing to steal on the first turn, max 2 steals per gift, no stealing back the gift just taken from you),
passes the turn to whoever was robbed, and pops a big "Unwrapped!" / "Stolen!" moment on every phone.
Mistake? **Undo last move**. At the end everyone sees the final haul and a few awards.

## Head elf tips
- Forgot a PIN? Elf HQ → *reset PIN*. Someone dropping out? Elf HQ → *remove* (their picked idea goes back on the board).
- The head elf can remove any idea from the board, for example a duplicate.
- To swap a portrait, replace `public/avatars/<name>.jpg` with a new square image and push.

## Running locally
```bash
npm install
npm run dev                  # http://localhost:2026
```

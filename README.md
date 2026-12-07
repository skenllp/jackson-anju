# Jackson & Anju — Wedding Invitation

Static site (plain HTML/CSS/JS, no build step, no dependencies). Deploys as-is on Vercel or any static host.

## Before you publish

1. **Opening video.** The real video is installed; to change it, replace `assets/opening.mp4` and
   `assets/opening-poster.jpg` (the video's first frame). 9:16, e.g. 1080x1920, H.264, no audio needed.
   - The names "Jackson & Anju" are an HTML overlay. They fade in during the **last 1.4 s** of whatever video is used,
     then the final frame is held **2 s** before the hero (`OPENING` at the top of `script.js`).
   - Move the names up/down with `--names-y` in the `#open` rule in `index.html` (fraction of the video height;
     `.30` = 30 % down). Aim for the empty area just below the golden cross.
2. **Set the live address** in the `<head>` of `index.html`: the `og:image` / `twitter:image` URLs currently use
   `https://jackson-anju.vercel.app/` as a placeholder — change to the real URL, and add `canonical` and `og:url`.

## Where things are

| What | Where |
|---|---|
| Dates, countdown, map links | `CONFIG` at the top of `script.js` |
| Opening timing | `OPENING` at the top of `script.js` |
| Colours | `:root` tokens in `index.html` (ivory `#FFF8EB`, champagne gold `#C5A46D`, antique gold `#98733F`, beige `#EDE1CE`, olive `#626B48`, dark brown `#49392D`) |
| Fonts (self-hosted) | `assets/fonts/` — Great Vibes (names), Playfair Display, Cormorant Garamond, Jost |
| Gallery photos | `assets/gallery/jackson-anju-0N.jpg` (+ `-800.jpg` mobile versions) |
| Footer photo | `assets/couple-footer-bg.jpg` |
| Share preview | `assets/og-image.jpg` (1200x630) |
| Favicon | `assets/favicon-32.png`, `favicon-192.png`, `apple-touch-icon.png` |
| Music | `assets/song.mp3` (starts when the guest taps Open Invitation) |
| Hero background | `assets/hero.mp4` + `assets/hero-poster.jpg` |

Section IDs: `#open`, `#hero`, `#couple`, `#scripture`, `#savedate`, `#venues`, `#moments`, `#countdown`, `#thankyou`.

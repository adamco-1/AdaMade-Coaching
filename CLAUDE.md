# AdaMade Coaching

The website is one file: `index.html`. Its fonts are in `fonts/`. The scroll film at the top is in `film/`. GitHub Pages publishes it from `main`.

## Publish rule

Adam gives standing permission to update the live site. When a change that Adam asked for is finished and tested:

1. Commit it and push it to the working branch.
2. Push it to `main` without asking first. Do not force-push. If `main` has newer commits, merge them first and test again.
3. Make sure that the "pages build and deployment" run succeeds, then tell Adam that the change is live.

## Words

Adam chose these words for all text on the site: "program" (not "programme"), "48 HRS" (not "48 hours") and "Try the app". Use British spelling for all other words.

## Corners

Adam wants the Apple corner on every box: 60 per cent smoothing, and a radius of 24 per cent of the width for a square tile. Cards, rows and sheets have their own radius (`--sqr`), always with the full 60 per cent. The hero tiles are as round as the boxes in the plans section, about 13 per cent of the width: Adam found 22 per cent too round. Pills and circles stay as they are. The menu box is an exception that Adam asked for: it has plain round corners, the same as the ends of the header bar with the logo.

A corner belongs to the box round it (Apple calls this concentric). The numbers are in the CSS block "One system for corners and space, after Apple":
- A card with a button in its corner: corner = space inside + 24, because 24 is the round end of a button. Card A (`--rA`, `--pA`) is for the website, card B (`--rB`, `--pB`) for the boxes of the app, card C (`--rC`, `--pC`) for the workout and the sheets.
- A box in a box: corner = corner outside, less the space between them.
- What you touch is a capsule or a circle, and never less than 44 px (the seven days of the week are narrower on a 320 px phone).

Three tools draw the same curve. Put each new box in one of them:
- The squircle script in `index.html`: boxes that stand still.
- The CSS block "One corner for the whole site": boxes that move, in Safari 27.3 and later and in Chrome.
- The CSS block "Older iPhones" (`html.sqf`): the same moving boxes before Safari 27.3, with CSS `shape()`. **Adam's iPhone uses this one**, so test it first. A cut removes shadows and tails outside the box, so those boxes cut only their background.

Chromium does not show what his iPhone shows. For a test in the engine of Safari, install `webkit2gtk-driver` with apt and drive `/usr/lib/x86_64-linux-gnu/webkitgtk-6.0/MiniBrowser` with `WebKitWebDriver` (in Xvfb, `GDK_SCALE=2`, 393x852).

## Space

Adam wants the space of Apple: 4, 8, 12, 16, 20, 24, 32, 40, 48, then the space between sections. What belongs together is near, and what is a new thought is far. A title is nearer to its text (16) than to what comes before it (32 or more). The side of the page is `--pm`. Rows that scroll sideways go to the edge of the screen.

## Inspiration websites

Adam sent these links and wants them studied deeply before new design work. Before a new design, open the ones that fit the task. Take the best ideas and make them fit the calm style of this site. Do not copy a design, a logo or code from them.

**Website effects and motion**
- https://transitions.dev/ (transitions for web apps)
- https://bencho.dev/ (small interactions)
- https://www.originkit.dev/ (animated website parts)
- https://www.affectui.com/ and https://github.com/flohoeller/affectui (screens and interface parts)
- https://jitter.video/ (motion design)
- https://60fps.design/ (motion in the best iPhone apps, good for the client app)
- https://www.inspora.design/ (websites, logos and app icons)
- https://github.com/pbakaus/impeccable (design rules for AI tools)

**Scroll scenes and 3D websites**
- https://motionsites.ai/
- https://www.scrolltide.co/

**Logos and brand**
- https://logotouse.com/
- https://www.logo-archive.org/
- https://logosystem.co/
- https://www.logggos.club/
- https://logo.style/
- https://www.inspora.design/?category=Branding

**Fitness app layouts (Behance)**
- https://www.behance.net/gallery/259447011/PULSE-Health-Fitness-Tracking-App-UI-Design
- https://www.behance.net/gallery/258686567/NOURIQ-AI-Nutrition-Calorie-Tracker-App-UI-Design
- https://www.behance.net/gallery/221163687/Kenko-Personal-Trainer-mobile-App-Web
- https://www.behance.net/gallery/256979447/Wellness-Tracker-App
- https://www.behance.net/gallery/259460717/Health-Fitness-Tracking-App-UI-UX-Design

**Animation libraries (to learn technique)**
- https://github.com/juliangarnier/anime
- https://github.com/motiondivision/motion
- https://github.com/airbnb/lottie-web
- https://github.com/CreateJS/TweenJS
- https://github.com/jeremyckahn/shifty
- https://github.com/franciscop/ola
- https://github.com/jonobr1/two.js
- https://github.com/konvajs/konva
- https://github.com/lume/lume
- https://github.com/motion-canvas/motion-canvas
- https://github.com/ManimCommunity/manim
- https://github.com/remotion-dev/skills
- https://github.com/mattdesl/gifenc
- https://github.com/blender/blender

Behance blocks automated visits: ask Adam for screenshots and do not try to get past the block. originkit.dev and inspora.design load most of their content with scripts, so open them in a real browser (Playwright). The network settings of the cloud sessions block a part of inspora.design, so it can look half empty. If a site does not open, tell Adam which one.

## iPhone Home Screen app

`index.html?app=1` is the app. It opens on the client area with sample data and hides the website parts (`html.app`). `app.webmanifest` holds the app name and icon. `sw.js` saves the app for use without a connection. Test the website and the app after each change.

## Scroll film

At the top of the page, Adam turns and flexes while the page scrolls, and the landing page copy moves round his body. `html.film` is on when the browser has WebGL 2 and motion is allowed. It is off in the app (`?app=1`), with reduced motion, with data saver and when the files do not load (`filmOff()`). Then the plain hero below shows, so keep that hero correct too.

- `film/film.js`: the engine. The numbers of the frames are in it. When you change it, increase `?v=` at its `<script>` in `index.html`.
- `film/d/` (desktop) and `film/m/` (phone): the pictures of him, as animated WebP files. File 0 holds every eighth frame, so it loads first. Until the visitor scrolls, only files 0 to 3 load (`go` in `film.js`), to save mobile data. When you change the pictures, increase `?v=` in `load()` too.
- Two workers decode the pictures (`TOOL`, `hire()`), so the scroll does not wait for them. Without workers the page does it. When pictures are late, the film waits and never steps back (`pick()`).
- `index.html`: the CSS block "The scroll film", the section `#film`, and the small script after `#hero` that moves the hero copy.
- The scroll is `u`, from 0 to `LEN` (6.71 screens). The height of `.sfilm` must agree with `LEN`. The time of the scenes is `s`, from 0 to `END` (6.1). The tables in `MAN.t` change `u` to `s` (`w`: more scroll where he moves fast), change `s` to a frame (`k`: even movement) and move each frame a little (`x`, `y`), which removes the shake of the camera. `DESK` and `PORT` hold the zoom and place at each `s`.
- Adam wants all movement to be smooth and calm. At rest, one sharp frame stands still and only his breath moves (`air` in the shader): do not play frames to and fro. Do not make the scroll spring harder. Do not use `backdrop-filter` or `filter` in the film.
- The opening has its own clock (`ic`): "Stop Starting Over." drops round him, then "Start Making Progress" comes, then the line of light runs under it. Only the first line shows at the first paint.
- The words on the rings are strips in `copy()`. The words in HTML have `data-s` (start and end times). Use only the copy of the landing page: Adam asked for this. The first message ends with "- me", also from Adam.
- The rings in front of him must stop above the buttons (`low()`), and the light of the ball must not make white marks on his eyes.
- Test it at 320, 390, 768, 844x390, 1440 and 1920 wide. `window.__film` shows the state (`toU(s)` gives the scroll for a scene time). On a phone, compare `innerWidth` with the real screen width: a wide part makes the page wider and moves the bottom bar.
- The ball goes slowly round him to the day (`orbit()`, `kq`). It must not drop.
- Change the size of a canvas only just before you draw it: a new size empties it.
- Do not change the shape of his body or face. The original video must not go into this public repository.
- The website before the film is saved in a separate private backup repository.

## Calm page

The website (not the app) uses soft curves for `--spring` and `--boing`. The questions open with transforms only, and `window.quiet` holds back all measuring until the movement ends (`calmed()`).

## Hero

This is the plain hero (without the film). One thread of light tells the headline: it runs in circles round "Starting Over", breaks out, runs under "Progress" and lands as its full stop. When the page scrolls, the full stop falls and hits the sound wave just before the cards jump (`fanX.at`). With the film, the ball after "by Friday" does this (`fall()` in `film/film.js`). The path is measured from the real words, so new headline words need new letter widths (`CW` in the small script after `#heroH`). Do not hide text at the first paint: the light only changes how strong it is.

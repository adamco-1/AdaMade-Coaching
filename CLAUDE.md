# AdaMade Coaching

The website is one file: `index.html`. Its fonts are in `fonts/`. The scroll film at the top is in `film/`. The picture of the footer is in `footer/`. GitHub Pages publishes it from `main`.

## Publish rule

1. Start from the newest `main`. If the working branch is older, merge `main` into it before you look at the site or change it.
2. Change only what Adam asked for. If something else must go, move or come back, tell him first.
3. Test, then show Adam before and after pictures at iPhone size (390 px) of each screen that changed.
4. Push to `main` only after he says yes. If he says "publish it" in his request, that is his yes. Do not force-push. If `main` has newer commits, merge them first and test again.
5. Make sure that the "pages build and deployment" run succeeds, then tell Adam that the change is live.

## Words

Adam chose these words for all text on the site: "program" (not "programme"), "48 hrs" (not "48 hours") and "Try the app". Use British spelling for all other words.

## UI rules

These rules are for every new or changed screen. If a rule conflicts with another part of this file, the other part wins.

1. No coloured left borders. If a colour has a meaning, say it in text.
2. No helper text that repeats a label or a button, unless people get it wrong without it.
3. No sheet or dialog on top of a sheet. Do the small task inside the row. A confirmation before something is deleted or cancelled is an exception. Adam also kept one that exists: the exercise information opens on top of the exercise library.
4. Headings name the thing ("Payments"). Buttons name the action ("Start workout"). One action has one name on all screens. Every action that deletes or cancels has a confirmation or an Undo.
5. Before you finish, look at the screen and delete more: welcome lines, spare filters, stat tiles, a number that shows twice. Keep a number if it is the point of the page. The headlines and the film of the home page stay.
6. A badge is for an exception only ("Payment failed", not "Paid"). Never show a count that has nothing behind it.
7. Nothing moves when content loads or changes. Keep room for the longest text.
8. The full row reacts to a tap. A row that goes to a page is a real link. A row that opens a sheet is a button. Both work with a keyboard. Adam kept one exception: in "Your coaching" on Program only the button reacts, not the row. Its buttons always stay on the right of the text and never drop to a new line.
9. For a new screen, look at the same screen in 2 or 3 good real apps first. Name them to Adam and follow the pattern that they share.
10. While something loads, show one skeleton with the shape of the final layout. Never show an empty state while it loads.

**Deleted on purpose (Adam approved this on 27 December 2026). Do not bring these back:**
- Program: the two welcome lines, the buddy card (the buddy in the workout stays), the three tiles under the training score, the tip card, and the comment lines in the charts.
- Account: the plan, status and week rows that repeat the card at the top, the "Active" badge, the "Paid" column.
- Menu and bottom buttons: the badge with a number of messages.
- Checkout: "Last step" and the note about Stripe.
- Home: "Try it now", the closing line of each step in "How it works", and the second "48 hrs" and "8 places" in the last section.
- Quiz: a plan name before the visitor chooses a plan.
- Workout: "Beat it for a record", the muscle labels and the legend in the exercise sheet, the second praise in the summary.

## Rounded boxes: the rule for every new box

Adam wants every rounded box to look as if Apple made it. This applies to each new box, on the website, in the app and in any picture or design made from this repository. Do not ask him again, and do not use a plain `border-radius` alone.

**The settings (from Adam)**
- Corner smoothing: 60 per cent, always. The curve is continuous (a squircle), not a part of a circle.
- A square tile or icon: the radius is 24 per cent of its width (22 to 25 is the limit).
- A larger box does not use the 24 per cent. Its radius comes from this table:

| Box | Space inside | Radius |
|---|---|---|
| Card A: website cards (`--pA`, `--rA`) | 24, wide screen 32 | 48, wide screen 56 |
| Card B: boxes of the app (`--pB`, `--rB`) | 20, wide screen 24 | 44, wide screen 48 |
| Card C: workout and sheets (`--pC`, `--rC`) | 16 | 40 |
| Small box without a button | 16 or 12 | 32 or 24 |

- A card with a button in its corner: radius = space inside + 24, because 24 is the round end of a button.
- A box in a box: radius = radius outside, less the space between them (Apple calls this concentric). If not, the corner looks pinched.
- No radius is more than 1/3.2 of the short side, or there is no room for the full 60 per cent.
- What you touch is a pill or a circle, and never less than 44 px (the seven days of the week are narrower on a 320 px phone).

**Exceptions that Adam asked for**
- The hero tiles are as round as the boxes in the plans section, about 13 per cent of the width. He found 22 per cent too round.
- The menu box has plain round corners, the same as the ends of the header bar with the logo.
- Pills and circles stay as they are.

**How to add a new box in `index.html`**
1. Give it `--sqr` (the radius, a number without px). Use the table and the variables above.
2. The box stands still: add it to `SEL` in the squircle script. `--bc` is the colour of its line and `--bw` the width.
3. The box moves: add it to both lists in the CSS block "One corner for the whole site" (Safari 27.3 and later, Chrome), and to the lists in the block "Older iPhones" (`html.sqf`, CSS `shape()`). **Adam's iPhone uses "Older iPhones"**, so test it first. A cut removes shadows and tails outside the box, so a box that has them cuts only its background.
4. Test it in the engine of Safari. Chromium does not show what his iPhone shows. Install `webkit2gtk-driver` with apt and drive `/usr/lib/x86_64-linux-gnu/webkitgtk-6.0/MiniBrowser` with `WebKitWebDriver` (in Xvfb, `GDK_SCALE=2`, 393x852).

**The same corner in a different place**
- Another web page: `border-radius: R`, then in `@supports (corner-shape: superellipse(1.81))` use `border-radius: calc(R * 1.6); corner-shape: superellipse(1.81)`.
- Figma and similar tools: radius R, corner smoothing 60 per cent.
- A picture or a slide: draw the box as a path with this curve. If a tool cannot draw it, use the nearest corner and tell Adam.

## Space

Adam wants the space of Apple: 4, 8, 12, 16, 20, 24, 32, 40, 48, then the space between sections. What belongs together is near, and what is a new thought is far. A title is nearer to its text (16) than to what comes before it (32 or more). The side of the page is `--pm`. Rows that scroll sideways go to the edge of the screen.

## Design techniques for apps, welcome screens and motion

Adam sent four videos and the app Wabi, and wants every technique from them in new designs from now on. This is the full list. Use it for each new screen, app, animation and design. Do not ask him again. If two rules disagree, the calm one wins.

**Before you draw**
- Study two or three of the best real examples first, frame by frame if they move. Take the idea, not the pixels.
- Give each design one physical idea and build every screen from it: glass, water, paper, cloth, beads, strings, a dial, sand. The idea must do the work. A set is a stitch, a hole in a ticket, a ring in the sand.
- Decide on one feeling for the whole product. For AdaMade it is soft.

**The welcome screen**
- One screen, one short headline, one thing to touch. No sign-in, no list of features and no buttons until the first gesture is done.
- The first gesture is the message. "Stop Starting Over." goes away because the person moves it, and "Start Making *Progress.*" is what they uncover.
- Start small and grow: a point of light, a piece of glass at the edge, a card in a pocket. It takes about two seconds.
- Words arrive one by one out of a blur. The supporting line comes next. The button comes last.
- Everything on the screen leaves together.

**Liquid glass**
- It is a lens, not a blurred panel. The middle enlarges, letters bend towards the edge and flip at the rim, and colour splits a little.
- Add a soft bright rim, one soft highlight and a soft shadow. Hide a strong colour inside it, and show it only while the glass moves.
- Something must be readable only through the glass. If nothing changes behind it, do not use glass.
- One piece of glass on a screen.

**Movement**

| What | Setting |
|---|---|
| A press | Answers in 30 ms when the finger lands, sinks to 98 per cent, springs back |
| A page | Deeper goes forward, back goes back, 340 ms. A card opens into its own page |
| Tabs | Crossfade, 200 ms |
| A sheet or dialog | Comes from where it belongs in about 245 ms, and leaves the same way |
| A message (toast) | Comes from its edge, stays 4.1 seconds, and is read to screen readers |
| Leaving | 70 per cent of the time that arriving took |
| Words of a headline | About 85 ms apart |
| Dragging | One to one with the finger. It keeps the speed when the finger lets go |
| A gesture that opens something | A third of the way, or a quick flick. Let go early and it goes back |
| Hold to confirm | 0.85 to 1.5 seconds. It fills while you hold and runs back if you stop |

- Use springs for things you can touch: tight while they follow the finger, one small overshoot when they land, soft for large panels.
- One main thing moves at a time. Other parts follow it, a little later.
- One hero on a screen may live by itself, like the breathing light (4 seconds in, 6 seconds out). Nothing else moves unless the person caused it. A hint plays twice, then rests.
- Numbers roll, and their digits have equal widths, so the layout does not jump. A change of state always crossfades. It never snaps.
- Every sound has a matching tap in the hand: light for a touch, stronger for a success. Quiet things stay silent.

**Look**
- One quiet ground and one strong accent. One family of greys, one scale of corners, one family of icons. An icon is filled when it is selected.
- Headlines and large numbers use Fraunces, weight about 480, with one word in italic. Everything else is Onest. Do not use heavy, wide or shouting letters: Adam replaced them.
- Large empty areas. One headline, one number, one button.
- In a chart, the chosen part lifts and the others go dim.
- An empty screen is never empty. It shows what will be there and the first step.
- Write as a person speaks. One name for one action everywhere.

**Do not use: these look like AI made them**
- Everything that fades in and slides up 20 px, neon glows that pulse, shapes that drift in a loop, and counters that push the layout.
- Slow starts (ease-in) on something the person tapped.
- Emoji as icons, small capitals with wide spacing above titles, and 01, 02, 03 labels.
- Childish characters and bubbles. Adam removed them.

**Check before you finish**
- Drag, hold, flick and let go early, at 390x844 and on a short screen (360x640). A short screen gets the same layout, drawn smaller, not a crowded one.
- Test again with reduced motion (one tap must do what the gesture does), with the keyboard, and without WebGL.
- Look at the frames in the middle of a movement, not only at the start and the end.

## Phone app

The app is not in this repository. It is in Adam's separate private repository `AdaMade-App`, on `main`. Attach that repository before you work on the app, and read its `CLAUDE.md` and `DESIGN.md` first. This repository is public, so do not put code, designs or pictures of the app here. Messages and video reviews happen on WhatsApp, so the app has no coach tab.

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
- `film/d/` (desktop) and `film/m/` (phone): the pictures of him, as animated WebP files. File 0 holds every eighth frame, so it loads first. Until the visitor scrolls, only files 0 to 3 load (`go` in `film.js`), to save mobile data. When the visitor is more than one screen past the film, no new file starts (`near1`). When you change the pictures, increase `?v=` in `load()` too.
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

## Footer

One still picture: Adam flexes both arms and stands in a sea of clouds, with "Strong can be quiet." and the links in the sky above. Adam asked for a still footer, so do not add movement or sound to it.

- The layers in `footer/`: `d.webp` (sky and clouds, wide screens) or `m.webp` (phones), then `me.webp` (Adam), then `c.webp` (the clouds in front of his waist). They load only when the visitor comes near the end of the page. When you change a picture, increase its `?v=` in `index.html`.
- `me.webp` is frame 258 of the scroll film (`film/d/`), cut out and lit like the film: violet from the left, aqua from the right. Only the light is different. Do not change the shape of his body or face, and do not make him with AI.
- `--fh` is the height of the clouds, `--mh` the height of Adam and `--fm` the soft edge at the top. On the home page the footer goes up over the lower edge of the blue band (`.blue`), so the band has more space below its text.
- At the end of the page the logo of the footer must stay clear of the header.
- The app and the quiz on a phone do not show the footer.

## Threads of light

When the hero cards jump on to the sound wave, each drop pulls a thread of light out of the place where its card stood (`TH` in the script of the cards, `.threadc`). Adam chose this in place of an empty dashed box.

- A thread is the same line as the wave. It has the colour of the wave where it lands (`strum.col`, `strum.paint`), the same thickness and the same soft glow. If you change the colours of the wave (`COL`), the threads change too.
- The end of a thread goes up and down with the wave in the same frame: the wave calls `strum.tick` just after it draws, and `strum.y` gives its height. That movement also runs up the thread. Do not give the threads their own clock.
- Without the film, the threads are off on a computer, because they would go across the words of the hero.

## Bottom buttons (dock)

Adam wants the bottom buttons only in the client area (`html.client`) and in the app (`html.app`). The website pages do not have them.

## Calm page

The website (not the app) uses soft curves for `--spring` and `--boing`. The questions open with transforms only, and `window.quiet` holds back all measuring until the movement ends (`calmed()`).

## Hero

This is the plain hero (without the film). One thread of light tells the headline: it runs in circles round "Starting Over", breaks out, runs under "Progress" and lands as its full stop. When the page scrolls, the full stop falls and hits the sound wave just before the cards jump (`fanX.at`). With the film, the ball after "by Friday" does this (`fall()` in `film/film.js`). The path is measured from the real words, so new headline words need new letter widths (`CW` in the small script after `#heroH`). Do not hide text at the first paint: the light only changes how strong it is.

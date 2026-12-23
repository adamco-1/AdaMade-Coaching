# AdaMade Coaching

The website is one file: `index.html`. Its fonts are in `fonts/`. The scroll film at the top is in `film/`. GitHub Pages publishes it from `main`.

## Publish rule

Adam gives standing permission to update the live site. When a change that Adam asked for is finished and tested:

1. Commit it and push it to the working branch.
2. Push it to `main` without asking first. Do not force-push. If `main` has newer commits, merge them first and test again.
3. Make sure that the "pages build and deployment" run succeeds, then tell Adam that the change is live.

## Words

Adam chose these words for all text on the site: "program" (not "programme"), "48 HRS" (not "48 hours") and "Try the app". Use British spelling for all other words.

## iPhone Home Screen app

`index.html?app=1` is the app. It opens on the client area with sample data and hides the website parts (`html.app`). `app.webmanifest` holds the app name and icon. `sw.js` saves the app for use without a connection. Test the website and the app after each change.

## Scroll film

At the top of the page, Adam turns and flexes while the page scrolls, and the landing page copy moves round his body. `html.film` is on when the browser has WebGL 2 and motion is allowed. It is off in the app (`?app=1`), with reduced motion, with data saver and when the files do not load (`filmOff()`). Then the plain hero below shows, so keep that hero correct too.

- `film/film.js`: the engine. The numbers of the frames are in it. When you change it, increase `?v=` at its `<script>` in `index.html`.
- `film/d/` (desktop) and `film/m/` (phone): the pictures of him, as animated WebP files. File 0 holds every eighth frame, so it loads first.
- `index.html`: the CSS block "The scroll film", the section `#film`, and the small script after `#hero` that moves the hero copy.
- Scroll time is `s`, from 0 to `LEN` (6.1 screens). The height of `.sfilm` must agree with `LEN`. `DESK` and `PORT` hold the frame, zoom and place at each time.
- The words on the rings are strips in `copy()`. The words in HTML have `data-s` (start and end times). Use only the copy of the landing page: Adam asked for this.
- The rings in front of him must stop above the buttons (`low()`), and the light of the ball must not make white marks on his eyes.
- Test it at 320, 390, 768, 844x390, 1440 and 1920 wide. `window.__film` shows the state. On a phone, compare `innerWidth` with the real screen width: a wide part makes the page wider and moves the bottom bar.
- Do not change the shape of his body or face. The original video must not go into this public repository.
- The website before the film is saved in a separate private backup repository.

## Hero

This is the plain hero (without the film). One thread of light tells the headline: it runs in circles round "Starting Over", breaks out, runs under "Progress" and lands as its full stop. When the page scrolls, the full stop falls and hits the sound wave just before the cards jump (`fanX.at`). With the film, the ball after "by Friday" does this (`fall()` in `film/film.js`). The path is measured from the real words, so new headline words need new letter widths (`CW` in the small script after `#heroH`). Do not hide text at the first paint: the light only changes how strong it is.

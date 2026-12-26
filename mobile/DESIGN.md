# AdaMade app: design notes

One codebase (Expo, React Native) for iPhone, Android and the phone browser.

## The idea

A lantern in a dark room. The ground is a warm near black (`#0C0813`), the words are warm paper and there is one lamp: the piece of glass where a screen has one, or a pool of light at the top that breathes, four seconds in and six seconds out. The light tells you where you stand before you read a word:

| Light | Meaning |
| --- | --- |
| Your own colour (Lantern from the start) | There is something to do |
| Warm peach | Done |
| Gold | A personal best, or a reward |
| Quiet violet | Rest and breathing |

You earn new colours for it. That is the collecting game, and it is the only thing you collect.

## Three tabs, three jobs

| Tab | Answers | Never shows |
| --- | --- | --- |
| Homepage | What do I do today? The workout tile, the seven days under it, three dials, streak, wind down | Charts, history |
| Journey | Where am I on the road? Sessions left this week, today's note, every week of the program with its days, sessions finished, milestones | Today's dials, strength and body charts |
| Progress | What have I built? Strength and Body | Today, the plan, the sessions, the streak |

Messages and video reviews happen on WhatsApp, so there is no coach tab.

## What we took from the two screen recordings

| From | Idea | Where it lives here |
| --- | --- | --- |
| Ahead | Black screen, one coloured light with halftone dots | Everywhere |
| Ahead | One big metallic headline for the one thing that matters. Ours is in Fraunces, the calm serif from the website | Every headline |
| Ahead | Bright pill first, dark pill second | Every screen |
| Ahead | One question a screen, moves on by itself, giant number for days, drag to commit | Onboarding |
| Ahead | Light climbing from the floor while the plan is made | Onboarding, reward |
| Ahead | 3, 2, 1 inside a ring of ticks | Start of a session |
| Ahead | Two numbers, a sign of a new best before you lift, one button | Logging a set, now with two upright rulers |
| Ahead | Rest as its own calm screen, with what is next | Rest, now with breathing |
| Ahead | Sets counted up, then a flood of light | Finish |
| Ahead | Particles forming a shape | Dumbbell, breathing sphere, sessions left |
| Ahead | A path that shows what the next session unlocks | Progress for a new client |
| Bevel | A dial for effort that recolours the room | How did it feel? |
| Bevel | Three dials for the day | Train, Breathe, Protein |
| Bevel | One big figure, then the chart, then the list | Progress, Body |
| Bevel | Soft cards that sit inside the screen edge, over a blurred room | All sheets |

What makes it AdaMade and not a copy: the breath (the light, the rest timer and the breathing sphere share one rhythm), the brand colours from the website, the soft sounds, and a tone that never nags.

## The welcome

Inspired by the opening of Wabi. "Stop Starting Over." waits on a black screen, and a large piece of glass rests at the bottom edge. You pull it up. It follows the finger exactly, gets smaller as it rises, and lights up only while it leaves the edge. "Start Making *Progress.*" can be read only through the glass, where the letters bend, flip at the rim and split into colour. Let go early and it falls back. Pull it a third of the way, flick it, or tap, and it settles above the words as a small round button that you can drag as a magnifier.

- `src/lib/glass.ts` holds one shader for both worlds: WebGL in the browser (`Glass.web.tsx`), Skia in the installed app (`Glass.tsx`).
- The words are drawn at every pixel that the screen has. Only the light behind them may get fewer pixels (`lib/pace.ts`). A phone in low power mode, or a page inside another page, runs at 30 frames a second. That is not a slow phone, so do not take pixels away for it.
- No WebGL: a plain version with the same words. Reduced motion: one crossfade. Keyboard and screen readers: one button.

## Today's note

The card in Journey and its page are in the coach's hand, the same as on the tiles (`Hand` in `ui/bits.tsx`). The words are written from left to right when you see them. With reduced motion they are simply there.

## The survey

- `ui/Choice.tsx` is one answer. It sinks at once, light runs out from the place that was touched, the icon wakes, the tick draws itself and the other answers step back. The next question comes after 640 ms.
- Changing the answers later (Your profile, Change answers): Back on the first question and the cross on every question leave the survey. Nothing changes until "Use this program".

## Movement in numbers

| What | Setting |
| --- | --- |
| Press | Answers in 30 ms, sinks to 0.98, springs back |
| Words of a headline | One by one out of a blur, 85 ms apart |
| Homepage, Journey, Progress | The bubble with the wave, 960 ms. Only here: Adam does not want it on any other button (iPhone and Android builds: crossfade, 200 ms) |
| Every other page, and the rest | Comes 44 px from the right or from below out of a fade, 340 ms. Leaves the same way, 240 ms |
| Message at the edge | Stays 4.1 seconds and is read aloud |
| Drag | One to one, and it keeps the speed of the finger |
| Hint that moves | Twice, then it rests |

One thing on a screen may move by itself, and that is the light. Everything else moves because you caused it.

## Reasons to come back

1. Three dials a day: train, breathe, protein. Close all three and a light is waiting.
2. The streak: train, or take three breaths. Cover days protect it.
3. A light for the month: 15 days earns it, and it leaves when the month ends. It cannot be bought.
4. The ruler turns gold where the next number would be a best, before you lift it.
5. Something small changes daily: today's note, and rain for sleep in the evening.

What we left out on purpose: guilt messages, countdown pressure, leagues, paid streak repair. A session you miss is not marked as missed. It stays open as "Any time".

## Rules

- One main action per screen, in peach (`C.btn`).
- Headlines and numbers use Fraunces, the same as the website, and one word can be italic. Everything else is Onest. Reading text is 13 or larger, small tags go down to 11.
- Words on a dark light are white. Words on a flood of bright light are near black.
- Corners are continuous, 60% smoothing. Tiles use 24% of their width. Cards use twice their padding. Buttons are full pills.
- New things arrive out of a soft blur. Movement uses four springs: press, soft, settle, joy.
- Every sound has a matching tap in the hand.
- "Calmer motion" in Profile, and the phone's own reduced motion setting, remove the loops.
- A headline colours each piece by itself. Never put a coloured piece inside another one: Safari does not paint it, and the italic word is lost.
- A question with a text field keeps the question, the field and the button together at the top, above the keyboard. Answers start under the question, in large boxes with one icon each.
- Exercise figures are brushed metal. The working muscles light up in your own colour. (The body graph has its own six colours.)

## What is sample content

Sam is the sample client from the website demo. The history is an example. The walkthrough and wind down play a soft placeholder sound. Payments do nothing. All data stays on the phone.

## Working on it

- `npm install`, then `npx expo start`
- `npm run check` checks the types
- `npm run build:web` builds the phone browser version into `web-build`
- `node --experimental-strip-types --no-warnings scripts/sounds.mjs` makes the sound files again

## Ten other directions

`designs/` holds ten playable designs, each built round one physical idea: Lens, Edge, Eclipse, Tide, Ticket, Pocket, Beads, Strings, Dial and Sand. Open `designs/index.html` through any small web server. They share one engine, `kit.js`. The app itself does not use these files.

## Fonts

Fraunces and Onest, both under the SIL Open Font License 1.1. The app carries four fixed cuts of Fraunces (display, numbers with equal widths, text and italic) because React Native cannot use a variable font on every phone. The licence is in `assets/fonts/OFL.txt`.

## Lens: the design Adam chose

Adam chose Lens, the Lantern theme and glass at level 10 without: looking through the tile, glass tabs, glass buttons, glass for logging a set, and the bent edge of the screen. The studies are in `designs/lens/` (ten levels, three dark themes) and `designs/lens-options/` (four ways each for sets, rest and the bubble). He chose Ruler, but upright, then Pour and Voice.

**Where the glass is:** the welcome, the week on the Homepage, the rest, the finish, the weeks in Journey and the strength chart in Progress. One piece on a screen, and it always shows something that you cannot read without it.

| Part | How it works |
| --- | --- |
| The week | The tile stands above the seven days. The glass slides over the days one to one with the finger and the tiles move with it. A swipe on the tile does the same. A tap turns the tile over to its exercises. The button below follows the chosen day |
| The bubble over the days | Soft glass (`jelly` in `stage.ts`). It gets longer and flatter while it travels, opens a little past its size when it lands, then settles. The glass in Journey does the same. Adam asked for squishy and alive, so keep the small overshoot |
| Paper | Adam chose the Scroll, but quiet: rolls that crossed in the middle were too much. The lower corner of the tile lifts while it leaves and lies flat again at the side (`ROLLS.corner` in `scenes.ts`). The inner edges of two tiles always keep 14 px between them (`aside()`), so nothing ever lies on top of anything. A tap to look inside uses the same roll: it goes across the tile once, inside the outline, and leaves the exercises behind it (`across()`). It is a true bend in the shader (`meet()` in `gl.ts`). The foil lines run right up to the outline and stop under it. No bend may squeeze his face. Two stronger rolls can be played in `designs/scroll/`; the four first ideas are in `designs/folds/` |
| Flight | Adam found the quiet Scroll too still and asked for tiles that almost fly away. Three ways can be played in `designs/flight/`: Breeze (silk that rolls over once), Paper plane (a real dart that folds, flies and opens) and Flock (192 foil swallows). He did not choose one: he sent a video, see Glass sides. The choice is one word: the default of `roll` in `week()` in `scenes.ts`. The movement is in `fly.ts`: a net of points for each tile, about 1 ms a frame, drawn by `FLYV` and `FLYF` in `gl.ts` with the same foil and ink. It follows the finger one to one and goes back when you let go early. The glass on the days answers at once and the tile takes its time. Tiles that wait stay clear of the main tile. With reduced motion the app uses Corner |
| Glass sides | Adam sent a video of a card carousel and asked for the same change of tile. He then chose it over the other two, so it stays: `glass`, the default of `roll` in `week()`. Measured frame by frame: the tiles stand in one row; a tile that leaves leans, turns 0.34, gets smaller and sinks; Adam then asked to see the side tiles at rest, so they wait at the sides, 20 per cent smaller and a little dimmer than the main tile and always clear of it (`MAIN`, `SIDE`, `pitch()`). The glass bends less at rest, so that they can be read. Tap a side tile and it comes; the spring is 250 with a damping of 23.7, so one small step too far and still after half a second. The outer fifth of the screen is curved glass (`rim()` in `gl.ts`): it squeezes, softens and colours the picture and shows what lies past the side, so the room is drawn wider than the screen (`margin()`). The glass ends above the letters of the days. Two versions go further: `silk` (the tile ripples as fast as you swipe) and `wave` (a front of glass runs over the new tile; keep it at 0.42 or the face smears). All three can be played in `designs/glass-sides/`. Reduced motion keeps Corner. Do not put the video in this repository: it shows real people and logos. |
| Sam, the demo | Sam has reached every milestone, so all ten lights can be tried: 25 full weeks of sessions, a streak of 34 days, week 8 of the second program (`seedHist()`, `sam()`). A saved Sam from before is brought up to date once (version 2 of the saved data) and keeps what was done by hand. A light says only "In use" or how to earn it, never "Tap to use". |
| Soft bubble | The bubble on the days, on the weeks and on the strength chart is the same soft glass (`jelly`): it squashes while it moves, sinks a little while you hold it, and wobbles to rest. |
| The tile | Foil lines light up where the lamp falls. One large number, a handwritten line, and Adam as an engraving made from pictures that are already in `film/d/` (`public/figures.webp`). A finished day has the kilograms, a coming day the minutes, a rest day a foil moon |
| Logging a set | Weight on the left edge, reps on the right, both upright (`ui/Ruler`). Push up for more, as in Pour. Marks swell near the needle. A ring marks last time, gold marks a best. Tap a mark to go there, tap the number to type it (62.5 works). The name of the exercise slides sideways to change it |
| Rest | One minute (`restSecs`). Pull the light in the glass up or down, 5 seconds to 3 minutes. "Use 1:40 for every rest" keeps it. The number changes colour at the waterline |
| The bubble | Homepage, Journey and Progress open from the point you touched. The edge is a sound wave: three soft waves, one behind the other (`nav/bubble`). Reduced motion: a crossfade of 160 ms |
| The calendar in Journey | The only calendar. A grid of weeks, seven small lights under each (trained, breathed, cover day). The glass chooses a week and its seven days open below. Tap a trained day for the session (`ui/past.tsx`). Weeks run Monday to Sunday, as on the Homepage (`weekOne`) |
| Finish | First the planned tile, a little dark. "Finish session" sends one wave of light over it, and behind the wave stands what the client did (`S.sweep` in `stage.ts`). Then the note writes itself and the button says "Next". Tap the tile to see the sets |

- `src/lens/gl.ts` draws (three passes, and only when something changed), `stage.ts` holds springs and touch, `scenes.ts` the screens, `week.ts` the words, `plates.ts` the pictures of the tiles.
- Without WebGL, and in the iPhone and Android builds for now, `Plain.tsx` shows the same places with the same words and taps, without glass. To bring the glass there, the shaders in `gl.ts` must move to Skia, as `ui/Glass.tsx` does for the welcome.
- Safari empties a canvas that was hidden. `stage.ts` draws it again when it comes back (`fresh`). Test in the engine of Safari: `webkit2gtk-driver` with `/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser`.
- The two other tabs are made ready 2 to 3 seconds after the start, so that the bubble starts at once.
- The handwriting is the font "Nothing You Could Do" (SIL Open Font License 1.1).

## The two graphs of Progress

Adam chose **Climb** and **Body** from six playable ideas. The page with all six is in `designs/graphs/`.

**Weight lifted: Climb.** Eight weeks are a hill, and a ball of light rolls over them.

- `lib/climb.ts` holds the shape, the scale, the notes and the spring. `ui/Climb.web.tsx` draws it on a canvas, `ui/Climb.tsx` draws the same picture as vectors for iPhone and Android. Change both.
- The scale fits any history. If one week is less than half of the best one, the ground is 0. A number of the scale moves to the right side when the hill crosses it.
- The flag stands on the best week. It needs two weeks with weights.
- Each week has its own note: heavier is higher (`pluck`, played at different speeds).
- A thumb that scrolls past must not play it. It starts when the finger goes sideways, rests on it for 70 ms or taps.

**Where the work went: Body.** Front and back as an engraving, with a line from each percentage to its muscle.

- `lib/body.ts` holds the muscles as points and finds the muscle under a finger. `ui/BodyMap.tsx` draws it everywhere. `plan()` gives the place of each number and line.
- Six colours, one for each group (`GRP6` in `lib/data.ts`): chest rose, back blue, shoulders gold, arms mint, core orange, legs lilac. Adam wants them clearly different. All pairs stay apart for normal, red-blind and green-blind sight, so test again if you change one.
- At rest all six colours show. The chosen group lifts and the others go dim. A second touch shows them all again.
- The shares always add up to 100 (`p` in `muscles()`). A muscle with no work has no light.
- Give `GestureDetector` the prop `touchAction="pan-y"`. A style is not enough: without the prop the page does not scroll from there.

## Eight small moments (`src/play/`)

Adam chose one of three playable ways for each of eight ideas (all 24 are in `designs/eight/`). His choices, and where they are:

| Moment | Where | How it works |
| --- | --- | --- |
| Rub it out: **Breath** | Breathe (`Blow`, `screens/Breathe.tsx`) | Write a worry, hold to breathe in, let go: the letters fly away one by one. It counts as the first of three breaths. The words are never saved. "Nothing today, just breathe" goes past it |
| Medals: **Enamel pin** | Journey (`Pin`, `lib/miles.ts`) | One large pin that turns with the finger, with the date on its back. Seven dots choose the pin. A milestone that is not reached is dark and says how much is left |
| Wave of light: **Sweep** | Finish (`lens/`) | See Finish above |
| Tiles to dots: **Deck** | Homepage (`Deck`) | While the page scrolls, the seven tiles gather into a deck, turn to their foil and are dealt out as seven day buttons, which stay at the top. It follows the scroll exactly. Let go early (less than 24 per cent) and it goes back. A tap on a day brings its tile |
| Page turn: **Curl** | Journey (`Months`, `lib/months.ts`) | Months on a ring-bound calendar. Pull left for the next month, right for the month before. A tap on a trained day opens the session. The sessions below are those of the month |
| Split button: **Split** | Protein (`Split`) | The pill parts into "Added" and "Undo", then closes by itself |
| Crumpled line: **Crumple** | Wind down (`Thread`) | Pause crumples the line, play pulls it straight. Drag it to move in time |
| Living drawing: **Dust** | Survey (`Dust`, `pics.ts`) | Dust under the answers flies into a picture of the answer |

- `play/kit.ts` is the small engine for all of them in the browser: springs, drag, canvas and one shader. When a phone is slow it moves with fewer pixels, and it is drawn sharp again when it stands still.
- `X.web.tsx` is the browser, `X.tsx` the plain version for iPhone and Android. There the Deck does not exist yet, and the pin and the months change with a flat turn or a crossfade.
- React Native puts its own `scrollTo` on a scroll view. To move the page by hand, call `Element.prototype.scrollTo` (`glide` in `Deck.web.tsx`).
- The history keeps its place in Journey: the pin and the months took the place of the medal cards and of the list "Latest sessions". The grid of program weeks above them stays.

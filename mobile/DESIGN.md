# AdaMade app: design notes

One codebase (Expo, React Native) for iPhone, Android and the phone browser.

## The idea

One pool of light. The screen is true black, and a single light breathes at the top of it, four seconds in and six seconds out. The light tells you where you stand before you read a word:

| Light | Meaning |
| --- | --- |
| Your own colour | There is something to do |
| Mint | Done |
| Gold | A personal best, or a reward |
| Night blue | Rest and breathing |

You earn new colours for it. That is the collecting game, and it is the only thing you collect.

## Three tabs, three jobs

| Tab | Answers | Never shows |
| --- | --- | --- |
| Homepage | What do I do today? Session, three dials, streak, wind down, today's note | The week, charts, history |
| Journey | What is ahead? Sessions left this week, the week, the program phases | Today's dials, results |
| Progress | What have I built? Strength, Body, History | Today, the plan, the streak |

Messages and video reviews happen on WhatsApp, so there is no coach tab.

## What we took from the two screen recordings

| From | Idea | Where it lives here |
| --- | --- | --- |
| Ahead | Black screen, one coloured light with halftone dots | Everywhere |
| Ahead | One big metallic headline for the one thing that matters. Ours is in Fraunces, the calm serif from the website | Every headline |
| Ahead | White pill first, dark pill second | Every screen |
| Ahead | One question a screen, moves on by itself, giant number for days, drag to commit | Onboarding |
| Ahead | Light climbing from the floor while the plan is made | Onboarding, reward |
| Ahead | 3, 2, 1 inside a ring of ticks | Start of a session |
| Ahead | Set rows, two wheels, a PR tag on the wheel before you lift, one button | Logging a set |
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
- No WebGL: a plain version with the same words. Reduced motion: one crossfade. Keyboard and screen readers: one button.

## Movement in numbers

| What | Setting |
| --- | --- |
| Press | Answers in 30 ms, sinks to 0.98, springs back |
| Words of a headline | One by one out of a blur, 85 ms apart |
| Tabs | Crossfade, 200 ms |
| Message at the edge | Stays 4.1 seconds and is read aloud |
| Drag | One to one, and it keeps the speed of the finger |
| Hint that moves | Twice, then it rests |

One thing on a screen may move by itself, and that is the light. Everything else moves because you caused it.

## Reasons to come back

1. Three dials a day: train, breathe, protein. Close all three and a light is waiting.
2. The streak: train, or take three breaths. Cover days protect it.
3. A light for the month: 15 days earns it, and it leaves when the month ends. It cannot be bought.
4. The wheel shows when the next number would be a best, before you lift it.
5. Something small changes daily: today's note, and rain for sleep in the evening.

What we left out on purpose: guilt messages, countdown pressure, leagues, paid streak repair. A session you miss is not marked as missed. It stays open as "Any time".

## Rules

- One main action per screen, in white.
- Headlines and numbers use Fraunces, the same as the website, and one word can be italic. Everything else is Onest. Reading text is 13 or larger, small tags go down to 11.
- Words on a dark light are white. Words on a flood of bright light are near black.
- Corners are continuous, 60% smoothing. Tiles use 24% of their width. Cards use twice their padding. Buttons are full pills.
- New things arrive out of a soft blur. Movement uses four springs: press, soft, settle, joy.
- Every sound has a matching tap in the hand.
- "Calmer motion" in Profile, and the phone's own reduced motion setting, remove the loops.
- Exercise figures are brushed metal. The working muscles light up in your own colour.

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

Adam chose Lens from the ten designs. `designs/lens/` is the playable study of it (open `designs/lens/index.html` through a small web server). It has one dial for the amount of glass (1 to 10) and one for the light (Light, Ink, Lantern, Dusk). The real app does not use it yet: Adam picks the level and the dark theme first.

- **The week.** The lens slides over the days one to one with the finger, and the workout tiles move with it. A swipe on the tile does the same. A tap turns the tile over to its list of exercises. From level 6, hold the tile and the glass shows the exercises through it.
- **The tile.** Foil lines light up where the light falls and move with the tilt. It has one large number, a handwritten line that writes itself, and Adam as an engraving made from pictures that are already in `film/d/`. A finished day has the kilograms lifted. A coming day has the minutes. A rest day has a foil moon.
- **The rest clock** (from level 5). The liquid falls for 90 seconds and breathes, 4 seconds in and 6 out. The time changes colour at the waterline, so it can be read all the way down. The wave in `app.js` (`line()`) must stay the same as the wave in `glass.js` (`sy`).
- **Levels.** 1 welcome, 2 finish, 3 schedule, 4 sets, 5 rest, 6 look inside a tile, 7 progress and journey, 8 tabs, 9 buttons, 10 the edge of the screen and the change of page. Each level keeps the ones before it. Up to 7 there is one piece of glass on a screen, and it always shows something that cannot be seen without it.
- **Dark themes.** Ink is true black and the bright rim shows the glass. Lantern makes the glass the lamp. Dusk is an evening sky, so the glass has colour to bend.
- **Files.** `kit.js` (the shared engine), `glass.js` (the picture in three passes; it draws only when something changes), `tiles.js` (the week and the tiles), `app.js` (screens, themes and levels), `page.js` (the list and the player bar). `shots/` holds the pictures of the list.
- The handwriting is the font "Nothing You Could Do" (SIL Open Font License 1.1). The numbers and the notes are samples.

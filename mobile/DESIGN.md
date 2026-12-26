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
| Journey | What is ahead? Sessions left this week, the week, the programme phases | Today's dials, results |
| Progress | What have I built? Strength, Body, History | Today, the plan, the streak |

Messages and video reviews happen on WhatsApp, so there is no coach tab.

## What we took from the two screen recordings

| From | Idea | Where it lives here |
| --- | --- | --- |
| Ahead | Black screen, one coloured light with halftone dots | Everywhere |
| Ahead | Wide metallic capitals for the one thing that matters | Every headline |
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

## Reasons to come back

1. Three dials a day: train, breathe, protein. Close all three and a light is waiting.
2. The streak: train, or take three breaths. Cover days protect it.
3. A light for the month: 15 days earns it, and it leaves when the month ends. It cannot be bought.
4. The wheel shows when the next number would be a best, before you lift it.
5. Something small changes daily: today's note, and rain for sleep in the evening.

What we left out on purpose: guilt messages, countdown pressure, leagues, paid streak repair. A session you miss is not marked as missed. It stays open as "Any time".

## Rules

- One main action per screen, in white.
- Headlines and numbers use AdaMade Wide. Everything else is Onest. Reading text is 13 or larger, small tags go down to 11.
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

## Fonts

AdaMade Wide is a small cut of Mona Sans Expanded (GitHub, SIL Open Font License 1.1), renamed because the licence reserves the original name, with a plain zero and a wider word space. Onest is also under the SIL Open Font License 1.1. The licence is in `assets/fonts/OFL.txt`.

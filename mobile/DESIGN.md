# AdaMade app: design notes

One codebase (Expo, React Native) for iPhone, Android and the phone browser.

## The idea

Buddy is a small round character who breathes. Everything hangs off one promise: turn up today, even for three breaths, and the day glows. That makes the smallest possible action count, so rest days never break the habit.

## What each app taught us

| App | What it does well | How it shows up here |
| --- | --- | --- |
| Ahead (Log Workouts & Calories), the icon in the screenshot | Black canvas, one colour of light with halftone dots, radial ticks, huge numbers, one white button, wheels with a PR tag, particle dumbbell | The whole visual system, the logging screen, the finish burst |
| Ahead (emotions coach) | Opens with a breath, asks you to draw a promise, shows your plan being built | Onboarding: one breath, the drawn tick, the building screen |
| Duolingo | A streak that ignites, one next step, a chest opened by tapping, quests, a path | Glow, the Journey path, the three tap bubble, three little things |
| Whoop, Bevel, Fitness | One score first, detail later, rings that read at a glance, a plain coaching line | Progress, the Score home screen, the line under the dial |
| Monzo, Wise, Wallet | Friendly plain words, full width colour cards, numbers that roll | Coach cards, plan cards, rolling digits |
| Airbnb | Soft motion with weight, icons with character | Spring values, sheets, the icon family |
| Rainbow, OpenSea, Coinbase | Collecting, small sounds and taps on every action | Auras for Buddy, four sound packs, matched haptics |

## Reasons to come back

1. Glow: train or take three breaths. Soft days cover a missed day without a fuss.
2. Three little things: a breath, today's session, one coaching habit. All three earn a bubble.
3. The bubble: three taps, then XP, a soft day or a new aura.
4. A monthly aura: 15 glowing days earns it, and it leaves at the end of the month. This is the only thing with a deadline, and it cannot be bought.
5. Coach drops: short notes that change through the week.
6. The weight wheel shows when the next number would be a record, before you lift it.

What we left out on purpose: guilt messages, countdown pressure, leagues, paid streak repair.

## Rules

- One main action per screen, in white.
- Text is Fraunces for headlines and numbers, Onest for everything else. Reading text is 13 or larger; only small tags go down to 11.
- Corners are continuous, 60% smoothing. Tiles use 24% of their width. Cards use about twice their padding. Buttons are full pills.
- Movement uses four springs: press, soft, settle, joy. Joy is only for rewards.
- Every sound has a matching tap in the hand. A record uses both together with the picture.
- "Calmer motion" in settings, and the phone's own reduced motion setting, remove the loops and bursts.

## Three home screens

Orb (recommended), Path and Score. Change it in Profile, Your home screen. Orb is the calmest and gives one clear step. Path suits people who like a list. Score suits people who like data.

## What is sample content

Sam is the sample client from the website demo. The messages, history and bookings are examples. Voice notes and walkthroughs play a soft placeholder sound. Payments do nothing. All data stays on the phone.

## Working on it

- `npm install`, then `npx expo start`
- `npm run check` checks the types
- `npm run build:web` builds the phone browser version into `web-build`
- `node --experimental-strip-types --no-warnings scripts/sounds.mjs` makes the sound files again

# AdaMade app

The coaching app of AdaMade, for iPhone, Android and the phone browser. One set of code makes all three (Expo and React Native).

## Try it

```
npm install
npm start
```

Then scan the code with the Expo app on your phone.

| Command | What it does |
|---|---|
| `npm run web` | Opens the app in a browser |
| `npm run build:web` | Makes the browser version in `web-build/` |
| `npm run check` | Looks for mistakes in the code |

## Where things are

- `src/screens/`: the screens
- `src/lens/`: the glass, the tiles and the days on the Homepage
- `src/lib/`: saved data, sounds, vibration and the program
- `assets/` and `public/`: fonts, pictures, sounds and icons
- `designs/`: design ideas that can be played
- `DESIGN.md`: every design choice and the reason for it. Read it before you change a screen.

## Good to know

- The app shows sample data. There is no server and no sign-in yet. What a person enters stays on their phone.
- Messages and video reviews happen on WhatsApp, so the app has no coach tab.
- The full glass works in the browser version. The iPhone and Android versions show these screens without glass for now, except the welcome.

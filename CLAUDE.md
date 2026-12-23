# AdaMade Coaching

The website is one file: `index.html`. Its fonts are in `fonts/`. GitHub Pages publishes it from `main`.

## Publish rule

Adam gives standing permission to update the live site. When a change that Adam asked for is finished and tested:

1. Commit it and push it to the working branch.
2. Push it to `main` without asking first. Do not force-push. If `main` has newer commits, merge them first and test again.
3. Make sure that the "pages build and deployment" run succeeds, then tell Adam that the change is live.

## Words

Adam chose these words for all text on the site: "program" (not "programme"), "48 HRS" (not "48 hours") and "Try the app". Use British spelling for all other words.

## iPhone Home Screen app

`index.html?app=1` is the app. It opens on the client area with sample data and hides the website parts (`html.app`). `app.webmanifest` holds the app name and icon. `sw.js` saves the app for use without a connection. Test the website and the app after each change.

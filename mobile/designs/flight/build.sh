#!/bin/bash
# Makes app.js from the real code of the app. Needs esbuild: ESB=<path to esbuild> designs/flight/build.sh
cd "$(dirname "$0")/../.." && "${ESB:-esbuild}" designs/flight/main.ts --bundle --minify --format=iife --target=es2020 --outfile=designs/flight/app.js --resolve-extensions=.web.tsx,.web.ts,.tsx,.ts,.js,.json --alias:react-native=react-native-web --alias:react-native-reanimated=./designs/flight/still.ts --define:process.env.NODE_ENV='"production"' --define:__DEV__=false --define:global=window --log-level=warning

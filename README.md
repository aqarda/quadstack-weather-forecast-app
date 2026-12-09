# SkyCast

SkyCast is an Android weather app built by team QuadStack for CPRG 303 (Mobile Development). It shows the current weather, the next 24 hours and a 7-day forecast for your location or any city you search for. You can use it without an account. If you sign in, you can save cities and get them back on any device.

## Team QuadStack

| Member | GitHub | Main work |
|---|---|---|
| Member 1: Fernando Lopez-Areal Serrano | @VrisAEP | Navigation, weather API and icons, Home screen and states, app name, icon and splash, final build and submission |
| Member 2: Leandro Loyao | @aqarda | City search (Open-Meteo Geocoding), GPS and start-up city, Search for a City, Search Results and Choose a City screens, shared loading/error/empty views, theme, dark mode and tab bar, AI-usage log and Design Standards |
| Member 3: Jabin Unger | @Jabinunger | Supabase saved cities back end, management, and API. Weather preview, and Locations screen. |
| Member 4: Ahamid Adam | @Ahamidadam | Supabase setup, sign-in, registration, account and Settings screens, saved cities, °C/°F preference, Expo SDK 58 upgrade |

Kanban board: https://github.com/users/aqarda/projects/2

## Features

- **Home:** current temperature, conditions, humidity, the next 24 hours and a 7-day forecast. Includes loading, offline and "weather unavailable" states, plus pull to refresh.
- **Locations:** use GPS for your current location, search for a city (results show the region and country), and save, switch or remove cities when signed in.
- **Settings:** choose °C or °F, sign in, register, view your account, sign out, and see the About page.
- Light and dark mode follow the phone's setting.

## Built with

React Native, Expo SDK 58, Expo Router, TypeScript, Supabase (auth and saved cities), expo-location, and the Open-Meteo Forecast and Geocoding APIs. More detail is in [ARCHITECTURE.md](ARCHITECTURE.md). The navigation and user flows are in [design/user-flows](design/user-flows), and the design rules are in [docs/DESIGN-STANDARDS.md](docs/DESIGN-STANDARDS.md).

## Run it locally

You need Node.js (LTS), Git, and either the Android Studio emulator or an Android phone with an Expo Go version that supports SDK 58.

1. Clone the repo and install the packages:
   ```bash
   git clone https://github.com/aqarda/quadstack-weather-forecast-app.git
   cd quadstack-weather-forecast-app
   npm install
   ```
2. Create a file called `.env.local` next to `package.json` with the team's Supabase project URL and publishable key:
   ```
   EXPO_PUBLIC_SUPABASE_URL=[project URL]
   EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=[publishable key]
   ```
   Weather, search and GPS work without this file. Only signing in and saving cities need it.
3. Start Expo:
   ```bash
   npx expo start
   ```
   With the emulator open, press `a` to open the app in Expo Go. On a phone, scan the QR code with Expo Go.

## Changes from our plan

- **Expo SDK 57 to 58:** we upgraded during development to stay on the current Expo release.
- **Expo Router instead of React Navigation:** our first architecture plan listed the React Navigation packages. We switched to Expo Router, which came with the Expo project and builds the same tabs and stacks from files in `src/app`.
- **Added screens:** a Check Your Email screen after registering, since Supabase asks new users to confirm their email, and a Choose a City screen on Home for when location access is off.
- **Device storage:** we planned to keep everything in AsyncStorage. The last selected city still is, but the °C/°F preference and the sign-in session are stored with expo-sqlite.
- **Location services switch:** Settings has a switch to stop using GPS, which wasn't in the original flows.

## Attributions

- Weather and city search data: [Open-Meteo.com](https://open-meteo.com), licensed under CC BY 4.0. The app shows "Weather data by Open-Meteo.com" on Home and About.
- Icons and the SkyCast logo: Ionicons by Ionic, MIT License (see `assets/IONICONS-LICENSE.txt`).
- Built with Expo and Supabase.

## AI use

How each member used AI tools is logged in [docs/AI-USAGE.md](docs/AI-USAGE.md).

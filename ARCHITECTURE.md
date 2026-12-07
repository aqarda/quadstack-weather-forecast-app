Development framework:

- React Native
- Expo SDK 57
- TypeScript
  Description:

We are building SkyCast with React Native and Expo. Our group chose React Native because we can use the JavaScript skills we learned in our Web Development courses to build an Android app. We also considered Flutter, which would have meant learning Dart. TypeScript helps us catch mistakes while we write our code. For example, it can flag a city name passed to a weather request that expects a numeric latitude.

Project dependencies:
Area What we use
Navigation expo-router, react-native-screens and react-native-safe-area-context
Icons Ionicons SVGs displayed with expo-image
Styling React Native’s StyleSheet and our shared theme in src/theme/index.ts
Location expo-location for foreground permission and the phone’s coordinates
Backend @supabase/supabase-js for accounts and saved cities
Device storage @react-native-async-storage/async-storage for the last city. Preferences and sessions use localStorage through expo-sqlite on phones and browser storage on the web.
Weather and search Open-Meteo Forecast and Geocoding APIs, called with fetch

Description:

When someone searches for a city, the Geocoding API returns matching places with their regions, countries and coordinates. When they choose a result, we send its coordinates to the Forecast API. We credit Open-Meteo on Home and About. Our shared buttons, dialogs and message bars live in src/components/ and use the colours and text styles from Figma in light and dark mode.

Target Devices:

- Android phones in portrait mode
- Android Studio emulator, a phone running a compatible version of Expo Go, and a web preview for development
  Description:

Our course target is Android. We set the orientation in app.json. The web preview helps us check screens during development. We plan to test all four flows on an Android phone before we submit the APK.

Navigation strategy: Tabbed and Stacked navigation
Tab What the user can do
Home See current conditions, the next 24 hours and a seven-day forecast. Pull down to refresh or retry after a connection error.
Locations Search for a city, save it, or tap a saved city to open its forecast on Home.
Settings Change °C/°F, manage location access, sign in or register, and open Account or About.

Description:

Expo Router builds our screens from files in src/app/. The bottom tabs are defined in src/app/(tabs)/\_layout.tsx. Each tab has its own stack so a user can open a page and go back. The Settings stack contains Settings, Sign In, Register, Check your email, Account and About.

The root layout in src/app/\_layout.tsx shares the account session, selected city, temperature unit and saved-city actions across the tabs. If someone switches Calgary from °C to °F in Settings, Home requests Calgary’s forecast in Fahrenheit. The current, hourly and daily temperatures all use that choice.

Hardware integrations:

Description:

SkyCast first checks for the last city selected on the device. If it was the phone’s location and location access is on, we try to update it. On a fresh installation, we ask for permission to use the phone’s location. If access is off, permission is denied or GPS fails, we can use the signed-in user’s most recently saved city when one is available. Otherwise, Choose a city lets the user search manually.

Database:

Description:

We store each account’s saved cities in Supabase PostgreSQL. Each row in public.saved_cities contains the user ID, city name, optional region, country, coordinates and the time it was saved. The primary key is (user_id, latitude, longitude). Two people can both save Calgary, and each gets one entry in their own list. Row Level Security checks auth.uid() against user_id. The schema and policies are in supabase/saved_cities.sql. The database permits owners to delete their rows. The remove button on Locations is still pending.

The last selected city, temperature unit and location preference stay on the device. A user can set one phone to Fahrenheit and still see the same saved cities when they sign in on another phone. Forecasts stay in memory and are fetched again when the city or unit changes, or when the user refreshes.

Authentication:

Description:

Guests can search and check the weather. src/state/account.tsx shares the Supabase session through useAccount(). The saved-cities code reads session?.user.id to associate each city with the person who signed in.

When a guest taps Save city, SkyCast remembers the city and opens Sign in to save cities. They can sign in, register or choose Not now. SkyCast opens Check your email when Supabase accepts a registration without starting a session. Supabase handles email delivery. The user follows the confirmation link, returns to SkyCast and taps Go to sign in.

After sign-in, SkyCast saves the original city and returns to the screen where the user started, including the original search results. A network failure shows Can’t connect. If the save fails after sign-in, the message tells the user to tap Save city again. Signing out ends the session on that device and keeps the saved cities in the account.

Supabase setup for our team:

1. Open the shared SkyCast project. In Authentication, enable email/password sign-ups and Confirm email for the verification flow. Set the confirmation landing page under URL Configuration.
2. Each teammate puts EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY in their own .env.local beside package.json, then restarts Expo. The client in src/api/supabase.ts also accepts the legacy EXPO_PUBLIC_SUPABASE_ANON_KEY. Git ignores the local file.
3. For a new database, run supabase/saved_cities.sql in the SQL Editor. If the team already created the table in the dashboard, compare its columns, primary key and policies with the script.
4. Use a confirmed, team-controlled account for the sign-in demo. To test registration with Supabase’s default sender, use a new SkyCast login whose email is already on the Supabase organization’s team. For other addresses, configure custom SMTP in the project. If a confirmation email fails to arrive, check the Auth logs for that sign-up. Supabase email delivery
   AI Features:

Description:

We use Open-Meteo for forecasts and city search. We have no user-facing AI features planned for this phase.

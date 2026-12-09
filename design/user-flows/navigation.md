# SkyCast — Navigation

See `navigation-map.png` for the screen map and `flow-1` to `flow-4` for the user flows.

## Bottom tabs

SkyCast has a bottom tab bar with three tabs. The tab bar is always visible, and the app always opens on the Home tab.

| Tab | What it is for | Screens |
|-----|----------------|---------|
| Home | Weather for the selected city | Home |
| Locations | Find cities and manage saved cities | Locations, City Search, Search Results |
| Settings | Preferences and account | Settings, Account, Sign In, Register, About |

Guests and signed-in users see the same three tabs. We don't hide tabs from guests. Instead, the screens themselves change depending on whether the user is signed in.

## Stacks inside each tab

Each tab has its own stack of screens. Opening a screen puts it on top of the stack, and Back (or the Android back button) closes it.

- **Home:** one screen for now. It still has its own stack, so we can add a detail screen later (for example, a single day's forecast) without changing the structure.
- **Locations:** Locations → City Search → Search Results. Back from Search Results goes to City Search, so the user can change what they typed.
- **Settings:** Settings opens Account, Sign In, Register or About. Account is only for signed-in users, and Sign In and Register are only for guests. Moving between Sign In and Register swaps one screen for the other instead of stacking them.

Switching tabs keeps each tab where the user left it. If someone leaves in the middle of a search and comes back, they are still on Search Results. Tapping the tab they are already on takes them back to that tab's first screen.

## Moving between tabs

Some actions take the user to a different tab:

- **Home → Search another city:** switches to Locations and opens City Search.
- **Search Results → tap a city:** closes the search screens and switches to Home.
- **Locations → tap a saved city:** switches to Home.
- **Guest taps Save:** opens Sign In or Register in the Settings tab. After signing in, the app goes back to Locations and finishes saving the city.
- **Sign out:** returns to the Settings screen as a guest.

## How picking a city updates Home

The app keeps one **selected city**, which is the city shown on Home. It is saved on the device, so it is still there after the app is closed.

Any screen that picks a city (a search result or a saved city) just changes the selected city and switches to the Home tab. Home watches the selected city. When it changes, Home shows a loading state and gets new weather from Open-Meteo. The city is not passed between screens directly, so it stays the same everywhere and survives a restart.

- **Guests** only ever have one selected city. Picking a new one replaces it.
- **Signed-in users** also have a list of saved cities, stored in Supabase. The selected city and the saved list are separate. Removing a saved city doesn't change what Home is showing, and signing out keeps the selected city.

## Guests vs signed-in users

| | Guest | Signed in |
|---|---|---|
| Weather, search, switch city | Yes | Yes |
| Save and remove cities | No: tapping Save shows a sign-in prompt | Yes, synced with Supabase |
| Settings shows | Sign In and Register | Account (email and Sign Out) |
| Temperature unit (°C / °F) | Saved on the device | Saved on the device |

## Why we chose this

The three tabs match the three main parts of the app from our architecture plan, so each one is always one tap away. Using stacks inside the tabs keeps extra screens (search, sign in, about) out of the tab bar, and Back behaves the way users expect. Keeping the selected city in one shared place means Home always shows the right city, no matter which screen picked it.

For implementation, this maps to Expo Router: a tab layout with three tabs and a stack layout inside each tab.

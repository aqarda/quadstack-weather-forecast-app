# SkyCast — Design Standards (Phase 3 update)

Team QuadStack · CPRG 303 group project

This updates our Phase 2 Design Standards to match the app as it was built in Phase 3. The values come from `src/theme/index.ts` and the shared components in `src/components`. When the code and this document disagree, fix one of them so they match.

## 1. Colours

Use only these colours, through `useThemeColors()`. No hex codes in screen files.

| Role | Theme name | Light | Dark |
|---|---|---|---|
| Screen background | `background` | #F1F5FA | #101C2D |
| Cards and text fields | `surface` | #FFFFFF | #1D3047 |
| Main text | `text` | #152A43 | #F4F7FC |
| Secondary text | `textSecondary` | #465971 | #BAC9DB |
| Main button, links, focus | `primary` | #174EA6 | #A8C7FF |
| Text on main button | `onPrimary` | #FFFFFF | #102747 |
| Text field border | `border` | #718198 | #93A6BF |
| Error | `error` | #A32626 | #FFB4AB |
| Warning | `warning` | #794600 | #FFD166 |


## 2. Light and dark mode

- The app follows the phone's light or dark setting.
- The navigation theme uses the palette above, so screens never flash white between transitions in dark mode.
- The status bar icons switch automatically (dark icons in light mode, light icons in dark mode).
- The splash screen uses the background colour for each mode.

## 3. Typography

Roboto, Android's system font (no custom font is loaded). Sizes are in sp. Use the `typography` styles; no one-off font sizes.

| Figma text style | Theme name | Size / line height | Weight | Used for |
|---|---|---|---|---|
| Current temperature | `currentTemp` | 48 / 56 | Bold | The big temperature on Home |
| Screen title | `screenTitle` | 24 / 32 | Bold | Screen headers, the city name on Home |
| Section heading | `sectionHeading` | 20 / 28 | Medium | "Next 24 Hours", "7-day forecast" |
| Body | `body` | 16 / 24 | Regular | Messages, typed text |
| Button and row label | `label` | 16 / 24 | Medium | Buttons, list rows, state titles |
| Caption | `caption` | 12 / 16 | Medium | Field labels, hints, result counts, tab labels, the Open-Meteo credit |

## 4. Spacing, corners and touch size

| Token | Value | Use |
|---|---|---|
| `spacing.tight` | 4 dp | Closely related items |
| `spacing.iconGap` | 8 dp | Between an icon and its label |
| `spacing.control` | 12 dp | Padding inside buttons and fields |
| `spacing.edge` | 16 dp | Screen margins, padding inside cards |
| `spacing.section` | 24 dp | Between sections |
| `radius.control` | 8 dp | Buttons and text fields |
| `radius.card` | 16 dp | Cards, dialogs |
| `minTouch` | 48 dp | Minimum size of anything tappable |

Buttons use the 8 dp corners from the Components page, not the fully rounded buttons drawn in some frames.

## 5. Icons

- **Library:** Ionicons only (MIT licence, `assets/IONICONS-LICENSE.txt`), stored as SVG files and drawn with the `Icon` component.
- **Sizes:** 24 dp by default, 48 dp for the large icon in loading, error and empty states.
- **Style:** outline icons. Filled versions are used only for the large error icon (`alert-circle`) and for an already-saved city (`bookmark`).
- **Folders:** `assets/interface` (interface icons), `assets/weather` (weather conditions), `assets/brand` (SkyCast mark).
- **Added in Phase 3:** `close-outline` (clear the search field), `cloud-offline-outline` (no internet), filled `alert-circle`, filled `bookmark`, plus `eye`, `eye-off` and `mail` for the account screens.
- **No internet** uses `cloud-offline-outline`, because Ionicons has no crossed-out globe like the one in the Phase 2 frames.

## 6. Components

### Bottom tab bar
- Home, Locations and Settings, always visible, the same for guests and signed-in users.
- 65 dp tall plus the phone's bottom safe area, on the Cards colour.
- Selected tab: a 32 × 3 dp line in Main button colour above the icon, icon and label in Main button colour, label in Caption **Bold**.
- Other tabs: icon and label in Secondary text, label in Caption.
- Tapping the tab you're on returns to that tab's first screen.

### Screen header (stacked screens)
- Back arrow (`return-up-back-outline`, 48 dp touch area) and the title in Screen title, with a divider underneath.
- Android's back button and gesture do the same as the back arrow.

### Primary button
- Main button background, label in Button and row label on the on-button colour.
- At least 48 dp tall, 24 dp side padding, 8 dp corners. Optional icon 8 dp before the label.
- Busy state: a spinner replaces the icon, the label changes (for example "Getting location..."), and taps are ignored.

### Text button (link)
- Label in Button and row label, Main button colour, 48 dp touch height. Used under a primary button, for example "Turn on location" or "Change City".

### City search field
- Label inside the box ("City Name") in Caption.
- Border: 1 dp Text field border; 2 dp Main button colour while typing; 2 dp Error on an error.
- Hint or error under the field in Caption (Secondary text, or Error).
- A clear (×) button appears once something is typed.

### Search result row
- Location pin, city name in Button and row label, region and country underneath in Caption, Secondary text (for example "Ontario, Canada").
- Bookmark on the right: outline when not saved, filled when saved.

### Loading, error and empty states
- Large 48 dp icon (Error colour for problems, Main button colour otherwise), title in Button and row label, message in Body with Secondary text, then the primary button 16 dp below and an optional text button.
- Centred on the screen, or inside a card for empty lists.
- **Loading:** Search shows "Searching..." in Caption above a spinner card; Home shows plain blocks in the Cards colour; app start-up shows the SkyCast mark above the same blocks.
- **Messages and dialogs:** a message bar on the Cards colour with a border appears at the bottom; dialogs are a Cards-colour card with 16 dp corners over the backdrop.

### Open-Meteo credit
"Weather data by Open-Meteo.com" in Caption, Secondary text, wherever weather data shows. Open-Meteo's licence requires it.

## 7. States added in Phase 3

These states exist in the app but were not drawn in the Phase 2 frames. They follow the state layout in section 6.

| State | Where | Title / message | Action |
|---|---|---|---|
| Search unavailable | Search Results | "Search unavailable" / "SkyCast couldn't search for cities right now. Try it again in a moment." | Try it again |
| Location not found | Home (Choose a City) | "Choose a City" / "We couldn't find your location. Search for a city to see its weather." | Search for a city · Try location again |
| Already saved | Search Results | Filled bookmark on the row | — |
| Start-up loading | Home | SkyCast mark with loading blocks while the app picks the city | — |

## 8. Deliberate differences from the Phase 2 frames

1. Text uses the six text styles above instead of one-off sizes.
2. Roboto everywhere (the tab labels were Inter in Figma).
3. Ionicons for every icon, including `cloud-offline-outline` for no internet.
4. Every tappable item is at least 48 dp.
5. Buttons use 8 dp corners.
6. The Open-Meteo credit is shown, though no frame includes it.
7. Flow-only paths (start-up order, Cancel/Back on search, tapping a result returns to Home) are built from the user flows, not from frames.

/**
 * These functions turn the forecast numbers into the text we show on screen, matching our Figma mockups.
 * Open Meteo already gives us times in the citys local time, so we read the numbers
 * straight from the text. If we used Date, it would switch them to the phones time zone.
 */

/** Shows a temperature like "-3". We round to a whole degree like the mockups. */
export function formatTemperature(value: number) {
  // Math.round(-0.4) gives -0, so we change it to a normal 0.
  return `${Math.round(value) || 0}°`;
}

/** Shows wind like "18 km/h NW". */
export function formatWind(speed: number, direction: number) {
  return `${Math.round(speed)} km/h ${compassDirection(direction)}`;
}

/** Shows humidity like "78%". */
export function formatHumidity(value: number) {
  return `${Math.round(value)}%`;
}

const COMPASS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];

/** Turns wind degrees into a compass direction, for example 213 becomes "SW". */
export function compassDirection(degrees: number) {
  const index = Math.round((((degrees % 360) + 360) % 360) / 45) % COMPASS.length;
  return COMPASS[index];
}

// Splits a time like "2026-12-01T14:15" into the parts we need for a 12 hour clock.
function clock(time: string) {
  const hour = Number(time.slice(11, 13));
  return { hour12: hour % 12 || 12, minutes: time.slice(14, 16), period: hour < 12 ? "AM" : "PM" };
}

/** For the hourly forecast: "2026-12-01T13:00" becomes "1 PM". */
export function formatHour(time: string) {
  const { hour12, period } = clock(time);
  return `${hour12} ${period}`;
}

/** For the "Updated" time: "2026-12-01T14:15" becomes "2:15 PM". */
export function formatClockTime(time: string) {
  const { hour12, minutes, period } = clock(time);
  return `${hour12}:${minutes} ${period}`;
}

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const WEEKDAYS_LONG = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

// Works out the day of the week. We use UTC so the phones time zone cant move the date.
function weekday(date: string) {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day)).getUTCDay();
}

/** For the 7 day forecast: "2026-12-02" becomes "Wed". The first row shows "Today". */
export function formatDay(date: string, index: number) {
  return index === 0 ? "Today" : WEEKDAYS[weekday(date)];
}

/** The full day name, like "Wednesday", so screen readers say the whole word instead of "Wed". */
export function formatDayLong(date: string, index: number) {
  return index === 0 ? "Today" : WEEKDAYS_LONG[weekday(date)];
}

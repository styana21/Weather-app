# Weather App

This is a simple static weather app that uses OpenWeatherMap API.

## Files
- `weather-app.html` — Main page
- `weather-app.js` — JavaScript logic (fetches weather and updates UI)

## Setup
1. Get OpenWeatherMap API key: https://openweathermap.org/api
2. Open `weather-app.js` and set:
   - `const apiKey = 'YOUR_OPENWEATHERMAP_API_KEY';`
3. Save.

## Run
- Open `weather-app.html` in your browser (double-click or right click > Open with Browser extension).
- Enter a city and click `Get Weather`.

## Troubleshooting
- If the app fails with `401`, API key is missing/invalid.
- If your editor still shows blank, reload VS Code window (`Ctrl+Shift+P`, then `Developer: Reload Window`) and reopen the file.
- Check DevTools console for network errors (CORS/auth) in browser.

## Alternative files
- Also available: `Weather.html` and `weather.js`.
- If these are empty in editor due stale state, use `weather-app.html`/`weather-app.js` instead.

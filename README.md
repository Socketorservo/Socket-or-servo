# Socket or Servo

Plug-in hybrid calculator: charge or use the engine?

- `index.html` is the app (GitHub Pages serves it).
- `.github/workflows/daily-prices.yml` downloads Victorian fuel prices every day.
- `scripts/fetch-prices.mjs` does the download and writes `prices.json`.
- The consumer ID is stored as the repository secret `FUEL_CONSUMER_ID`. Never put it in a file.

Fuel prices: Servo Saver Public API, Service Victoria (CC BY 4.0), 24 hours delayed.

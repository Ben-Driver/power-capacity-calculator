# Power Capacity Calculator

A responsive data center power capacity calculator built with Vue 2. Enter basic
rack, server, and facility parameters and it live-computes power draw, cooling
load, total facility power, and maximum rack capacity.

**[Live demo](https://ben-driver.github.io/personal/#top)**

<!-- Add a screenshot once you have one: ![Power Capacity Calculator](docs/screenshot.png) -->

## What it does

Given a facility's rack layout and power specs, the calculator estimates:

- **Power draw per server** — amps and kW, from power supply wattage and voltage
- **Power draw per rack** — kW per rack based on servers per rack
- **Cooling load per rack** — BTUs, plus sensible and nominal tons of air
  (using a configurable production load / de-rating percentage)
- **Facility totals** — total kilowatts and watts per square foot
- **Maximum rack count** — how many racks a given floor space can support at
  a chosen layout pitch (7 or 8 ft)

All values update live as inputs change, with input validation on the
production load field (must be between 50% and 100%).

## Tech stack

- **Vue 2** (Options API, single-file component) — the entire app lives in
  [`src/components/Calculator.vue`](src/components/Calculator.vue)
- **Laravel Mix** (webpack 4) for bundling into a single static file
- No backend — a self-contained, embeddable front-end widget with a dark,
  responsive UI

## Running locally

```bash
npm install
npm run prod    # builds the production bundle to dist/app.js
npm run serve   # serves index.html at http://127.0.0.1:8080
```

Other available scripts: `npm run dev` (development build), `npm run watch`
(rebuild on file change).

## Project structure

```
├── index.html                    # host page, loads the compiled bundle
├── src/
│   ├── app.js                    # entry point, mounts the Vue app
│   └── components/
│       └── Calculator.vue        # the calculator: template, logic, styles
├── dist/app.js                   # compiled production bundle
└── webpack.mix.js                # Laravel Mix build config
```

## License

MIT — see [LICENSE](LICENSE).

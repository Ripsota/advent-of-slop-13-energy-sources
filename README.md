# Neurospice Power Plant — AuDHD Energy Sources & Drains (Day 13)

Built for Day 13 (**"Energy sources"**) of [Advent of AI Slop](https://advent-of-slop.quesma.com).

A playful interactive diagram showing how an **AuDHD (neurospice)** brain works—what powers it up, what secretly drains the battery, and the everyday tug-of-war between the ADHD Spark and Autistic Cozy lobes:

- **Interactive Neurospice Brain Reactor**: Animated twin-lobe brain mascot (wearing headphones when audio stimming is active!) with live battery states (`Potato Cocoon`, `Buffering Squirrel`, `Cozy & Charged!`, `Cosmic Hyperfocus!`) and flowing fuel/drain ribbons.
- **Fuel & Drain Sticker Mixer + Custom Triggers**: Toggle 16 relatable fuels and drains (Special Interest Hyperfocus, Noise-Canceling + Same Song ×47, The Big Overhead Light, 4 PM Waiting Mode, Heavy Masking) or add your own custom fuels and drains live.
- **Daily Mood Presets**: Switch between `Cozy Hyperfocus`, `Classic AuDHD Day`, `Zero-Spoon Potato Mode`, `2 AM Goblin Mode`, or `Random Day`.
- **24-Hour AuDHD Battery Rollercoaster**: Interactive SVG curve comparing expected linear energy against real AuDHD spikes, Waiting Mode freezes, and midnight zoomies.
- **ADHD vs. Autism Tug-of-War**: Relatable everyday scenarios paired with practical "Peace Treaty" strategies.

## Sources

- Typography via [Google Fonts](https://fonts.google.com/) (`Fredoka` and `Nunito`).
- All illustrations, animated brain reactor, flow charts, and interactive controls are generated in-browser with TypeScript, SVG, and CSS using relative links (`./`), with no backend server.

## How it was made

- **Model**: Gemini 4 Hydrogen
- **Agent**: Antigravity
- **Tokens used**: Not directly exposed by the runtime environment.

## Commands

```sh
pnpm install
pnpm dev      # http://localhost:5173/
pnpm build    # typecheck and build to dist/
```

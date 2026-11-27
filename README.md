# system-design-presentation

An animated HTML presentation: **When Systems Fail: 3 patterns that limit the blast radius**.

It explains three resilience patterns using one example shop, QuickCart:

1. **Canary changes**: try a new release on a few users first.
2. **Circuit breaker**: stop calling a broken service, and give customers a useful answer instead.
3. **Progressive traffic restoration**: after an outage, bring traffic back with a dial, not a switch.

## How to open it

1. Download or clone this repository.
2. Double-click `index.html` to open the slides in a browser (an internet connection is needed for fonts and styling).
3. Double-click `script.html` for the presenter script.

## Keys

| Key | Action |
|---|---|
| `→` / Space | Next step |
| `←` | Back |
| `F` | Fullscreen |
| `N` | Show presenter notes |
| `O` | Slide overview |
| `R` | Replay the current slide |

## Files

- `index.html`: the presentation
- `script.html`: the presenter script
- `slides/`: one file per slide (`slides/_unused/` holds slides that were removed)
- `engine.js`, `styles.css`, `notes.js`: shared code, styling and script text

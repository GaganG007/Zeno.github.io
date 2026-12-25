# ZENO ORBITAL — Design System

**Release:** 1.5.0  
**Visual universe:** realistic space exploration  
**Design identity:** ORBITAL  
**Product principle:** a calm, high-precision personal operating system inspired by spacecraft instrumentation and real orbital environments.

## 1. Brand foundation

ZENO ORBITAL is not a space game, sci-fi dashboard or decorative galaxy wallpaper. It is a focused productivity workspace with the visual discipline of a spacecraft: clear hierarchy, legible status, purposeful motion and carefully controlled atmosphere.

**Brand attributes:** precise, composed, exploratory, technical, premium, dependable.

**Voice:** concise operational language. Use terms such as Mission, Flight plan, Telemetry, Mission log and Debrief only where they clarify an existing feature. Do not obscure familiar actions such as Add task, Save, Edit or Delete.

## 2. Colour tokens

### Dark — Deep Orbit (primary)
| Token | Value | Use |
|---|---|---|
| Space | #07101D | Main app background |
| Command navy | #0B1A2B | Side rail and deep surfaces |
| Panel | #10243A | Panels and cards |
| Raised panel | #142A41 | Inputs, raised surfaces |
| Stellar steel | #29445F | Secondary borders and details |
| Starlight | #EDF6FF | Primary text |
| Telemetry blue | #86D9FF | Primary action and status |
| Nebula violet | #A2B0FF | Secondary data accent |
| Muted | #A3B6CA | Supporting copy |

### Light — Lunar Station
| Token | Value | Use |
|---|---|---|
| Lunar background | #E9F0F6 | Main app background |
| Frosted white | #F4F8FC | Side rail |
| White panel | #FFFFFF | Cards and dialogs |
| Deep ink | #17283A | Primary text |
| Slate | #536B82 | Supporting text |
| Orbit blue | #247DA8 | Primary accent |

Light and dark are intentionally art-directed. Light mode represents a bright lunar station, not a simple inversion of dark mode.

## 3. Typography

- UI family: existing system sans-serif stack for reliable local rendering.
- Numeric and telemetry labels: existing monospace stack.
- Page titles: bold, tight tracking, restrained editorial scale.
- Eyebrows: 8–10 px, uppercase, increased tracking.
- Body copy: maintain the current application scale and prioritize legibility over density.
- Never use sci-fi display fonts for task names, controls or data.

## 4. Shape, spacing and materials

- Cards: 16–18 px radius; primary hero: 22 px.
- Controls: 10–12 px radius; chips: fully rounded only when they represent compact status.
- Borders: cool, low-contrast blue-grey; increase contrast on hover and focus.
- Surfaces: deep navy glass in dark mode; frosted white in light mode.
- Shadows: broad and soft, with no excessive neon bloom.
- Glass blur is reserved for shell and major surfaces; text areas and dense content remain crisp.
- Preserve the existing responsive grid and page geometry unless a later screen-specific redesign explicitly changes it.

## 5. Iconography

Use a single 24 px line-icon system:
- 1.5–1.7 px stroke.
- Rounded caps and joins.
- No mixed emoji, filled icon packs or decorative glyph substitutions.
- Concept mapping: Home/orbit, Projects/node constellation, Planner/calendar, Focus/target, Insights/telemetry, Notes/mission log, Journey/orbital path, Activity/signal, Review/debrief.
- Keep familiar labels visible; icons supplement rather than replace words.

## 6. Motion language

Motion should communicate position, state or completion.

- Page entry: 380 ms, subtle 9 px lift and fade.
- Card pointer response: maximum 2.8 degrees, pointer devices only.
- Planet drift: 10 s slow float; orbital ring movement should remain extremely slow.
- Task completion: one restrained 500 ms confirmation pulse.
- Controls: 180–240 ms transitions.
- Avoid constant parallax across the whole document, large scroll hijacks, elastic bouncing, confetti and animated backgrounds that compete with work.
- Respect prefers-reduced-motion; remove canvas animation, transforms and non-essential transitions.
- Pause the starfield while the document is hidden.

## 7. Signature visual

The Home hero uses a restrained Earth-in-low-orbit composition: blue atmospheric rim, subdued land/cloud detail, two orbital tracks and a small spacecraft-style telemetry label. It is a CSS 3D illustration with pointer parallax, not a remote video or heavy WebGL dependency.

Focus uses concentric timer rings as a visual metaphor for an instrument dial. Project milestones and workflow markers borrow the same orbit/telemetry vocabulary without changing their underlying data model.

## 8. Component rules

- Navigation: transparent rail, active item gets an understated illuminated edge and readable label.
- Buttons: one cool-blue primary action per hierarchy; secondary controls stay quiet.
- Inputs: opaque enough for contrast, with blue focus ring.
- Tasks: clear high-contrast labels; completion remains recognisable without colour alone.
- Progress: cool-blue telemetry fill with visible track.
- Calendar: subtle scheduled markers; selected date uses the accent with dark text.
- Charts: blue data line, muted grid, readable axis labels.
- Dialogs: dark command surfaces in dark mode, frosted light surfaces in light mode.
- Empty states: future illustrations should show spacecraft, planetary surfaces or mission instruments; never generic blobs/gradients.

## 9. Accessibility and performance

- Maintain visible focus-visible states and text contrast.
- All interactive controls keep existing labels and accessible names.
- Do not rely on colour alone for task status or priority.
- Use CSS 3D for the hero and card response; use a capped 2D canvas starfield for ambience.
- No remote font, remote image, WebGL library or third-party runtime dependency is required.
- Cap device pixel ratio at 1.35 and keep the star count below 115.
- Keep all existing data persistence, IndexedDB identity, backup formats, service-worker update gate and task/project logic unchanged.

## 10. Non-goals

- No game mechanics, XP economy, spaceship inventory or gamified fake telemetry.
- No full-screen animated galaxy behind dense content.
- No decorative animation on every component.
- No changes to the data schema, database name, object stores, user backups or project workflow in this visual release.

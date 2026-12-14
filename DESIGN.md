# DESIGN.md
Dark-mode football dashboard inspired by Homarr's customizable widget board, with FootScore's own name, logo, colours and football data.

## Look
Minimal, technical, dark dashboard of rounded widget tiles (`rounded-2xl`) on a 12-column responsive grid, thin borders, and monospace numbers.

## Colours
| Token | Value |
|---|---|
| background | #09090B |
| surface | #121216 |
| border | #26262D |
| text | #F4F4F5 |
| muted text | #A1A1AA |
| accent (pitch green) | #22C55E |
| live | #EF4444 |

## Type
Inter for text. JetBrains Mono for scores, minutes, kickoff times, and table numbers.

## Layout
- Slim Header: FootScore logo left; right side has Search (`Ctrl/Cmd+K`) and `Edit` toggle (plus `+ Add widget`, `Reset layout`, and `Done` when in Edit mode). No login.
- Board (`/`): 12-column responsive grid of rounded widget tiles saved in `localStorage`.
- Widgets: Live matches, Upcoming, Results, League table, Top scorers, Top assists, League shortcuts.
- Edit mode: drag to reorder, corner handle to resize width/height, add/remove widgets, and `Reset layout`.
- Every widget has loading, empty, error, and `Last updated` states (with >5m stale warning).
- Search dialog opens with `Ctrl/Cmd+K`, closes with `Esc`.

## Match row
Time or minute | home team | score | away team. A red dot plus the word `LIVE` when in play (never colour alone).

## Motion
Short fades (150-250 ms). A goal briefly highlights the score. Respect `prefers-reduced-motion`.

## Mobile
Works from 360 px wide, no sideways page scroll. Widgets stack into 1 column on phones. Tables hide less important columns first. Tap targets at least 44 px.

# Design System: functions.codes

Tokens live in `app/globals.css`. This file says how to use them.

## Direction

- **Product.** 31 small file, image and text tools that run in the browser, for students, teachers and office workers in Thailand.
- **Character.** Handy, exact, a little deadpan.
- **World.** A cutting mat on a work desk.
- **Moment.** The home page mat: real results of the tools lying on it, each one a link to its tool. The rest of the site stays quiet.
- **Signature.** The `.ruler` scale. It appears on the home mat and under each tool title, nowhere else.

## Colour

- Surfaces are near-neutral (`page`, `surface`, `surface-2`, `surface-3`). People judge photos and colours on them, so they must not be tinted.
- Mat green (`accent`) is the only accent: primary actions, selection, links, focus. Text on it is white. `accent-soft` is for hover and drop targets.
- `print` yellow is for focus rings on the mat and text selection only.
- Status colours are `danger`, `success` and `warn`, each with `-soft` and `-line`. No raw hex in components, except colours the user edits or exports.
- Text roles: `ink-2` headings and values, `ink` body, `ink-3` secondary, `ink-4` icons and placeholders. All reach 4.5:1 on the surfaces they sit on.

## Type

- Page and section headings: Pridi 500, the only weight loaded. Headings inside a card: Sarabun 600 (`font-sans font-semibold`). Everything else: Sarabun. Both draw Thai and Latin together. JetBrains Mono is for code and values, never labels.
- No negative letter spacing: it breaks Thai. Thai headings need a line height of at least 1.35.
- Sentence case labels, nothing under 12px.

## Shape and motion

- Radius: controls 8px, cards 10px, drop zones 14px. Only real circles are round.
- Shadows only on things that float.
- Hover changes colour. Nothing loops, scales or follows the scroll. A spinner is allowed while work is running.
- The focus ring is global and unlayered. Do not add `focus:ring-*`.

## Don't

- Themes that rename the interface (floors, rooms, concierge).
- Icon tiles, eyebrow labels, status dots or emoji as decoration.
- Purple gradients, glows, glass, navy with amber, cream paper with orange.

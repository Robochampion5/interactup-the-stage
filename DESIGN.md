---
name: InteractUp
description: The Stage. A warm dark theatre lit by one tungsten lamp, where the site is a stage you can use.
colors:
  stage-ink: "#0f0c0a"
  wing: "#1c1714"
  rigging: "#3b322b"
  rigging-hover: "#5a4d43"
  dust: "#a89c8f"
  houselight: "#f4ece1"
  tungsten: "#ffb23f"
  tungsten-hi: "#ffc66e"
  held-amber: "#8a5a18"
typography:
  display:
    fontFamily: "Big Shoulders Display Variable, Arial Narrow, sans-serif"
    fontSize: "clamp(3.25rem, 8vw, 6rem)"
    fontWeight: 800
    lineHeight: 0.92
    letterSpacing: "-0.01em"
  headline:
    fontFamily: "Big Shoulders Display Variable, Arial Narrow, sans-serif"
    fontSize: "clamp(2.75rem, 5.5vw, 4.5rem)"
    fontWeight: 800
    lineHeight: 0.92
    letterSpacing: "-0.01em"
  numeral:
    fontFamily: "Big Shoulders Display Variable, Arial Narrow, sans-serif"
    fontSize: "1.75rem"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "0em"
    fontFeature: "tnum"
  title:
    fontFamily: "Hanken Grotesk Variable, system-ui, sans-serif"
    fontSize: "1.375rem"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-0.015em"
  lede:
    fontFamily: "Hanken Grotesk Variable, system-ui, sans-serif"
    fontSize: "1.1875rem"
    fontWeight: 400
    lineHeight: 1.5
  body:
    fontFamily: "Hanken Grotesk Variable, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.55
    letterSpacing: "-0.005em"
  label:
    fontFamily: "Hanken Grotesk Variable, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 600
    letterSpacing: "0.01em"
rounded:
  chip: "6px"
  field: "12px"
  panel: "20px"
  pill: "999px"
spacing:
  hair: "4px"
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "20px"
  xl: "24px"
  2xl: "32px"
  page: "clamp(20px, 4vw, 56px)"
  bar: "64px"
components:
  button-primary:
    backgroundColor: "{colors.tungsten}"
    textColor: "{colors.stage-ink}"
    rounded: "{rounded.pill}"
    padding: "0 24px"
    height: "48px"
  button-primary-hover:
    backgroundColor: "{colors.tungsten-hi}"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.houselight}"
    rounded: "{rounded.pill}"
    padding: "0 24px"
    height: "48px"
  chip:
    backgroundColor: "transparent"
    textColor: "{colors.dust}"
    rounded: "{rounded.chip}"
    padding: "0 16px"
    height: "44px"
  chip-selected:
    backgroundColor: "{colors.tungsten}"
    textColor: "{colors.stage-ink}"
  input:
    backgroundColor: "{colors.stage-ink}"
    textColor: "{colors.houselight}"
    rounded: "{rounded.field}"
    padding: "12px 16px"
    height: "48px"
  panel:
    backgroundColor: "{colors.wing}"
    textColor: "{colors.houselight}"
    rounded: "{rounded.panel}"
    padding: "clamp(20px, 3vw, 32px)"
  door:
    backgroundColor: "{colors.wing}"
    textColor: "{colors.houselight}"
    rounded: "{rounded.field}"
    padding: "16px"
  proposal:
    backgroundColor: "{colors.houselight}"
    textColor: "{colors.stage-ink}"
    rounded: "{rounded.field}"
    padding: "24px"
---

# Design System: InteractUp

## Overview

**Creative North Star: "The Stage"**

The site is a dark theatre with one lamp. A warm near-black house, a few tones of stained timber and dust, and a single tungsten light that marks what is live, chosen or next. One fixed WebGL stage sits behind the page; scroll moves the camera from a spotlit microphone through four doorways, up a streak staircase, over a node map and back for a curtain call. The HTML in front is a set of calm working panels: the stage is the one bold place, and the tools stay quiet.

Type is a playbill. A condensed poster face carries every act title in sentence case, each title split into a heavy first line and a lighter Dust second line. Everything else is set in a plain grotesk at reading sizes. Lists are typeset as programme rows divided by hairlines, never as card grids.

The build rejects the NGO default: hero plus stat row, icon-card grids, testimonial walls, neon on slate, and fade-up-on-scroll. Nothing animates on its own; the camera and the pinned titles answer scroll, and UI state moves on one ease curve.

**Key Characteristics:**
- Warm stage-ink ground, never pure black; one tungsten accent and nothing else chromatic in the UI.
- Playbill display headlines with a Dust second line; grotesk for all working text.
- Flat panels in Wing with Rigging hairlines; light, not shadow, makes depth.
- Pills for actions, 20px panels, 12px fields and doors, 6px chips.
- Every 3D beat mirrors a module's state, and a complete static path stands in when WebGL or motion is off.

## Colors

A warm stone-and-timber dark ramp with a single tungsten lamp colour.

### Primary
- **Tungsten** (#ffb23f): the one accent. Primary pill, focus ring, selection, active nav underline, chosen chip, chosen door label, lit streak steps, booth timer, meter fill, city dots and map arcs, list tick marks. In the 3D stage it is the spotlight and glow colour.
- **Tungsten Hi** (#ffc66e): hover state of the primary pill only.
- **Held Amber** (#8a5a18): the paused streak step, striped 4px with Tungsten. Also the 3D "held" step colour. A loss pauses; it never darkens.

### Neutral
- **Stage Ink** (#0f0c0a): page ground, input fields, footer, WebGL clear colour and fog. Text colour on Tungsten and on the Proposal sheet.
- **Wing** (#1c1714): raised panels (at 94% alpha over the stage), doors (90%), the audience select.
- **Rigging** (#3b322b): every hairline and border, inactive act segments, unlit streak steps, meter track, map graticule.
- **Rigging Hover** (#5a4d43): border colour of fields, choices and chips on hover.
- **Dust** (#a89c8f): secondary text, act-title second lines, ledes, labels, programme descriptions.
- **Houselight** (#f4ece1): primary text; the ground of the Proposal sheet, the one light surface.

Ghost borders and hover washes are Houselight at reduced alpha (32% border, 6% wash); the chosen choice uses a 10% Tungsten wash. The 3D stage also uses curtain velvet and warm chrome materials that never appear in the UI.

### Named Rules
**The One Lamp Rule.** Tungsten is the only chromatic colour in the interface, and it always means live, chosen or next. If something is Tungsten and is not interactive or active, it is wrong.

**The Warm Dark Rule.** No pure black and no cool greys. Every neutral is a warm stone; the darkest is Stage Ink.

## Typography

**Display Font:** Big Shoulders Display (variable, self-hosted), fallback Arial Narrow. A condensed playbill and marquee face, always sentence case.
**Text Font:** Hanken Grotesk (variable, self-hosted), fallback system-ui. Plain, warm, legible at small sizes on phones.

### Hierarchy
- **Display** (800, clamp(3.25rem, 8vw, 6rem), line-height 0.92, -0.01em): the hero h1 only.
- **Headline** (800, clamp(2.75rem, 5.5vw, 4.5rem), 0.92, -0.01em): act titles. The second clause is a block span at weight 500 in Dust.
- **Numeral** (800 display, tabular): stats at 1.75rem, scores at 2.25rem, booth timer at 3.5rem in Tungsten, door labels and proposal heads at 1.75rem, city detail heads at 2rem.
- **Title** (600, 1.375rem, 1.2, -0.015em): panel titles and h3.
- **Lede** (400, 1.1875rem, 1.5, max 34rem, Dust): the paragraph under an act title.
- **Body** (400, 1.0625rem, 1.55, -0.005em): all running text; FAQ answers capped at 62ch.
- **Label** (600, 0.8125rem, +0.01em, Dust): form labels, stat terms, dates, act counter. Fine print is 0.875rem Dust.

### Named Rules
**The Playbill Split Rule.** Act titles are two lines: the statement in 800, the answer or qualifier beneath in 500 Dust. The weight change, not a size change, carries the second line.

**The Counted Numbers Rule.** Every timer, score, stat and date uses tabular numerals.

## Layout

One centred container, min(100% - 2 × page gutter, 1320px), with a fluid page gutter (clamp(20px, 4vw, 56px)). A fixed 64px top bar with a 28px act-progress row beneath. Each act pins its title as a sticky full-viewport block anchored to the bottom (130 to 170svh of travel), then the working column scrolls past. From 900px the working column is 35rem and sits right so the 3D subject owns the left; below 900px it is full width and the hero text drops to the lower half of the screen.

Spacing steps are 4, 8, 12, 16, 20, 24 and 32px; stacked panel content uses 24px between siblings, rows use 16px vertical padding. Breakpoints observed: 520, 560, 720 and 900px. Grids are small and local (2-up paths, 2- or 4-up doors, 2- or 4-up scores, 3-up stats, 2fr/1fr/1fr footer).

## Elevation & Depth

The UI is flat. Panels carry no shadow; depth comes from the lit 3D stage behind translucent Wing surfaces, Rigging hairlines and fog. Glow in the scene is additive sprites, not post-processing.

**Shadow Vocabulary:**
- `inset 0 -2px 0 #ffb23f`: the active nav link underline.
- `0 0 0 3px #0f0c0a, 0 0 0 4px rgb(255 178 63 / 0.5)`: the ring that seats a city dot on the map.

### Named Rules
**The Lit, Not Lifted Rule.** Nothing is raised with a drop shadow. Emphasis is light: a Tungsten border, a Tungsten wash, or the spotlight in the scene.

## Shapes

Four radii: pill (999px) for every action, the skip link, the audience select and city name tags; panel (20px) for working panels and the no-3D map frame; field (12px) for inputs, choices, doors and the Proposal sheet; chip (6px) for programme filters. Borders are always 1px. Streak steps are 3px-topped bars, the act bar is 3px segments, the meter is a 6px rounded track. List ticks are 8 × 2px Tungsten dashes; the FAQ chevron is a rotated 2px Dust border corner. No icon glyphs.

## Components

### Buttons
Tungsten pills that read as the lamp you press.
- **Primary:** Tungsten on Stage Ink text, 600 weight, 48px high, 24px side padding, pill. Hover goes to Tungsten Hi and lifts 1px; active scales to 0.98; disabled drops to 45% opacity with no movement.
- **Ghost:** transparent, Houselight text, 1px Houselight border at 32%. Hover adds a 6% Houselight wash and a full Houselight border.
- **Small:** 44px high, 20px padding, 0.9375rem.
- **Text link:** Houselight, underlined at 35% Houselight with a 4px offset; the underline turns Tungsten on hover. Minimum 44px hit area.

### Chips
Programme filters: 44px, 16px padding, 6px radius, Rigging border, Dust text. Hover lifts text to Houselight and the border to Rigging Hover. Pressed (`aria-pressed`) fills Tungsten with Stage Ink text.

### Inputs and choices
Fields are Stage Ink wells inside Wing panels: 48px minimum, 12px by 16px padding, 12px radius, Rigging border, Rigging Hover on hover, placeholder a muted dust. Labels sit above at 0.9375rem 600. Choices are bordered 12px rows with an 18px Tungsten-accented native control; checked choices take a Tungsten border and a 10% Tungsten wash.

### Panels
Wing at 94% over the stage, 1px Rigging border, 20px radius, fluid padding clamp(20px, 3vw, 32px). Title, then Dust subline, then content, then a wrapping action row (12px by 20px gaps).

### Navigation
A fixed bar at 88% Stage Ink with a Rigging hairline. Display wordmark at 1.75rem, Dust links that lift to Houselight, the current act marked by a 2px Tungsten underline. A pill audience select in Wing. Beneath, the act bar: seven 3px segments (Rigging, 45% Tungsten for past, Tungsten for now) and a "Act n of 7 · Name" label. Below 900px the links collapse behind a bordered pill Menu button into a full-width Stage Ink drawer.

### Signature components
- **Programme rows:** typeset lists divided by Rigging hairlines with 16px vertical padding, name in Houselight, one line in Dust. Used for the programme, live-project tracks, FAQ, quiz results and announcements.
- **Doors:** Wing tiles with a 28px display label and a Dust line. Pressed takes a Tungsten border, a warmer fill and a Tungsten label. With 3D on they are projected onto the lit doorways in the scene.
- **Booth:** display topic line, a 3.5rem Tungsten countdown beside a waveform canvas, live transcript, then a four-up display scorecard.
- **Streak ladder:** twelve rising bars; lit is Tungsten, paused is the Held Amber stripe, unlit is Rigging.
- **City markers:** Tungsten dots on a Stage Ink ring with pill name tags; pressed fills the tag Tungsten.
- **Proposal sheet:** the one Houselight surface, a printed brief in Stage Ink with a display heading and a term/definition grid.

## Do's and Don'ts

### Do:
- **Do** keep Tungsten (#ffb23f) as the only chromatic UI colour, reserved for live, chosen and next.
- **Do** set act titles in Big Shoulders Display 800 at line-height 0.92 with the second clause at 500 in Dust (#a89c8f).
- **Do** set lists as hairline-divided programme rows (1px #3b322b, 16px padding).
- **Do** keep every action a pill (999px) at 44px minimum height, 48px for primary.
- **Do** make every 3D beat mirror a module's state, and keep the no-3D path complete with a still render and an SVG map.
- **Do** use tabular numerals for every count, score and date.

### Don't:
- **Don't** use pure black, cool greys or a second accent colour.
- **Don't** add drop shadows to panels or buttons; use a Tungsten border or wash for emphasis.
- **Don't** build icon-card grids, stat rows, testimonial walls or logo walls.
- **Don't** animate anything on a timer or fade sections up on scroll; motion answers scroll or a state change only.
- **Don't** set display type in all caps or tracked wide.
- **Don't** put kickers or eyebrow labels above titles, or icon glyphs beside list items.

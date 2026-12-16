---
name: InteractUp
description: The Stage. A warm dark theatre lit by one tungsten lamp, where the site is a stage you can use.
colors:
  stage-ink: "#0f0c0a"
  wing: "#1c1714"
  rigging: "#3b322b"
  dust: "#a89c8f"
  houselight: "#f4ece1"
  tungsten: "#ffb23f"
  tungsten-hi: "#ffc66e"
typography:
  display: Big Shoulders Display Variable
  marquee: Limelight
  voice: Fraunces Variable italic
  body: Hanken Grotesk Variable
rounded:
  field: "12px"
  card: "18px"
  pill: "999px"
---

# Design System: InteractUp

## Overview

**North star: "The Stage".** A dark theatre with one lamp. A warm near-black house, a few tones of stained timber and dust, and tungsten light that marks what is live, chosen or next. One 3D set sits behind every page.

## Colour

Tungsten (#ffb23f) is the one accent in the interface. Every neutral is warm; there is no pure black and no cool grey. Metal tones (bronze, silver, gold) appear only on the streak staircase, and curtain velvet only in the 3D scene.

## Type

| Face | Job |
|---|---|
| Big Shoulders Display | Headlines and card titles, sentence case |
| Limelight | Wordmark, section titles, big numbers |
| Fraunces italic | Ledes and the second line of a headline |
| Hanken Grotesk | Everything you read or type, including tags, dates and badges |

One size scale: 14px minimum, 16 for controls, 17 for body, then 20, 24, 28 and the display sizes.

## Layout

- From 1024px a collapsible side rail (icons only, or icons with labels); below that a top bar with a full-screen menu.
- Lit bands (warm surface) alternate with the dark stage. No card inside a card.
- Home is one scroll through full-screen sections with the card decks between them.
- Inner pages: a title over the stage, a ribbon of the page's own titles, then card layouts. Immersion sets each chapter's heading beside its content.
- The footer on every page holds the application portal.

## Components

Pill buttons (tungsten primary, outlined secondary), bordered cards with a warm gradient and a cursor-following glow, ticket-style event cards, photo tiles for people and posters, doorway cards projected onto 3D doors, medals for streak levels, an orbit of circle icons (Lucide, one stroke style).

## Motion

- The camera, trapdoor, doors and staircase follow scroll and input.
- Inner pages add two sweeping spotlights and a theme: network, rising sparks, turning rings or sound waves. Cards rise in; figures count up.
- Looping motion stops under reduced motion or the footer's "Turn off motion and 3D", and the content stays complete without it.

## Do and don't

- **Do** keep tungsten for live, chosen and next.
- **Do** keep every action at least 44px tall, with a visible focus ring.
- **Don't** add a second accent, or let decoration carry content.
- **Don't** put team, admin or demerit tools in public markup.

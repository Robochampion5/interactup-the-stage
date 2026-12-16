# Submission: InteractUp, The Stage

Written for: judges and the InteractUp team.

## Problem

InteractUp runs free public-speaking, debate and leadership circles for students. The old site told people what the programme is, but the next step, speaking, meeting a peer or joining a circle, took many clicks and several separate forms. Visitors did not see what happens inside a circle before they signed up.

## Approach

Turn the site into a place you use. Each networking step becomes a small tool that gives a real output on the page: a spoken answer with feedback, a networking card, an intro message, a skill swap, a coffee-chat plan. Visitors leave the page with that output through copy, PNG, calendar or email. Nothing is stored on a server.

The look is a theatre: warm dark stage, one lamp colour, a 3D mic that responds to the booth. The identity stays the same across the home page and the inner pages.

## Decisions by audience

- **Students:** a 30-second booth on the first screen, with typed answers when speech input is unavailable. The result shows pace, filler words and fluency as estimates, and the result card can be downloaded.
- **Professionals and mentors:** a short, honest route to offer time, through the join panels and the networking table. Example profiles show what a match looks like without showing any real person.
- **Builders and founders:** a pitch-readiness check and a skill swap board, each with a clear next step.
- **Colleges and partners:** a chapter request and a partnership brief that produce a ready-to-send message, so the partner does not need to write one.

## 3D and scroll design

- One 3D stage sits behind every page. On the home page, scroll moves the camera through the stage and each section lights its part of the set.
- One animation loop drives Three.js, GSAP and Lenis together, so there is one frame, not three.
- The 3D is optional. Reduced motion, no WebGL or the footer switch "Turn off motion and 3D" show the same content with still images and an SVG map. Every tool works without it.
- On phones the page shows a still first and starts 3D on the first touch or scroll. Rendering pauses when the tab is hidden and is lighter on low-power devices.

## Deployability for InteractUp

- **Content:** all copy, links, example people and rules are in `data/site.json`. Changing a fact means editing that file and rebuilding.
- **Hosting:** static output on Vercel's free tier. Deploys on each push to `main`.
- **No backend:** there is no database, login or server code, so there is nothing to secure or keep running. The forms and WhatsApp buttons send visitors to InteractUp's existing Google Forms and groups.
- **Before going live on InteractUp's own domain:** the team tools (login, member portal, admin and demerit tools) are not in this build and would need real authentication elsewhere. The open items are listed in the [README](../README.md#content-to-confirm).

## Limitations

- Testing was done in headless Chromium and WebKit. It was not run on real phones, with a real microphone, or with a screen reader.
- The speech transcript works only where the browser supports speech recognition. Elsewhere the booth uses typed answers.
- The calendar (.ics) file and gallery video playback were not checked in a real calendar app or on real devices.
- Some copy and the committee benefit wording need review by InteractUp and, for money terms, by legal counsel.
- Performance figures are lab results. There is no real-user data yet.

## Future work

- Connect the forms to InteractUp's own system once it has one, so submissions are stored rather than sent to a chat or form.
- Replace the example profiles with real, consented member profiles when InteractUp has them.
- Add a field test on real phones and a screen-reader pass.
- Move the large gallery videos to a video host so the repository stays small.

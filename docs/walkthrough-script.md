# Walkthrough video script (about 3 min 45 s)

## Before you record

- **Browser.** Use Chrome on desktop at 1440×900 (or full-screen 1080p). Clear the site's storage so it opens on the Student door: DevTools → Application → Clear site data.
- **Mic.** Allow microphone access once beforehand, so the permission prompt doesn't appear on camera. Have a quiet room for the booth.
- **Second tab.** Open the site in Chrome DevTools device mode at 390×844 (iPhone 12/13/14 size), or have a real phone ready for screen mirroring.
- **Scrolling.** Scroll slowly with a trackpad or mouse wheel. The camera is tied to the scroll, so slow scrolling looks cinematic.

| Time | On screen: exactly what to do | Say (roughly) |
|---|---|---|
| **0:00–0:15** | Page loaded at the top. Don't touch anything for 2 seconds, then move the cursor slowly left and right over the stage. | "This is The Stage, my redesign of InteractUp. The whole site is one stage, and your scroll directs the camera. The spotlight follows you." |
| **0:15–0:50** | Click **Give me another topic** once. Click **Start 30s challenge** and speak for about 10 seconds on the topic. Point at the waveform and the rings on the 3D mic. Click **Stop and score**. Hover over the four scores. | "The best feature of the old site was buried. Here it's the hero. You get a random topic and 30 seconds. My voice drives the waveform and the glow on the mic. Then I get pace, filler words, and fluency and relevance estimates. It says plainly they're estimates, and if there's no mic you can type instead." |
| **0:50–1:15** | Scroll slowly down. Let the camera pull back and the curtains part on the four doors. Click **Colleges**. Open the top bar's **I'm a** menu to show it changed, then switch back to **Student**. | "Scrolling pulls the camera back to four doors from InteractUp's work promise: students, professionals, builders and colleges. Picking one rewires the pathway and the top button, and it's remembered next visit." |
| **1:15–1:50** | Scroll to the ladder and let the camera climb. In the simulator, click **Win match** twice, then **Lose match**, then **Win match**. Show the level stay at Bronze 1 after the loss and the feed say "Rank reclaimed". | "Act three is the certificate streak system with the live rules: wins climb from Bronze 2 to Gold 1, and a loss never drops your level. You win it back on the next match. The 3D staircase lights two boards per level." |
| **1:50–2:10** | Scroll a little. In **Find your perfect circle**, answer **Early Stage Founder → Pitching Startups & Raising Venture Funding → Highly consistent**. Show the matched circles with their costs. Click the **Execution & startups** chip. | "Three questions match you to InteractUp's real circles, using the same rule as the live site, each with its real form." |
| **2:10–2:35** | Keep scrolling. The camera lifts over the map and the cities light up one by one. Click **Bengaluru**, then the **Stock Audit** track. | "Act four lifts the camera over India. The cities are the ones the live site names for its pan-India projects, and each track opens in a spotlight. Nodes sit at real latitude and longitude, with no hand-drawn border." |
| **2:35–3:00** | Scroll to the campus act. Open **Request partner chapter details**, then scroll to the immersion **Cohort budget estimator** and drag to 40 students, 4 days. Fill the proposal and click **Continue to WhatsApp**. | "Colleges see the seven chapter benefits, three ways to collaborate, and the whole New Delhi immersion programme. The estimator and the WhatsApp proposal work exactly like the live page." |
| **3:00–3:20** | Scroll to the builders act: **Startup launchpad**, **Mind Nutrients**, then the **application portal**. | "Founders get the launchpad and pitch form, and every live application form sits in one portal." |
| **3:20–3:35** | Scroll to Curtain call. Let the camera return and the house lights come up. Filter the gallery to **Reels & clips**, scroll the committee, open one FAQ. | "Then the camera returns home and the house lights come up: announcements, the impact report, the live gallery, the national core committee, and the FAQ." |
| **3:35–3:45** | Switch to the 390px tab and scroll quickly through the hero and doors. Optionally, click **Turn off 3D** in the footer to show the still version. | "It's built for phones first, and with reduced motion or no WebGL every act still works without 3D. Lighthouse scores 100 across the board. Thanks for watching." |

## Lines to keep handy for questions

- **Stack:** Vite, vanilla JavaScript, Three.js, GSAP ScrollTrigger and Lenis on one render loop. Every number and line of copy lives in one file, `data/site.json`.
- **Honesty:** the old site's contradictory member counts are replaced with words until InteractUp confirms them. The README lists everything to confirm.
- **Security:** the old page shipped its admin and demerit console to every visitor. None of that is in the public page.

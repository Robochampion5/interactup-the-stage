# Walkthrough video script (about 3 min 45 s)

## Before you record

- **Browser.** Use Chrome on desktop at 1440×900 (or full-screen 1080p). Clear the site's storage so it opens on the Student door: DevTools → Application → Clear site data.
- **Mic.** Allow microphone access once beforehand, so the permission prompt doesn't appear on camera. Have a quiet room for the booth.
- **Second tab.** Open the site in Chrome DevTools device mode at 390×844 (iPhone 12/13/14 size), or have a real phone ready for screen mirroring.
- **Scrolling.** Scroll slowly with a trackpad or mouse wheel. The camera is tied to the scroll, so slow scrolling looks cinematic.

| Time | On screen: exactly what to do | Say (roughly) |
|---|---|---|
| **0:00–0:15** | Page loaded at the top. Don't touch anything for 2 seconds, then move the cursor slowly left and right over the stage. | "This is The Stage, my redesign of InteractUp. The whole site is one stage, and your scroll directs the camera. The spotlight follows you." |
| **0:15–0:50** | Click **Give me another topic** once. Click **Start 30 seconds** and speak for about 10 seconds on the topic. Point at the waveform and the rings on the 3D mic. Click **Stop and score**. Hover over the four scores. | "The best feature of the old site was buried. Here it's the hero. You get a random topic and 30 seconds. My voice drives the waveform and the glow on the mic. Then I get pace, filler words, and fluency and relevance estimates. It says plainly they're estimates, and if there's no mic you can type instead." |
| **0:50–1:15** | Scroll slowly down. Let the camera pull back and the curtains part on the four doors. Click **College**. Open the top bar's **I'm a** menu to show it changed, then switch back to **Student**. | "Scrolling pulls the camera back to four doors: student, college, company and founder. Picking one rewires the page: headline, pathways, buttons. It's remembered next visit." |
| **1:15–1:50** | Scroll to the ladder and let the camera climb. In the panel, click **Simulate a win** three times, then **Simulate a loss**, then **Simulate a win**. Show that the streak goes 3, stays 3 (paused), then 4. | "Act three is the streak ladder. Wins light a step. A loss pauses the streak and never resets it. The next win carries on. The 3D stairs and the follow-spot mirror exactly what the panel says." |
| **1:50–2:10** | Scroll a little. In **Find your circle**, answer **Early-stage founder → Build or fund a startup → Every week**. Show the three recommendations. Click the **Execution & startups** chip in The programme. | "Three questions recommend where to start, from InteractUp's 13 real initiatives, which you can filter by category." |
| **2:10–2:35** | Keep scrolling. The camera lifts over the map and the cities light up one by one. Click **Bengaluru**, then **Delhi NCR**. | "Act four lifts the camera over India. Cities light up as you scroll, and each one shows what runs there. I deliberately didn't hand-draw a border: nodes sit at real latitude and longitude." |
| **2:35–3:00** | Scroll to the campus act. Type a college name, pick **Pune**, tick two benefits, click **Write my request**. Point out the new campus node joining Pune in 3D. Click **Copy text**. | "Colleges get a chapter builder instead of a vague 'collab' button. It writes a request they can send, and their campus joins the network." |
| **3:00–3:20** | Scroll to partners. Type a company name, tick **Live project**, choose **Mumbai**, click **Preview my brief**. Scroll to **Startup launchpad** and tick three boxes to show the meter. | "Companies brief a project by need, city and budget band, and get a one-page preview. Founders check pitch readiness, which routes to the real pitch form." |
| **3:20–3:35** | Scroll to Curtain call. Let the camera return and the house lights come up. Open one FAQ. | "Then the camera returns home and the house lights come up: announcements, empty states that invite the first submission, and the FAQ. No fake testimonials, no invented numbers." |
| **3:35–3:45** | Switch to the 390px tab and scroll quickly through the hero and doors. Optionally, click **Turn off 3D** in the footer to show the still version. | "It's built for phones first, and with reduced motion or no WebGL every act still works without 3D. Lighthouse scores 98 to 100 across the board. Thanks for watching." |

## Lines to keep handy for questions

- **Stack:** Vite, vanilla JavaScript, Three.js, GSAP ScrollTrigger and Lenis on one render loop. Every number and line of copy lives in one file, `data/site.json`.
- **Honesty:** the old site's contradictory member counts are replaced with words until InteractUp confirms them. The README lists everything to confirm.
- **Security:** the old page shipped its admin and demerit console to every visitor. None of that is in the public page.

# Tools and AI disclosure

Written for: judges and reviewers who want to know how this was made and what it depends on.

## How AI was used

This project was built with Claude Code, using Claude models. A person directed and reviewed the work:

- Claude wrote most of the code, the layout and style changes, and first drafts of the copy and test scripts.
- Parallel subagents (Claude) took separate, self-contained items in separate git worktrees. Their work was reviewed, conflicts were resolved and the tests were rerun before anything was merged.
- The person set the brief, the content rules (no invented facts, fictional labelled examples, no backend) and the acceptance checks, reviewed each diff, and made the final decisions.
- Claude's code was checked by running the unit tests, the production build, browser checks in Chromium and WebKit, console sweeps and Lighthouse. Results are in [perf.md](perf.md).
- Copy was checked by hand against the content rules. Claims that could not be verified are listed as open items in the [README](../README.md#content-to-confirm).

Claude did not invent member, campus, partner or result figures, testimonials or contact details. Where a fact was unknown, the page says so or hides the item.

## Tools

| Tool | Used for |
|---|---|
| Claude Code (Claude models) | Writing and changing code, copy drafts, reviews and test scripts |
| Claude subagents | Parallel, separate items in separate worktrees |
| impeccable (design skill) | Design review and its automated detector on the built pages |
| design-taste-frontend (design skill) | Layout and component decisions |
| ponytail-review (code review skill) | Review of each batch of changes for bugs, simplicity and tests |
| playwright-cli and Playwright | Screenshots, console sweeps, first-paint filmstrips, interaction tests and live-site checks |
| Lighthouse | Performance, accessibility and SEO scores |
| graphify | A code graph of the project for navigation; not part of the site |
| Vite, Vercel | Building the site and hosting it |

## Libraries and licences

| Package | Version | Licence | Used for |
|---|---|---|---|
| three | 0.187.0 | MIT | 3D stage |
| gsap | 3.15.1 | GSAP Standard "no charge" licence | Scroll and motion timelines |
| lenis | 1.3.30 | MIT | Smooth scrolling |
| lucide-static | 1.92.0 | ISC | Icons (only those used are bundled) |
| qrcode-generator | 2.0.4 | MIT | QR code on the networking card |
| @fontsource-variable/big-shoulders-display | 5.3.1 | OFL-1.1 | Display type |
| @fontsource-variable/fraunces | 5.3.2 | OFL-1.1 | Serif type |
| @fontsource-variable/hanken-grotesk | 5.3.1 | OFL-1.1 | Body type |
| @fontsource/limelight | 5.3.1 | OFL-1.1 | Wordmark |
| vite | 8.4.4 | MIT | Build and dev server |
| playwright | 1.66.0 | Apache-2.0 | Browser checks (not shipped to visitors) |

Each licence was read from the installed package's own `package.json`. The GSAP licence is not an open-source licence, so check it against your own use.

## Content and third-party material

- The InteractUp name, logo, copy, posters and videos belong to InteractUp and are used for the demo only.
- Icons, fonts and libraries are listed above.
- Example people are fictional and labelled "Example profile".

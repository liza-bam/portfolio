# Portfolio — read this first

Sandy Tayts's portfolio site (https://sandy.tayts.com). Only `site/` is published; pushing `main` publishes it.

Printed case studies (BP, EY) and their sources: `site/printed-portfolio/`. The EY online text is the printed text in `site/printed-portfolio/source/ey-case.html`.

## How to work
- Confirm each instruction briefly before acting on it.
- Commit to this local repository after each finished step.
- Publish right away: push to GitHub after each finished change. Sandy gave standing permission on 2026-11-26; do not ask her to say "publish".
- Use the existing site styles, no local formatting. New styles are fine when Sandy asks for a new layout or a bigger, different look; add them to the shared stylesheet, not inline. When you think a new style would work better somewhere, propose it to Sandy first.
- Check the live page in the browser, not only the code.
- Before and after every push, look at the page at all three breakpoints (desktop, tablet, phone): nothing sticks out, everything lines up, even spacing on all sides. Never push without looking.
- Cards and images on this site have square corners. No rounded corners, ever.
- Follow the system already set in the stylesheets: reuse the site's own classes, tokens and patterns. Never fall back on default or generic styles.
- When something is needed from Sandy, ask for one specific action, briefly.
- Titles, headings and captions (site, case drafts, diagrams, anything for this portfolio): plain and descriptive, written for a serious portfolio of a senior specialist. A title says what the section or picture shows. Never a slogan, a catchy phrase, wordplay or a newspaper-style headline (no "One value, one quote", "Probable beats empty", "The loop that makes the map pay"). Check every title you write against this rule before it goes anywhere.

## Number of homes
- Never type the number of Pleasant Street homes. Write `<span data-homes="total">…</span>`: `scripts/homes-count.py` fills it with the live number on every publish and every 6 hours.

## Pleasant Street case (site/pleasant-street.html) — layout rules, this case only for now
- Founder case study structure: Overview, then Context · Pipeline · Design · Outcome · Lessons. Text draft: https://claude.ai/artifact/BigG97wvxPKAqNvXhXBcA1
- The header has no contents menu: only the logo and the close cross (Sandy, 2026-11-29).
- Everything below the header follows the BP case study template (bigoil.html): its sections, full-width text, figure panels under the text, "See more", Lessons cards. No layouts of our own.
- New styles for this go into the shared stylesheet, not inline, scoped to this case until Sandy extends them.
- No repetition anywhere: no caption, figure title or text inside an image may repeat the text next to it. The approved draft is the only source of case text.
- Every section and every diagram opens with a short lead: what it is and why it is here, so the case reads as one story. Professional portfolio tone, no jargon, no headline style.
- Diagrams are exported from Claude Design (the canvas export), never screenshots. Large diagrams run full width under their text; a short text with its diagram may sit in two columns on large screens only.
- Short lists of results use the template's result cards (rc7), not a lone bullet list.
- Key statements (a challenge, a serious conclusion) use the callout style `p.case-callout`: large text with an accent line on the left.

## HARD RULES from Sandy (every thread, every project, always)

1. Do not explain yourself unless she asks.
2. Do not do anything you were not asked to do. A question is not a request to act.
3. No nudges (reminders, follow-ups, "still waiting on…") until she asks for them.
4. When asked, do the job in full.
5. No excuses, none at all. Never "sorry, I forgot". Do not forget.
6. When asked a question, answer exactly that question, not what you think you should be answering.
7. When you finish answering, stop. No empty cycles.

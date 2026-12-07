# Expert review by AI (not a user test)

**Reviewer:** Claude (Anthropic), acting as an experienced web developer and UX reviewer.
**Date:** 4 December 2026
**Version reviewed:** live demo https://mariaglo7.github.io/QuoteDesk/ in a fresh browser profile, desktop (about 800 px wide) and mobile (375 x 812).

> This is an expert review done by an AI tool. It is **not** a user test and it does not replace P1 and P2. No results here are invented user feedback. It is reported separately so the user test results in `05-results.md` stay real data only.

## Method

1. Walk through the main tasks of a new creative freelancer (here a photographer, so the generic setup is tested, not Maria's own designer setup).
2. Judge each problem against Nielsen's 10 usability heuristics.
3. Rate severity: 0 not a problem, 1 cosmetic, 2 minor, 3 major, 4 blocks the task.
4. Check basic accessibility: labels, contrast, language, small screens, touch targets.
5. Read the browser console for errors.

Claude features were not tested (no API key in the demo), so the app ran in template mode.

## Tasks walked through

| Task | Result | Notes |
|---|---|---|
| A. First visit | Done | Intro plays once (about 8 s) with a Skip button, and not again after a reload |
| B. Profile and profession | Done | Business name shows in the top bar at once; settings survive a reload |
| C. Enter 1 price and a market range | Done | Price 300, market 200 to 450 |
| D. Add a new service | Done with error | Console error, the new service stays closed and the page jumps away (finding 1) |
| E. Quote for a sample cafe enquiry | Done | Local business x1.2 and rush +25%: 300 x 1.2 x 1.25 = £450, correct; "within market" badge shown |
| F. Item with no price | Blocked correctly | "To check" badge and the message button is disabled until a price is added |
| G. Reply message (template) | Done | Prices, revisions, deposit and signature are correct |
| H. Offers list | Done | Offer saved as Draft with £450, status can be changed |

## Findings

| # | Problem | Heuristic | Severity |
|---|---|---|---|
| 1 | "Add service" throws `TypeError: Cannot set properties of undefined (setting 'open')` at `settings.js:242`. The service is added but stays closed and the page scrolls to another section, so the user cannot see what happened. | Visibility of system status; Error prevention | 3 |
| 2 | Settings says "These details appear in the PDF", but email, website and full name are not in the PDF (seen in the earlier Claude Code check). A client with only the PDF cannot reply. | Consistency; Match with real world | 3 |
| 3 | An unnamed new service appears as an empty line in "Add from price list". | Error prevention | 2 |
| 4 | Without an API key, "Read message" is still the main button. It opens an empty offer with no note that Claude was skipped. | Visibility of system status | 2 |
| 5 | "Save settings" is only at the very end of a long page and "Saved" is small grey text. It is not clear which fields save on their own (the business name updates the top bar before saving). | Visibility of system status; User control | 2 |
| 6 | Words a non developer may not know: "Small overline", "Intermediary x1.2", "Link signing key, paste it into config.php", "Hostinger guide", "Claude writes them". | Match between system and real world | 2 |
| 7 | Percent fields take decimals ("0.25 is +25%", "0.1 is 10%"). Typing 25 would mean +2500%. | Error prevention | 2 |
| 8 | Default offer texts suit a designer, not other professions: a photographer gets "the designs pass to the client" and "revision rounds". Some texts start with ":" or a small letter because they are fragments. | Match with real world | 2 |
| 9 | Difference between "Options" and "Services" sections is not explained; "To check" badge has no tooltip. | Help and documentation | 1 |
| 10 | Price summary on a service ("Photo session, no price") does not update after a price is typed, only after a redraw. | Visibility of system status | 1 |
| 11 | On the Settings page the banner says "Open Settings". | Consistency | 1 |
| 12 | The reply starts with "Hi," even when the company name is known, and does not say the client can choose between options. | Match with real world | 1 |
| 13 | Disabled and active main buttons look very similar (pale grey and pale blue). | Visibility of system status | 1 |

From the earlier Claude Code check (not repeated here): the PDF has no total line, and the PDF file name uses Polish words ("oferta", "klient").

## Accessibility checks

| Check | Result |
|---|---|
| Form labels | All 114 inputs have a linked label |
| Page language | `lang="en"` set |
| Text contrast | Lowest pair found 5.94:1 ("Download PDF"), so all checked text passes WCAG AA (4.5:1) |
| Text size | Labels are 11.5 to 12.5 px, small for some users |
| Small screen | No sideways scrolling at 375 px; layout stacks into one column |
| Touch targets | Buttons are 29 to 35 px tall: pass WCAG 2.5.8 (24 px) but below the 44 px often advised for phones |
| Profession buttons | Use `aria-pressed`, good for screen readers |

## What works well

- Price maths is correct and easy to follow (multiplier and rush shown on the chips).
- Good error prevention: a missing price blocks the message and is marked "To check".
- Market range badge gives quick price confidence.
- Settings and offers are saved in the browser and survive a reload; offers save as Draft on their own.
- Clear privacy text about the API key and client messages.
- Works without Claude thanks to the template fallback.

## Recommended fixes, most important first

1. Fix the "Add service" error, open the new service and keep it in view (finding 1).
2. Put full name, email and website in the PDF, and add a total line (finding 2).
3. Hide unnamed services from the price list menu (finding 3).
4. Without an API key, make "Start from scratch" the main button or show a short note (finding 4).
5. Save on change, or add a sticky save bar with a clear "Saved" message (finding 5).
6. Use percent fields (25 for 25%) and plain words for jargon (findings 6 and 7).
7. Make default offer texts depend on the chosen profession (finding 8).

## Limits of this review

- One reviewer, and an AI, so it finds rule and logic problems but cannot show how real freelancers feel or how long they really take.
- Claude parsing, the signed offer link and `contact.php` were not tested.
- Severity ratings are the reviewer's judgement.

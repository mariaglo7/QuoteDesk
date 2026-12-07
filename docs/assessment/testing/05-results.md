# User evaluation results

Fill in only from real sessions. Leave a cell empty rather than guess.

## Summary

| Code | Group | Date | Setup minutes | Setup alone? (yes / hints / no) | Quote minutes | Confidence before (1 to 5) | Confidence after (1 to 5) | Would send? | SUS score |
|---|---|---|---|---|---|---|---|---|---|
| P0 | Maria (example enquiry, not a real one) | 19 Nov 2026 | not measured (already configured) | | 7 (message ready in under 5) | not given as a number | not given as a number | yes, as is | |
| P0, second session | Maria, on the published demo | 7 Dec 2026, 13:00 | | yes (no help) | 3 (from pasting the message to the PDF and message) | 2 | 4 | yes | 92.5 |
| P1 | Creative freelancer: graphic designer, 5 years' experience | 7 Dec 2026, 18:00 | | | 2 to 3 (from pasting the message to the PDF and message) | 3 | 3 | yes, after adjusting the prices and descriptions to their own work | 72.5 |
| P2 | Creative freelancer | | | | | | | | |

## Observations per session

### P0
All points are Maria's own answers (English translation of her messages, 19 November 2026).
- What happened: Maria used her claude.ai version with an example enquiry, not a real client. The reply message was ready in under 5 minutes and the whole offer, including the PDF, in 7 minutes.
- Confidence in the price: she did not give numbers; she said that when the app is well configured, everything works very well.
- Would send: yes, she would send the message to the client as it was.
- Most useful: everything was clear; the message does not sound robotic but human, friendly and easy to understand.
- Confusing or missing: nothing reported.
- Limits of this result: an example enquiry rather than a real one, the person who built the app, and setup time not included because her profile and prices were already configured.

### P0, second session (7 December 2026)
All points are Maria's own answers, given in Polish and translated into English with AI.
- Who: Maria herself (web designer, graphic designer, social media manager), on a MacBook in Safari, on the published demo.
- What happened: from pasting the message to a ready PDF and message took 3 minutes. No help was needed. Times and results for each task were not recorded.
- Confidence in the price: 2 before, 4 after (1 to 5).
- Would send: yes.
- SUS answers 1 to 10: 5, 2, 4, 2, 5, 1, 5, 1, 5, 1. Score: odd items (5-1)+(4-1)+(5-1)+(5-1)+(5-1) = 19, even items (5-2)+(5-2)+(5-1)+(5-1)+(5-1) = 18, (19+18) x 2.5 = 92.5.
- Easiest: "filling in the details, choosing the options for the offer".
- Most useful: "a complete quote, a ready message for the client and a PDF file".
- Would use it for her own work: "yes, it makes the work much more efficient".
- Confusing or missing: not answered.
- Limits of this result: the person who built the app tested it, so she already knew it; it does not show how a new user would manage. The SUS score from the builder is likely to be higher than from a new user.

### P1 (7 December 2026, 18:00)
The tester's answers were given in Polish; Maria translated the session notes into English with AI. Scenario: a graphic designer prepares an offer for a new bakery: logo, full branding and a large format banner (the banner is not in the default list, so the tester added it as a new service).
- Who: graphic designer, 5 years' experience, MacBook with Safari, published demo in a private window.
- What happened: from pasting the message to a ready PDF and message took about 2 to 3 minutes. Results and times for each task were not recorded.
- Confidence in the price: 3 before, 3 after. The tester explained: "the rates were only examples for the test; in the future I would refine the rates more and add descriptions that would be useful to me."
- Would send: "Once I had refined it to perfection and set up the price list and descriptions for myself, I would definitely send it; it would make my work much easier."
- SUS answers 1 to 10: 3, 2, 4, 2, 4, 2, 4, 2, 4, 2. Score: odd items (3-1)+(4-1)+(4-1)+(4-1)+(4-1) = 14, even items (5-2) x 5 = 15, (14+15) x 2.5 = 72.5.
- Easiest: "entering the price and adding a service to the offer".
- Most useful: "carrying prices over from the price list into the offer".
- Confusing or missing: "the empty recipient preview on the cover until the company is filled in; no automatic reading of the message".
- Would use it: "yes, for preparing an offer quickly".
- Help given: none; Maria did not help during the tasks.
- Results for each task, errors or hesitations, and the tester's own words while working: not recorded.

### P2
- What happened:
- Errors or hesitations:
- Most useful:
- Confusing or missing:

## Analysis (after all sessions)

- Success criteria met / not met, with numbers:
- Patterns across participants:
- Contradictions or surprises:
- Changes chosen, why, and the re-test result: both problems P1 named were changed on 7 December. The PDF cover no longer shows a bare "Offer for" when there is no client, and the PDF tab says what to fill in; the note about the missing API key was moved above the message box and made more visible, because P1 missed it and the AI review had found the same problem. Retest: 3 new automated tests and a browser check at desktop and phone width (details in `02-ai-working-log.md`). The changed version has not yet been tried by P1.

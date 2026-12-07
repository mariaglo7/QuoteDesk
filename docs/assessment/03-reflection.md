# QuoteDesk: reflection

> Written with help from Claude Code (Anthropic), 7 December 2026. The facts come from the repository (AI working log, problem evidence, test results, Git history). Maria's own views were given in Polish and translated into English with AI; they are marked "(my answer)". This use of AI is recorded in `02-ai-working-log.md`. Maria read and is responsible for the final text.

## 1. What I set out to build

I am a freelance web and graphic designer and social media manager (Design by Maria). Turning a client enquiry into an offer took me between 30 minutes and 3 hours, and about 20 minutes even with a general AI chat. The hardest part was not the typing but the price: I never want to overcharge, some clients now leave because "AI will do it", and researching competitors, judging the client's size and budget and then putting it all into a clear offer felt daunting (problem evidence, 19 November).

QuoteDesk is for creative freelancers. The goal was that a freelancer pastes a client message and, in under 10 minutes, has a priced offer, a reply message and a PDF, with prices that come from their own price list and never from the AI.

The idea came before any AI: I had to prepare several different offers at about the same time and wanted to make my work easier. In the pitch on 15 October I showed the design of my first version of the app. The feedback was that it was a nice idea and that I should also think about how the app would help other people. (From my answers in the problem evidence, translated from Polish.)

## 2. How I worked with AI

I used Claude Code to write the specifications, plans, code and tests, and a second Claude Code agent, with no access to our conversation, to review the whole project on 5 November. Claude also runs inside the app, when the user adds their own key. I made the decisions: the problem, who the app is for, what is in and out of scope, the look, and the rules for the agent in `CLAUDE.md` (prices only in code, AI output is untrusted, no secrets in the repository, English only).

Work was split into small tasks. Each one started with a test that failed, then the smallest change, then the full test suite, then a commit, so any change could be checked and undone. The project now has 223 automated tests. I also checked the app in the browser and compared the PDF with my real offer.

**A prompt that worked well:** on 4 December I asked Claude Code to only check and report, with no code changes. It found the "Add service" error, the Polish PDF file name and the missing contact details and total. Because nothing was changed, I could decide what to fix and then write one clear fix prompt with the expected result and how to check it (both prompts are in the AI log).

**Where the AI got it wrong:**
- It filed a time I gave for a quote made with a general AI chat as a QuoteDesk test result. I noticed and it was moved to the baseline the same day (19 November).
- On 5 November `git add -A` in a shared folder pulled my other university app into this repository. It was removed from the whole history and the project moved to its own folder.
- On 7 December the "Warmer" button did nothing without an API key, because every message button used the same template. I found it by using the app; the cause, the fix and the retest are in the log.

What these moments taught me: every prompt has to be described very precisely, from beginning to end. (my answer)

## 3. What went well

- Prices are always calculated in code from the user's own price list. A missing price is marked "To check" and blocks the message and the PDF, so a wrong price cannot slip through.
- The app works without an API key, using templates, and the PDF looks like my real offers: options, bundles, terms, a total line and contact details.

What I am most proud of is simply that it makes my work easier and faster. Once I set it up properly for my needs, an offer can be ready within a minute. (my answer)

## 4. What was hard

- Scope changed twice. On 5 November my real offer PDF showed that a simple PDF would not match how I sell, so the plan was rewritten for a modular offer, even though the PDF had been on the "Won't have this time" list in October. On 19 November the lecturer's pitch feedback was that the app must help other freelancers too, so it became generic: business profile, currencies, professions and a public demo.
- Keeping the repository clean: a real client's name had to be removed from test data and from the whole history before going public, and on 3 December iCloud overwrote source files with old copies, which had to be restored from Git.

These were small problems that were solved quickly, and I do not think there were real difficulties. In the app itself the most important thing is to set it up as well as possible; once everything is set up, the rest is smooth and easy. (my answer)

## 5. What the testing showed me

- Automated tests: 223, all passing.
- An AI expert review on 4 December (not a user test) found 13 usability problems; the two most serious (the "Add service" error and the missing PDF contact details and total) were fixed and retested on 7 December.
- My own tests (P0): on 19 November the message was ready in under 5 minutes and the whole offer in 7; on 7 December, on the published demo, it took 3 minutes, my confidence in the price went from 2 to 4 out of 5, and my SUS score was 92.5. As I built the app, these results are likely better than a new user's.

- P1, a graphic designer with 5 years' experience, made an offer for a logo, branding and a large format banner in about 2 to 3 minutes, with no help, and gave a SUS score of 72.5. P1 found two things confusing: the PDF cover showed no client until the company was filled in, and the message was not read automatically. I changed both the same day: the cover now says "Your offer" and the app says what to fill in, and the note about the missing API key is now above the message box. Details and retests are in the AI log.

P1's results did not surprise me, but I took the tester's small corrections into account. (my answer)

## 6. What I learned

The most important thing is writing precise prompts. A prompt is not one task such as "make me a quote app", but a whole set of sentences that describe our idea as well as possible. (my answer)

## 7. Next steps

From the open problems in the expert review and the limitations document:
1. Percent fields with whole numbers (25 for 25%) instead of decimals.
2. Default offer texts that match the chosen profession, not only design.
3. A clearer save in Settings and a note next to the message that Claude's text is a draft.
4. Test with more freelancers, and with a real API key.

Yes: as soon as I have set everything up for my own needs, I will definitely use it. (my answer)

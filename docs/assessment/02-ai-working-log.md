# Working with AI: log

How autonomous coding tools were used to build QuoteDesk, how they were given context and checked, and the moments where the work was corrected, redirected or recovered. Every entry can be traced to the repository (commit hashes in brackets) or to the documents in `docs/`.

## Tools

| Tool | Role |
|---|---|
| Claude Code (desktop app), model Claude Opus 5.5 | Main coding agent: design options, specification, plans, code, tests, reviews, documentation |
| A second Claude Code agent as an independent reviewer | Whole project code review on 5 November, with no access to the conversation, only the repository, spec and plan |
| Process skills in Claude Code (brainstorming, writing plans, executing plans, test driven development, systematic debugging, design polish) | Forced a fixed order: questions, written spec, written plan, failing test first, then code |
| Claude inside the app (claude.ai artifact `sample`, or the Anthropic SDK with the user's key) | Reads client enquiries and drafts offer texts and messages at run time |

## How the problem came before the AI

- The idea came from Maria's own work as a freelance designer: quotes took 30 minutes to 3 hours and pricing felt risky (see `docs/evidence/01-problem-evidence.md`).
- She pitched the app on 15 October 2026. The first AI session started on 22 October with a brief she had already defined: price a quote, write the client message, produce a PDF offer.
- AI was then used to explore options. The six design directions it proposed were alternatives; Maria chose the combination (paste the client message, then work on one "desk" screen) and set every later scope decision.

## How context was given

- **House rules:** a personal instruction set for Maria's studio (language, no dashes in client texts, brand colours, payment terms) was loaded at the start of each session.
- **Written spec and plans:** `docs/superpowers/specs/` and `docs/superpowers/plans/` hold the agreed requirements, success criteria and task lists. Every task in a plan names its files, interfaces, test cases and exact values.
- **CLAUDE.md:** persistent instructions for any coding agent (structure, commands, rules such as "prices are computed in code, never by Claude").
- **Real reference material:** a real offer Maria had made (four page PDF) was given as the visual target; it was later replaced in the repository by a fictional version.
- **Questions instead of guesses:** the agent asked Maria multiple choice questions before each design step (pricing model, client types, link behaviour, revision price, colours, professions).

## How work was split and checked

- Small tasks, each with a failing test written first, then the smallest change to pass it, then the whole test suite (`npm test`, now 225 tests).
- Every task ended in its own commit, so each change can be inspected and reverted (42 commits).
- Interface changes were checked in a real browser at phone and desktop width; PDF output was rendered and compared page by page with the reference offer; the PHP offer page was run on PHP 8.5 with signed test links.
- Things that could not be verified were reported as such (for example real email delivery from Hostinger, and Claude inside the published artifact, which only Maria's account can run).

## Corrections, redirections and recoveries

| Date | What happened | Who noticed | What was done | Evidence |
|---|---|---|---|---|
| 22 Oct | The agent's design page used the Caveat font, which Maria had dropped from her brand | Maria | Font removed everywhere and recorded as a standing rule | early design page |
| 5 Nov | Maria showed her real offer PDF; the planned simple PDF did not match how she actually sells | Maria | Spec and plan rewritten for a modular offer: option cards, bundles, cover, terms | `docs/superpowers/plans/2026-10-22-quotedesk.md`, (1e3940c) |
| 5 Nov | The agent's first logo pick came from an old folder | Maria | Switched to the current logo package; logos later moved out of the code into each user's profile | (c240090), (7f7c5d5) |
| 5 Nov | `git add -A` in a shared folder swept Maria's other university app (Tinto) into this repository | Maria | Project moved to its own folder, Tinto removed from the whole history, Tinto files checked unchanged by size and date | (ad9f034) |
| 5 Nov | Independent reviewer found 2 critical and 13 important problems, for example a copied offer link that kept an old signed price, and a contact page that thanked the client even when the email to Maria failed | Reviewer agent | One fix pass, each fix proven by a test that failed first; real PHP run of the contact page | (6e184a1), (269642b) |
| 5 Nov | The agent asked to change Maria's shell start up file while installing PHP; the permission system refused | Permission system | Maria ran that one step herself; the agent installed PHP without touching her profile | this conversation |
| 19 Nov | Pitch feedback: the app must help other people, not only Maria | Lecturer, via Maria | Scope redirected: business profile, currencies, professions, generic offer page, public demo | `docs/superpowers/specs/2026-11-19-generalise-design.md` |
| 19 Nov | Test fixtures still held a real client's name and offer | Agent, before publishing | Replaced with a fictional company and removed from every commit and commit message before the repository went public | history rewritten before the first push to GitHub |
| 19 Nov | Maria's Polish words were pasted into English evidence documents | Maria | Only English translations kept, labelled as translations | (ac41d3a) |
| 19 Nov | A time Maria gave for a quote made with a general AI chat was filed by the agent as a QuoteDesk test result | Maria | Moved to the baseline section the same day, correction noted in the document | (f6ae44b) |
| 19 Nov | Maria rejected a bright blue and cream interface | Maria | Shown four blues side by side; she chose navy. The agent then found navy text on the dark brown PDF banner unreadable and added a luminance rule with tests | (d9facec), (d1e57c3) |
| 3 Dec | iCloud sync on the Desktop created 48 duplicate files and overwrote 7 source files with month old copies | Agent, from `git status` | Compared every file with the Git history to prove they were old copies; an attempt to discard them was blocked until Maria approved; current files restored, copies kept aside, then deleted at her request | (7e77e2f) |
| 3 Dec | Intro animation checked frame by frame: the desk was invisible (missing SVG namespace), off centre (animation replaced its positioning), and the overlay could stay forever in a background tab | Agent, from screenshots | Each fixed; the overlay now removes itself on a timer | (ed77e7f), (8c36011) |
| 3 Dec | Maria wanted the intro slower and several professions at once (she is a web and graphic designer) | Maria | One pace setting for the whole sequence; professions became a multiple choice with merged price lists | (8c36011), (96ba111) |
| 3 Dec | An electrical business was planned as an outside tester | Maria | Dropped: the app is for creative freelancers only | (ade2b5e) |
| 3 Dec | Maria decided the app should be English only, for the interface, messages and PDF | Maria | Language switch and per offer language fields removed; offers always English; a test guards the default | (879b365) |
| 4 Dec | Maria asked for a check only, with no code changes. The agent found an error when adding a service, a Polish PDF file name, and no contact details or total in the PDF | Agent, from a browser walk through | Reported, not fixed, as asked; Maria then wrote the fix prompt below | this conversation |
| 7 Dec | Fix prompt (below): the three issues, no Polish anywhere in code, CE3026 module code | Maria | See "Fixes of 7 December" | this section |
| 7 Dec | Maria asked Claude Code to write the reflection and the responsibility document, after first saying she would write them herself | Maria | The responsibility and limitations document was written from facts checked in the code; two claims that did not match the code (deposit editable, a draft note in the app) were corrected before saving. The reflection was first a draft from project facts only, with the parts only Maria could write left marked for her; Claude then asked her questions, she answered in Polish, and her answers were translated and marked "(my answer)" | `03-reflection.md`, `04-responsibility-and-limitations.md` |

## Fixes of 7 December

Maria's prompt, exactly as she sent it:

```text
Fix these three issues. Keep all existing features and tests working.

1. Bug: clicking "Add service" in Settings throws "TypeError: Cannot set properties of undefined (setting 'open')" at web/src/ui/settings.js:242. The new service is added but stays closed and the page jumps to another section. Fix it so the new service is added, opens straight away and stays in view, with no console error. Add a test for this.

2. PDF filename: it uses the Polish words "oferta" and "klient". Change them to English, for example "beantherecafe_offer_20261207.pdf", and "client" when there is no company name. Make sure no Polish words are left anywhere in the code, labels, comments or file names. Update the tests.

3. PDF contact details: add the business owner's full name, email and website to the PDF, so a client who only gets the PDF can contact them. Also add a clear total line under the services. Keep the layout clean, with nothing overlapping or cut off.

Also fix: the test plan says "CM3026" but the module code is CE3026. Correct it everywhere in the docs.

After the fixes:
1. Run all tests and tell me how many pass and fail.
2. Generate a test PDF and check the new details and the total line.
3. Add each fix and its retest to docs/assessment/02-ai-working-log.md, including this exact prompt.
4. Show me a short summary of the changes, then stop and wait. Do not commit.
```

| Fix | Cause found | Change | Retest |
|---|---|---|---|
| 1. "Add service" error | The Settings page redraws asynchronously; the old code looked for the new editor by position before the redraw had finished, so it found nothing | New `web/src/ui/addService.js` waits for the redraw, finds the editor by the service id, opens it, scrolls it into view and focuses the name field | 3 new tests in `tests/addService.test.js` failed first (module missing), then passed. In the browser: a real click added "New service", open, in view, name field focused, no console error |
| 2. Polish file name and Polish in the code | The file name, the bilingual data (Polish service names, terms, labels), the Polish translation keys, the offer page texts and the `hostinger/oferta` folder were left from the bilingual version | File name is now `company_offer_date.pdf` or `client_offer_date.pdf`. Every interface text is written in English directly; Polish fields, texts and branches removed from the code, tests, fixtures and the offer page; `hostinger/oferta` renamed `hostinger/offer`, `INSTRUKCJA.md` rewritten as `GUIDE.md`; two spec and plan files renamed; browser storage keys renamed | Updated tests in `tests/text.test.js`. New `tests/no-polish.test.js` scans code, tests, the offer page, README and CLAUDE.md for Polish letters, common Polish words, Polish language fields and Polish file names; on its first run it found two more leftovers ("/mies." after monthly prices on the offer screen and the offers list), now fixed. A dictionary check of every word in the code found no other Polish. Browser download: `beantherecafe_offer_20261207.pdf` |
| 3. Contact details and total in the PDF | The PDF only drew the business name or logo, and showed a price per service with no total | A contact block after the terms: full name and business on one line, email and website as clickable links on the next. A "Total" line with a heavy rule under every services section with two or more services (one service already shows its own price); monthly services are added separately ("£430 + £50 / month") and a "from" price is marked. The total is computed in `pricing.js` (`sectionTotal`), never in the PDF code | 3 new tests in `tests/pricing.test.js` and 7 new tests in `tests/pdf-render.test.js` (total amount, monthly and "from", total kept on the same page as the last row, no total for options, bundles or a single service, contact rows, links, empty profile). The reference offer grew from 4 to 5 pages: terms and contact now start a new page. Browser PDF for Bean There Cafe: Logo £375, Brand guide £600, Website audit £180, Total £1,155; contact "Alex Tester, Test Studio", links `mailto:alex@example.com` and `https://example.com/`; nothing overlaps |
| CE3026 | The module code was typed as CM3026 | Replaced in README, CLAUDE.md, the evidence document, the test plan and both consent forms | `grep` finds no "CM3026" left |

Whole suite after the fixes: 205 tests, 205 passing, 0 failing. The translated offer page was also run on local PHP: a valid link shows the offer in English, an edited link shows "This link is invalid", an expired one "This offer has expired", and "Let's talk" thanks the client.

## Confirmation after Download PDF, 7 December

Maria's prompt, exactly as she sent it:

```text
Add a short confirmation message after the user clicks Download PDF, for example "PDF downloaded", shown for a few seconds in the same style as the other messages in the app. Add a test for it. Run all tests and tell me how many pass. Add this change, this exact prompt and the retest to docs/assessment/02-ai-working-log.md. Then stop and wait. Do not commit.
```

| Change | Retest |
|---|---|
| The download code moved from `web/src/ui/desk.js` into a small new module, `web/src/ui/savePdf.js`, so it can be tested without a browser. After a successful save it shows "PDF downloaded" with the app's existing toast (the same dark pill at the bottom as "Copied" or "Marked as sent", removed after about 2 seconds). A failed save still shows "The PDF could not be saved." and a cancelled save shows nothing | 4 new tests in `tests/savePdf.test.js` failed first (module missing), then passed: confirmation after a normal download, confirmation only after a slower save has finished, error and no confirmation when the PDF fails, nothing when the save is cancelled. In the browser at desktop width: clicking Download PDF on the Bean There Cafe test offer showed "PDF downloaded" at the bottom centre, gone after about 2 seconds. Phone width: the local server for `web/` has no viewport tag, so it kept its desktop layout; checked afterwards on the published demo at 375 px wide, where "PDF downloaded" showed centred at the bottom, fully on screen |

Whole suite after the change: 209 tests, 209 passing, 0 failing.

## Message buttons: Shorter, Warmer, Longer, 7 December

Maria's prompt, exactly as she sent it:

```text
Bug in the client message screen (Write message):
1. Clicking "Shorter" changes the message, which is correct.
2. Clicking "Warmer" does nothing. The message stays the same.
3. There is no "Longer" option at all.

First find the cause and explain it to me in simple words. Check how these buttons work both with a Claude API key and without one (template mode, as in the live demo).

Then fix it:
1. "Warmer" must visibly change the message in both modes. In template mode use a warmer template: a friendly greeting, a thank you for the enquiry and a kind closing line.
2. Add a "Longer" button next to "Shorter" and "Warmer". In template mode it adds more detail: what is included in each service, the number of revisions, the deposit and the next steps.
3. The buttons must work one after another, for example Warmer and then Longer, and the user can always go back to the original message.
4. Keep all prices and service names exactly the same in every version.

Add tests for all three buttons in both modes. Run all tests and tell me how many pass. Add the cause, the fix, this exact prompt and the retest to docs/assessment/02-ai-working-log.md. Then stop and wait. Do not commit.
```

**Cause.** Without an API key (template mode, as in the live demo) all three buttons called the same fixed template and ignored which button was pressed. "Shorter" only seemed to work because it replaced whatever was in the box (empty or edited) with that template; "Warmer" then produced exactly the same text, so nothing changed. Checked in the browser before the fix: after "Shorter", "Warmer" gave an identical message. With an API key the button did send a different instruction to Claude, but every button wrote a new message from scratch, so the buttons could not build on each other, and the "warmer" instruction also said "still concise", close to the default. There was no "Longer" option in either mode, and no check that Claude kept the prices.

| Fix | Retest |
|---|---|
| New `web/src/messageTools.js` handles Write message, Shorter, Longer, Warmer and a new Original button. Template mode: the template now has three lengths and a warm tone. Shorter and Longer move one step in length, Warmer adds a friendly greeting, a thank you for the enquiry and a kind closing line. The longer version adds what each service includes, the revision rounds and the price of an extra round, the deposit and three next steps. Because the length and tone are kept, the buttons combine, for example Warmer then Longer | 6 template mode tests in `tests/messageTools.test.js`: each button gives a different message, Shorter is shorter and Longer is longer than the original, the warm and long content is there, Warmer then Longer then Shorter combine, Original returns the first message, and after a price change Original shows the new price |
| With an API key, Shorter, Longer and Warmer now ask Claude to rewrite the current message (new `buildRewritePrompt` in `claude.js`), so they build on each other. The signed link is replaced by a placeholder before the text goes to Claude and put back in code afterwards. Every answer is checked in code (`missingOfferFacts`): if a service name or price is missing or changed, the answer is refused, the message stays as it was and a short notice explains why | 3 Claude mode tests with a fake Claude: each button sends its own instruction, the rewrite prompt contains the current message but never the signed link, Warmer then Longer builds on the previous answer, Original does not call Claude, and an answer with a changed or missing price is refused |
| Original button: goes back to the first message. In template mode it is rebuilt, so it always has the current prices; a message Claude wrote stops being the original once the offer changes | Covered by the tests above |
| Service names and prices are read from one place, `offerItems` in `quote.js`, used by the template, the Claude prompt and the check | Every version in the tests is checked for every service name and price and for dashes |

Browser check in template mode at desktop width with the Bean There Cafe test offer: the buttons read Write again, Shorter, Longer, Warmer, Original, Copy. Warmer, then Longer, then Original, then Shorter each changed the text as described, Original returned exactly the first message, all three prices (Logo £375, Brand guide £600, Website audit £180) stayed the same in every version, and there were no errors. Checked afterwards on the published demo at 375 px wide: the six buttons wrap onto three rows with nothing cut off, and Warmer changes the message. Not checked: Claude mode with a real API key (only with the fake Claude in the tests).

Whole suite after the fix: 220 tests, 220 passing, 0 failing.

## Changes from the user test P1, 7 December

P1, a graphic designer, named two confusing things (see `testing/05-results.md`). Maria asked, in Polish, for both to be fixed, as offered after the test.

| Found by P1 | Cause | Change | Retest |
|---|---|---|---|
| "The empty recipient preview on the cover until the company is filled in" | With no company and no client name, the PDF cover read only "Offer for." and every page header said "Offer for " with nothing after it | New `offerRecipient` in `quote.js` (company, else the person, else nothing). With no client the cover and the headers say "Your offer", and the PDF tab shows: "The cover has no client yet. Add the company or the client's name under Client." | 3 new tests (2 in `pdf-render.test.js`, 1 in `quote.test.js`) failed first, then passed. In the browser: Start from scratch with no client showed "Your offer." and the note; typing a company removed the note and the cover read "Offer for Rise Bakery." |
| "No automatic reading of the message" | The demo has no API key, so Claude cannot read the message. A note already said so, but in small grey text under the buttons, and the tester missed it. The AI expert review had found the same problem (finding 4) | The note now sits above the message box in the app's yellow notice style, says to use Start from scratch, and links to Settings | Checked in the browser at desktop width and at 375 px: the note is visible above the message box with no sideways scrolling. Not covered by an automated test (it is screen layout only) |

The missing reading itself is a limit of the demo without a key, not a fault: reading a message needs Claude. Whole suite after the change: 223 tests, 223 passing, 0 failing. Not checked yet: the same tester using the changed version.

## Confirmation after Save settings, 7 December

Prompt (Maria, translated from Polish): "The Save settings button does not work."

Cause: the button did save. Settings also save on their own a moment after each change, so pressing the button changed nothing visible; the only sign was the small grey word "Saved" next to it, which was often already there. Maria saw nothing happen.

Fix: pressing Save settings now saves at once and shows "Settings saved" for a few seconds, in the same style as "PDF downloaded"; a failed save shows "Saving failed. Try again." New module `web/src/ui/saveSettings.js` with two tests written first (`tests/saveSettings.test.js`).

Retest: whole suite 225 tests, 225 passing, 0 failing. Checked in the browser at desktop and phone width: the message appears and the business name is kept.

## Prompts written in English, as sent

Most earlier prompts were written in Polish in the chat with Claude Code. They are not copied here because the evidence documents are kept in English; the corrections table above describes them. The prompts below were written in English and are copied exactly.

**4 December 2026, check only:**

```text
Do not change any code. Only check and report.

1. List every feature in this quote app and mark each one as: working, partly working, or missing. Check at least: adding own business details (name, logo, colours), adding own services and prices, choosing services for a client, total calculation, PDF generation and download, saving settings in the browser.
2. Run the app and any tests. Tell me how many tests pass and fail.
3. Open the generated PDF and tell me if the layout, totals and business details are correct.
4. List any bugs or errors you find in the console.
5. Check if there is a process log or documentation file (prompts, changes, test results). Tell me what is in it and what is missing.
6. Give me a short list of what is left to do before submission, in order of importance.

Then stop and wait.
```

**7 December 2026, fixes:** see "Fixes of 7 December" above.

**7 December 2026, documentation only:**

```text
Do not change any app code in this step. Only work on documentation.

1. Find the CE3026 brief or marking criteria in this project, if there is one. List every deliverable it asks for and mark each as: done, partly done, or missing. If there is no brief in the project, tell me and use the files in docs/assessment instead.

2. Move the four new files I added (QuoteDesk_user_tests.md, QuoteDesk_reflection_template.md, QuoteDesk_responsibility_template.md, QuoteDesk_video_script.md) into the right folders in docs/assessment, following the naming style already used there. Do not fill in any answers in them. The reflection, the responsibility document and the test results must be written by me.

3. Update README.md so a marker can understand and run the project: what QuoteDesk does, the live demo link https://mariaglo7.github.io/QuoteDesk/, main features, how to run it locally, how to run the tests and the current number of passing tests, project structure, where the assessment documents are, and a short honest note that the app was built with help from Claude Code. Keep the language simple. Do not invent anything that is not in the project.

4. Check docs/assessment/02-ai-working-log.md. Make sure it contains my real prompts, as I wrote them, taken from the project history and earlier log entries. Do not write new prompts or rewrite mine. List any gaps you find, so I can fill them in.

5. Check that all documentation is in English and has no Polish words left.

Show me what you changed and the list of gaps, then stop and wait. Do not commit.
```

Result of this step: the four templates were moved to `docs/assessment` (03 reflection, 04 responsibility and limitations, 05 video script, `testing/07-user-tests-p1-p2.md`) with no answers filled in, and the README was rewritten. No app code was changed.

## What AI was not used for

- Choosing the problem or the first idea.
- Writing evidence: times, outcomes and opinions in `docs/evidence/` and `docs/assessment/testing/05-results.md` come from Maria's own answers; the agent only recorded and translated them.
- Running user tests or inventing their results.
- Setting prices: the app computes them in code from the user's own price list.

## Where to see more

- `git log` for every change and its message.
- `docs/superpowers/` for the specs and plans given to the agent.
- `CLAUDE.md` for the standing instructions.
- The full conversation with the agent can be exported on request; selected moments above are the significant ones.

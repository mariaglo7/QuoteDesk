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

- Small tasks, each with a failing test written first, then the smallest change to pass it, then the whole test suite (`npm test`, now 189 tests).
- Every task ended in its own commit, so each change can be inspected and reverted (42 commits).
- Interface changes were checked in a real browser at phone and desktop width; PDF output was rendered and compared page by page with the reference offer; the PHP offer page was run on PHP 8.5 with signed test links.
- Things that could not be verified were reported as such (for example real email delivery from Hostinger, and Claude inside the published artifact, which only Maria's account can run).

## Corrections, redirections and recoveries

| Date | What happened | Who noticed | What was done | Evidence |
|---|---|---|---|---|
| 22 Oct | The agent's design page used the Caveat font, which Maria had dropped from her brand | Maria | Font removed everywhere and recorded as a standing rule | early design page |
| 5 Nov | Maria showed her real offer PDF; the planned simple PDF did not match how she actually sells | Maria | Spec and plan rewritten for a modular offer: option cards, bundles, cover, terms | `docs/superpowers/plans/2026-10-22-wyceny-app.md`, (1e3940c) |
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
| 3 Dec | Maria decided the app should be English only, for the interface, messages and PDF | Maria | Language switch and per offer language fields removed; offers always English; a test guards the default | this commit |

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

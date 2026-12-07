# QuoteDesk

QuoteDesk is a quote app for creative freelancers. You paste a message from a client, and the app helps you turn it into a priced offer, a reply message and a PDF in a few minutes.

**Live demo:** https://mariaglo7.github.io/QuoteDesk/

The idea comes from Maria Glowacka's own freelance work (Design by Maria), where one quote took between 30 minutes and 3 hours. The app is built for other creative freelancers too: graphic and web designers, photographers, social media managers, copywriters and video creators.

University project for RGU module CE3026 Autonomous Coding, 2026.

## Main features

- **Business profile:** your business name, your name, email, website, logo, colours and currency (GBP, EUR or PLN).
- **Professions and price list:** choose one or more professions to get example services, then enter your own prices. You can add your own services and a market range for each one.
- **Read the client message:** with your own Anthropic API key, Claude reads the message and suggests services from your price list. Without a key you build the offer by hand.
- **Prices you control:** prices are always calculated in code from your price list, the client type (for example local business ×1.2) and an optional rush fee (+25%). Claude never sets a price. A missing price is marked "To check" and blocks the message and the PDF.
- **Reply message:** a ready reply with the prices, revisions and deposit. Without an API key it uses a fixed template.
- **PDF offer:** in your colours, with your logo, a total line under the services, the terms, and your name, email and website.
- **Offers list:** every offer is saved with a status (draft, sent, wants to talk, agreed, deposit paid, rejected, expired), and the app suggests a follow up when there is no reply after a few days.
- **Optional online offer page:** a signed link to a short online version of the offer with a "Let's talk" button, hosted on your own PHP server (`hostinger/offer`).
- **Backup:** download your settings and offers as a file and load them again later.

Everything is in English: the interface, the messages, the PDF and the offer page.

## Run it locally

You need [Node.js](https://nodejs.org) (the project was tested with version 24) and an internet connection (the fonts and the PDF library load from the internet).

```bash
npm install
npm run build:site
node tools/serve.mjs _site 4173
```

Then open http://localhost:4173. On the first start the app opens Settings: fill in your business profile and your prices.

Your data is saved in your browser only. To use Claude, paste your own Anthropic API key in Settings. The key stays in that browser and is never included in backups.

## Run the tests

```bash
npm test
```

There are 220 automated tests and all 220 pass. They use Node's built-in test runner and cover pricing and totals, Claude prompts and how the app checks Claude's answers, signed offer links, backups, the PDF layout, adding a service in Settings, the confirmation after a PDF download, the Shorter, Longer and Warmer message buttons, and a check that the code has no Polish text left.

## Project structure

| Path | What it is |
|---|---|
| `web/` | The app: `index.html`, styles and fonts |
| `web/src/` | Logic without the user interface: pricing, Claude prompts and checks, offer links, backup |
| `web/src/ui/` | The screens: new quote, offer desk, offers list, settings, intro animation |
| `web/src/pdf/` | The PDF layout (made with jsPDF) |
| `hostinger/offer/` | Optional online offer page and `contact.php`, with an upload guide in `GUIDE.md` |
| `tests/` | Automated tests. All test data is fictional |
| `tools/` | Build script for the demo site and a small local server |
| `docs/` | Specifications, plans, problem evidence and assessment documents |
| `CLAUDE.md` | Instructions for AI coding agents working in this repository |

## Assessment documents

| Document | Where |
|---|---|
| Problem evidence | `docs/evidence/01-problem-evidence.md` |
| Working with AI log | `docs/assessment/02-ai-working-log.md` |
| Reflection | `docs/assessment/03-reflection.md` |
| Responsibility and limitations | `docs/assessment/04-responsibility-and-limitations.md` |
| Video script | `docs/assessment/05-video-script.md` |
| Test plan, consent forms, SUS questionnaire, sample enquiries | `docs/assessment/testing/01` to `04` |
| User test results | `docs/assessment/testing/05-results.md` and `07-user-tests-p1-p2.md` |
| Expert review by AI (not a user test) | `docs/assessment/testing/06-expert-review-ai.md` |
| Specifications and plans | `docs/superpowers/specs/` and `docs/superpowers/plans/` |

## How AI was used

The problem and the first idea came from Maria's own quoting work. The app was then built with help from Claude Code (Anthropic). Claude helped to explore designs, write the specifications and plans, write the code and tests in small steps, and review the code. Maria made the decisions, checked the results and asked for corrections. Every change was tested and saved as a separate commit so it can be checked and undone. The full story, with examples of corrections, is in `docs/assessment/02-ai-working-log.md`.

## Privacy and limits

- When Claude is used, the client message is sent to Anthropic. Remove sensitive details first.
- Data is stored in the browser. Use Settings, Backup to keep a copy.
- An API key in the browser can be read by anything running on that page. Use a key with a spending limit.
- Messages and texts written by Claude are drafts. Always read them before sending.
- Offers are not invoices, and the app does not handle payments.

## Licence

Code: MIT, see `LICENSE`. Third party components: see `THIRD_PARTY_NOTICES.md`.

QuoteDesk, made by [Design by Maria](https://designbymaria.co.uk).

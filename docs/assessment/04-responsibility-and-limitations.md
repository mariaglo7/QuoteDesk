# QuoteDesk: responsibility and limitations

Drafted with Claude Code (Anthropic) on 7 December 2026 from the code, the tests and the project documents. Every statement below was checked against the repository on that day. Maria reviewed and is responsible for the final text.

## 1. Data and privacy

**What is kept, and where.** Settings, the price list and every offer are saved in the user's own browser (`localStorage`, keys `quotedesk.settings` and `quotedesk.quotes`). There is no QuoteDesk server and no account. The app shows "Saved on this device only." so the user knows a different browser or a cleared browser loses the data. Settings, Backup downloads a file to keep a copy.

**The client message and Claude.** If the user adds their own Anthropic API key, the client message is sent from the browser to Anthropic so Claude can read it. Settings says so in plain words: "Client messages are sent to Anthropic, so remove sensitive details first." Without a key nothing leaves the browser and the app uses fixed templates.

**The API key.** The key is stored in the same browser (`localStorage`) and is never put in a backup file (tested in `tests/backup.test.js`). The weakness: a key in the browser can be read by any script running on that page, and the Anthropic SDK has to be told to allow browser use (`dangerouslyAllowBrowser`). The README advises a key with a spending limit.

**The online offer link.** The optional link carries the client name, service names and prices, signed with a secret so an edited link is rejected. It leaves out descriptions and the original client message (tested in `tests/offerLink.test.js`). The "Let's talk" button sends an email through `contact.php` on the freelancer's own server.

**GDPR.** A freelancer who pastes a client's message is handling that person's personal data. QuoteDesk does not store it anywhere except the freelancer's browser, but sending it to Anthropic is a transfer to a third party. A freelancer using the Claude features should mention this in their own privacy notice. The app does not do this for them.

**In the repository.** No real client names, messages or keys are committed. The test data is fictional (`tests/fixtures/`). Before the repository went public, a real client's name was found in test fixtures and removed from the whole history (see the AI working log, 19 November).

## 2. Using AI inside the app

**What Claude does.** It reads the client message and suggests services from the user's price list, writes the reply message, makes it shorter, longer or warmer, and writes the "What you gain" section.

**What can go wrong.** Claude can misread the enquiry, miss a service, pick the wrong one, or write a reply that sounds wrong or promises something the freelancer did not offer.

**How the app limits the damage:**
- Prices are never set by Claude. They are computed in code (`web/src/pricing.js`) from the user's own price list.
- Claude's answers are parsed strictly (`web/src/claude.js`). An answer in the wrong shape is ignored and the offer stays as it was.
- A service with no price is marked "To check" and blocks the message and the PDF.
- When Claude rewrites a message, the app checks that every service name and price is still there. If one is missing or changed, the answer is refused (`tests/messageTools.test.js`).
- The signed link never goes through Claude; it is put into the text by code.
- Nothing is sent to a client automatically. The user copies the message and sends the PDF themselves.

**Who is responsible.** The freelancer. QuoteDesk prepares a draft; the freelancer checks it and decides what to send. The README says Claude's texts are drafts to read before sending; the app itself does not say this next to the message yet, which would be a useful addition.

## 3. Fairness of prices

**Where the numbers come from.** Every price is the user's own. The app ships with empty prices. The client type multipliers (sole trader ×1, local business ×1.2, intermediary ×1.2, medium company ×1.4, large brand ×1.6) and the rush fee (+25%) come from Maria's own way of pricing, written down in the first specification on 22 October 2026. They are not based on market research.

**Could they be wrong.** Yes. They reflect one designer in the UK. Another city, country or profession may need different values. The "market range" next to a price is whatever the user enters, with a source and date; the app does not look prices up.

**Control.** Every multiplier, the rush fee and the bundle discount can be changed in Settings, and each service can be set to ignore the multiplier. The deposit (50%) is a default that cannot yet be changed on screen. The price shown is always explained on the screen (for example "Local business ×1.2").

## 4. Using AI to build the app

**What AI wrote.** Almost all of the code and tests were written by Claude Code from Maria's decisions, in small tasks. Maria set the problem, the scope and the rules in `CLAUDE.md`, checked results in the browser and asked for corrections. The AI working log (`02-ai-working-log.md`) lists the corrections, including mistakes the AI made.

**How it was checked.** 225 automated tests (`npm test`), each new piece of work starting with a test that failed first; checks in a real browser at phone and desktop width; the PDF compared page by page with a reference offer; the PHP offer page run locally with signed test links; a separate AI review of the code and of usability (`testing/06-expert-review-ai.md`). Tests written by the same AI can share its wrong assumptions, so browser checks and user tests are needed as well.

**Licences.** No code was copied from other projects. Third party parts are listed in `THIRD_PARTY_NOTICES.md`: Poppins font (SIL Open Font License), jsPDF (MIT), pdf.js (Apache 2.0), Anthropic SDK (MIT). QuoteDesk's own code is MIT (`LICENSE`).

**Sustainability.** Each Claude request uses energy in a data centre. The app only calls Claude when the user presses a button, and works fully without it.

## 5. Limitations

- **Claude features need the user's own API key**, paid by the user. Without it the reply is a fixed template and the client message is not read.
- **The Claude mode was tested with a fake Claude in the automated tests.** The message buttons (Shorter, Longer, Warmer) have not been tried with a real key since they were rebuilt on 7 December.
- **Default texts suit a designer.** A photographer still gets terms like "the designs pass to the client" (expert review finding 8).
- **Percent fields use decimals** ("0.25 is +25%"); typing 25 would mean +2500% (finding 7).
- **Other open findings from the expert review:** an unnamed service shows as an empty line, the Save button is at the end of a long page, some words are jargon ("Small overline").
- **Data lives in one browser.** No sync between devices, and clearing the browser deletes it unless a backup was downloaded.
- **Not an invoicing tool.** No payments, no VAT, English only, three currencies (GBP, EUR, PLN).
- **The online offer page needs a PHP server**; it does not run on GitHub Pages or Netlify.
- **Testing was small.** One other freelancer (P1, a graphic designer) tested the app, plus two sessions by Maria, who built it (P0). One outside tester cannot show how most freelancers would use it, and the times for each task were not recorded.

## 6. Accessibility

**Checked** (expert review of 4 December, `testing/06-expert-review-ai.md`):
- all 114 inputs have a label;
- the page language is set;
- the lowest text contrast found was 5.94:1, which passes WCAG AA (4.5:1);
- no sideways scrolling at 375 px, and the layout stacks into one column;
- profession buttons use `aria-pressed`;
- the intro animation can be skipped and plays only a short card when the system asks for reduced motion.

**Not good enough yet:**
- labels are 11.5 to 12.5 px, small for some users;
- buttons are 29 to 35 px tall: they pass WCAG 2.5.8 (24 px) but are below the 44 px often advised for phones;
- disabled and active main buttons look similar;
- no test with a screen reader or with users who have a disability.

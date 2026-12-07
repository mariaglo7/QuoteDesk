# QuoteDesk: video script (about 9 minutes)

> Record your screen with your voice. On a Mac: Cmd + Shift + 5, choose "Record Entire Screen", and choose your microphone in Options.
> Before you start: open https://mariaglo7.github.io/QuoteDesk/ in a NEW private window, so the intro plays and the app is empty. Close other tabs and notifications. Have the project folder open in Finder or VS Code and a terminal ready in the project folder.
> Lines in [brackets] are what to show on screen. Read the rest in a calm voice. About 1,150 words, so about 9 minutes at a normal pace. The limit is 10 minutes.
> The brief asks for six parts in the video. They are marked like this: (Brief 1) to (Brief 6).
> Delete every line that starts with ">" before you submit, or keep this file only as your notes.

## 1. Who I am and the problem (0:00 to 1:15) (Brief 1)

[The app start: the intro plays. Let it run.]

"Hi, my name is Maria and my student number is 2607135. This is QuoteDesk, my project for CE3026 Autonomous Coding.

I am a freelance web and graphic designer and social media manager. My clients are small local businesses, like cafes and beauty salons. I get about five enquiries a month, mostly through Facebook or my website.

Making one offer took me between thirty minutes and three hours. The hardest part was not the typing. It was deciding on the price, and writing the offer so the client understands it. Prices on the market now vary a lot, because people think AI can do the work for them. In September I priced a website at six hundred and fifty pounds, and the client decided to build it himself with AI.

The idea came from my own work, before I used any AI: I had to prepare several offers at the same time and I wanted to make my work easier."

## 2. What I decided to build (1:15 to 2:00) (Brief 2)

[Show docs/superpowers/specs/2026-11-19-generalise-design.md and docs/assessment/testing/01-test-plan.md, scroll slowly.]

"QuoteDesk turns a client message into a priced offer, a reply message and a PDF. At my pitch the feedback was that it should help other freelancers too, so the app is not only for me. Any creative freelancer can set up their own business, prices and profession.

I set measurable goals. A ready offer in ten minutes or less. More confidence in the price. And a tester would send the offer with only small edits.

Some things are out of scope on purpose: invoices, payments and sending emails for the user. The freelancer always checks and sends the offer themselves."

## 3. The app (2:00 to 5:15) (Brief 4)

[The intro has finished. Settings opens.]

"When the app starts for the first time, it opens Settings.

First I set up my business. I type my business name, my name, my email and my website. I choose my profession, here graphic designer, and I get a starting price list. The prices are empty, because every freelancer enters their own."

[Type the details. Show the business name in the top bar. Choose Graphic designer.]

"Now I enter my own prices, for example for a logo and for a brand guide. I can also add a market range, so the app later shows if my price is inside it."

[Type prices for Logo and Brand guide.]

"If a service is missing, I add it. Here I add a large format banner with my price."

[Click Add service. The new service opens. Type "Large format banner" and a price.]

"Now a client sends a message. I paste it here. On this demo there is no API key, so the app tells me to start from scratch and build the offer by hand. With my own Anthropic key, Claude would read the message and suggest services from my price list."

[New quote. Paste: "Hi, I am opening a bakery next month. I need a logo, full branding and a large banner for the shop front. How much would it cost?" Show the yellow note. Click Start from scratch.]

"I type the client's company and choose the client type. A local business has a multiplier of one point two, and I can add a rush fee. The app shows the maths on every line. I add the services from my price list, and the prices come over automatically."

[Type the company and name. Choose Local business. Add Logo, Brand guide and the banner from the price list.]

"If a price is missing, the line is marked To check, and the message and the PDF are blocked. That stops me from sending an offer with a mistake."

[If you want, add a service with no price to show "To check", then remove it.]

"Now the reply. The app writes a message with the prices, the revisions and the deposit. I can make it shorter, longer or warmer, and go back to the original. The prices never change."

[Message tab. Click Write message, then Warmer, then Longer, then Original.]

"And the PDF, with my details, a total and my contact details at the end. When I download it, the app confirms it."

[PDF tab. Scroll the preview. Click Download PDF and show "PDF downloaded". Open the PDF.]

"Every offer is saved in the browser. In the offers list I can change the status, for example to Sent."

[Offers. Change the status to Sent.]

## 4. How it works inside (5:15 to 6:00) (Brief 4)

[Show web/src/pricing.js, then web/src/claude.js, briefly.]

"Some decisions were important for safety. Prices are always calculated in code, from the user's own price list. Claude never sets a price. Everything Claude sends back is checked strictly, and if a rewritten message drops or changes a price, the app refuses it. The signed offer link is added by code, never by the AI. And the data stays in the user's own browser."

## 5. How I worked with AI (6:00 to 7:15) (Brief 3)

[Show CLAUDE.md, then docs/assessment/02-ai-working-log.md.]

"I built QuoteDesk with Claude Code. The file CLAUDE.md gives the agent the rules of the project: prices only in code, AI output is untrusted, no secrets, English only. I worked in small steps. For most steps the agent wrote a test that failed first, then the code, then all the tests ran, and the work was saved in commits, so I could check it and undo it.

I kept a working log with my prompts and every correction. One example: when I used the app, the Warmer button did nothing. I asked the agent to find the cause first. Without an API key, every button used the same template. It was fixed, tests were added for each button, and I checked it again in the browser.

What I learned: a prompt is not one task, like make me a quote app. It is a whole set of sentences that describe the idea as precisely as possible."

## 6. Testing (7:15 to 8:15) (Brief 5)

[In the terminal run: npm test. Show the result.]

"The project has automated tests. Right now 223 tests pass."

[Show docs/assessment/testing/05-results.md.]

"I tested the app myself and with one other freelancer, a graphic designer with five years of experience. The tester made an offer for a logo, branding and a banner in about two to three minutes, with no help, and gave a usability score of seventy two point five. That is above average. My own score was higher, but I built the app, so I count it separately.

The tester found two things confusing. The PDF cover showed no client until the company was filled in, and the message was not read automatically. I changed both the same day, and checked them again."

[Show the PDF tab with no client: "Your offer." and the red note. Then type a company and show "Offer for …".]

## 7. Critical evaluation and responsibility (8:15 to 9:15) (Brief 6)

[Show docs/assessment/04-responsibility-and-limitations.md, scroll slowly.]

"What works well: the offer is ready in minutes, and a wrong price cannot slip through.

The limits: only one other freelancer has tested it, so I cannot say how most freelancers would use it. The Claude features need the user's own API key. Some default texts still suit a designer more than a photographer.

There are also legal and ethical points. When Claude reads a client message, that message goes to Anthropic, so the user should remove sensitive details and mention this in their privacy notice under GDPR. An API key in the browser can be read by scripts on that page, so it should have a spending limit. And the freelancer is always responsible for the final offer, not the AI.

Next, I would test with more freelancers, make the default texts fit each profession, and use whole numbers for percent fields. As soon as I have set it up for my own needs, I will use QuoteDesk in my business.

Thank you for watching."

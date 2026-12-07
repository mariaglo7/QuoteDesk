# QuoteDesk: video script (about 8 to 9 minutes)

> Record your screen with your voice. On a Mac: Cmd + Shift + 5, choose "Record Entire Screen", and choose your microphone in Options.
> Before you start: open the app in a private window, close other tabs and notifications, and have the project open in VS Code or Finder.
> Read the lines below in a calm voice. Lines in [brackets] are what to show on screen. Parts marked YOUR WORDS you say yourself.
> Check the time limit in the brief (10 minutes or less).

## 1. Intro (0:00 to 0:45)

[Show the app start screen]

"Hi, my name is Maria and my student number is 2607135. This is QuoteDesk, my project for CE3026 Autonomous Coding.
QuoteDesk is a quote app for freelancers. It helps you turn a message from a client into a clear offer and a PDF in a few minutes."

YOUR WORDS: one or two sentences on why you built it, from your own freelance work.

## 2. Setting up (0:45 to 2:00)

[Choose a profession, type a business name, your name and email. Show the name in the top bar.]

"First, the user sets up their business. They choose their profession, and the app loads a starting price list for it.
The details are saved in the browser, so they are still there after a reload."

[Open a service, type a price and a market range. Click Save settings.]

"Here I set my own price for a service, and the usual market range. The app later shows if my quote is inside that range."

## 3. Making a quote (2:00 to 4:00)

[Open New quote. Paste a sample client message. Click Read message or start from scratch.]

"Now a client sends a message. I paste it here. With an API key, Claude reads the message and suggests services. Without a key, the app still works with templates."

[Add company name, choose client type, tick rush fee. Add services from the price list.]

"I choose the client type and a rush fee. The app shows the maths on each item. For example 300 times 1.2 times 1.25 gives £450."

[Add an item with no price to show the "To check" badge.]

"If a price is missing, the item is marked To check, and the message button is blocked. This stops me from sending a quote with a mistake."

## 4. Message and PDF (4:00 to 5:00)

[Open Write message, then the PDF tab. Download the PDF and open it.]

"The app writes a reply to the client with the prices, revisions and deposit. Then I can download the offer as a PDF with my details and the total."

## 5. Offers list (5:00 to 5:30)

[Open Offers. Change the status of the quote.]

"Every quote is saved as a draft on its own. Here I can see all my offers and change their status."

## 6. How I built it with AI (5:30 to 7:00)

[Show the project folder, the AI working log and the tests running in the terminal.]

"I built QuoteDesk with Claude Code. I kept a working log with my prompts, what changed and how I checked it."

[Run the tests and show the result.]

"The project has automated tests. Right now ... tests pass."

YOUR WORDS: one example where AI helped a lot, and one where it got something wrong and how you noticed.

## 7. Testing (7:00 to 8:00)

[Show the user test results file and the AI expert review file.]

"I tested the app with two real users, P1 and P2, and with an expert review done by AI, which I report separately."

YOUR WORDS: the SUS scores, the biggest problem the testers found, and what you changed because of it.

## 8. Ending (8:00 to 8:45)

[Back to the app start screen.]

YOUR WORDS: what you learned, and what you would add next.

"Thank you for watching."

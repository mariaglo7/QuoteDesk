# QuoteDesk: responsibility and limitations

> This is a template with questions only. Answer in your own words.
> Delete every line that starts with ">" before you submit. Check in the brief which topics must be covered.

## 1. Data and privacy

> What data does the app keep, and where? (settings and offers are saved in the browser only)
> What happens to a client message when Claude reads it? Where is the API key kept?
> What should a user know before pasting a real client message into the app?
> Does any of this touch GDPR? What do you tell the user in the app about privacy?

## 2. Using AI inside the app

> What does Claude do in the app (reading the client message, writing the reply)?
> What can go wrong? For example a wrong price, a missed service, a reply that sounds wrong.
> How does the app stop wrong AI output from reaching a client? (the user checks everything, "To check" blocks the message when a price is missing, nothing is sent automatically)
> Who is responsible for the final quote: the app, the AI or the freelancer?

## 3. Fairness of prices

> The app suggests market ranges and multipliers (for example local business x1.2, rush +25%). Where do these numbers come from?
> Could they be wrong for another city, another profession or another country?
> How does the user stay in control of the final price?

## 4. Using AI to build the app

> Which parts of the code did AI write? How did you make sure you understand and can explain them?
> How did you check the code was safe and correct? (tests, reading the diff, testing in the browser)
> Is any code copied from another source? Did you check licences of any libraries you used?

## 5. Limitations

> What does the app not do yet? (for example, Claude features need an API key, texts are written for a designer, percent fields use decimals)
> Who was not included in the testing? Only 2 people tested it. What does that mean for the results?
> What would need to change before real freelancers could use it every day?

## 6. Accessibility

> What did you check? (labels on all inputs, contrast passes WCAG AA, works on a phone with no sideways scrolling)
> What is still not good enough? (small text, buttons smaller than 44 px on a phone)

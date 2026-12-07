# How to upload the offer page to Hostinger

You do this only once.

1. In the `hostinger/offer` folder, copy `config.sample.php` and name the copy `config.php`.
2. In the app, open Settings, section Offer link, and click **Copy key**.
3. In `config.php`, paste the key between the quotes on the `SECRET` line, and your email address on the `MAIL_TO` line.
4. Log in to Hostinger, open **File Manager** and go to `public_html`.
5. Create a folder, for example `offer`. Its address goes into Settings as the offer page address.
6. Upload into it: `index.html`, `offer.js`, `offer-page.js`, `contact.php`, `config.php`. Do not upload this guide or `config.sample.php`.

## Check

`hostinger/test-links.txt` holds three test links (created by `npm test`). While testing, put the key from the first line of that file into `config.php`, then put your own key back.

* **Valid:** you see the offer. Click **Let's talk** twice; exactly one email arrives at the `MAIL_TO` address.
* **Edited:** you see "This link is invalid".
* **Expired:** you see "This offer has expired".

If the email does not arrive, check spam. If it is still missing, switch sending to a Hostinger SMTP mailbox.

# SL Packages — website

A responsive, no-framework landing page for SL Packages by Srilal Enterprises.

## Run locally
Open `index.html` in a browser, or serve this folder with any static web server. The page uses Google Fonts and the Google Maps embed, so those external services need an internet connection.

## Included
- Responsive landing page, animated category hero and category cards
- Search overlay and quote-request kart drawer
- Enquiry form with client-side validation and demo-mode messaging
- Google Maps location embed and directions link
- Supplied product and brand images in `assets/`
- Google Apps Script endpoint in `apps-script/Code.gs`

## Enquiry form connection
1. Create a Google Sheet and open **Extensions → Apps Script**.
2. Paste `apps-script/Code.gs`.
3. Deploy as a **Web app**, executing as you, with access set to **Anyone**.
4. Copy the deployed URL into `SL_WEB_APP_URL` in `js/data.js`.
5. The front-end remains in demo mode until a URL is configured. Once configured, it POSTs the validated form fields as `text/plain` and only shows success after the endpoint returns `{ "ok": true }`.

## Content notes
- No product prices, dimensions, stock levels, reviews, certifications, business hours, social URLs or GSTIN were supplied, so none are invented.
- Product pricing is shown as **Price on request**.
- Contact details and store address are the details supplied for this build.
- Product images are the supplied reference images; no new product variants are implied.
- The map points to the supplied street address. Verify the pin before publishing.


Latest visual update: white logo-first opening, refined animated two-line category titles, ambient pointer light, larger brand/header typography, and the supplied aluminium tray image assigned to Foil & Meal Trays.

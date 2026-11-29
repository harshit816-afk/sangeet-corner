# Get Sangeet Corner on Google and Bing

Site: https://sangeet-corner.netlify.app/
The site already has `sitemap.xml` and `robots.txt`. Deploy them first.

## Google Search Console

1. Open https://search.google.com/search-console and sign in with your Google account.
2. Tap **Add property**. Choose **URL prefix** (not Domain).
3. Type `https://sangeet-corner.netlify.app/` exactly, with the final slash. Tap **Continue**.
4. Verify that you own the site. Pick one:
   - **HTML file:** download the file Google offers (it looks like `google1234abcd.html`). Put it in the site's top folder, next to `index.html`, and deploy. Check it opens at `https://sangeet-corner.netlify.app/google1234abcd.html`. Then tap **Verify**.
   - **HTML tag:** copy the `<meta name="google-site-verification" ...>` line. Paste it inside `<head>` of `index.html`, deploy, then tap **Verify**.
   Keep the file or tag in place forever, or verification is lost.
5. Submit the sitemap: in the left menu tap **Sitemaps**. Type `sitemap.xml` and tap **Submit**. Status should turn to **Success** (may take a day).
6. Ask Google to look at key pages now: tap the search bar at the top (**URL inspection**), paste a URL, wait, then tap **Request indexing**. Do this for:
   - `https://sangeet-corner.netlify.app/`
   - `https://sangeet-corner.netlify.app/kishore-kumar.html`
   - `https://sangeet-corner.netlify.app/lata-mangeshkar.html`
   - `https://sangeet-corner.netlify.app/mohammed-rafi.html`
   There is a small daily limit, so do a few pages a day.
7. Check back in about a week under **Pages** and **Performance**. New sites can take days to weeks to appear.

Tip: on a phone, the Search Console site works in the browser. Turn on "Desktop site" if a menu is hidden.

## Bing Webmaster Tools (also covers DuckDuckGo and Yahoo results)

1. Open https://www.bing.com/webmasters and sign in.
2. Choose **Import from Google Search Console**, allow access, and select the Sangeet Corner property. Bing copies the verification and the sitemap.
3. If import does not work, add the site by URL, verify with Bing's own file or meta tag (same steps as Google), then go to **Sitemaps** and submit `https://sangeet-corner.netlify.app/sitemap.xml`.

## When you add new story pages

Add a `<url>` line for each new page to `sitemap.xml` (change `lastmod` to that day), deploy, and resubmit the sitemap in both tools.

# Earning a little from Sangeet Corner

This is a practical owner guide, not legal or tax advice. Read each programme's own terms before you join, and check with a professional if you are unsure.

## 1. Turn on tips and product links

Open `features/support.js`. At the top is:

```js
const CONFIG = {
  tipUrl: '',
  upiId: '',
  upiName: 'Sangeet Corner',
  amazonTag: ''
};
```

- `upiId`: your UPI id, for example `'yourname@okaxis'`. Shows a "Pay by UPI" button (works on phones) and the id as text (for people on a computer).
- `tipUrl`: your Ko-fi or Buy Me a Coffee page, starting with `https://`. Shows a "Tip online" button.
- `upiName`: the name the UPI app shows. Keep or change.
- `amazonTag`: your Amazon Associates India tracking id, for example `'sangeetcorner-21'`.

Leave a value as `''` to switch that part off. If both `upiId` and `tipUrl` are empty, the chai block is hidden. The "Bring the shop home" picks always show; the commission note appears only once `amazonTag` is set. Deploy after editing.

The block appears wherever a page has an element with `id="support"` and loads `features/support.js`.

## 2. Where ads may go (YouTube rule)

The radio plays songs through the YouTube player. YouTube's API policies do not allow selling ads, or placing ads, on pages whose main content is the YouTube player, unless the page also has substantial content of its own.

- **Radio page (`index.html`):** no ads. Its main content is the YouTube player.
- **Story pages (`kishore-kumar.html` etc.):** these have real written content of their own, so ads there are reasonable, as long as they do not cover or sit on top of an embedded video.

Tips and the Amazon picks are fine on both pages; they are not ads sold against the videos. Re-read the current YouTube API Services Developer Policies before adding any ads, as they change.

## 3. Amazon Associates India

1. Go to https://affiliate-program.amazon.in and sign up with an Amazon.in account.
2. Give the site URL `https://sangeet-corner.netlify.app/` and describe it (Hindi classic songs radio and singer stories).
3. You will get a tracking id ending in `-21`. Put it in `amazonTag`.
4. Amazon usually requires a few qualifying sales within the first months or the account is closed; you can reapply later.
5. Amazon asks for a clear disclosure. The block already shows one when the tag is set. You may also add a line on a page about the site.

As a French tax resident, check how affiliate or tip income should be declared. Amazon will ask for tax details during signup.

## 4. Google AdSense (later)

Apply once the story pages get steady visitors from search (see `docs/SEARCH-CONSOLE.md`).

1. Go to https://adsense.google.com and sign up with the site URL.
2. Google gives a code snippet to place in `<head>`. Put it on story pages only, never on `index.html`.
3. Google reviews the site. It looks for original content, clear navigation and a privacy page. Thin sites are often rejected at first; add more stories and reapply.
4. Ads with personalisation for visitors in Europe need a consent banner (Google offers one in AdSense under Privacy & messaging).
5. Add an `ads.txt` file to the site's top folder with the line AdSense gives you.

## Keep it honest

- Recommend only things that fit the shop.
- Never ask visitors to click ads, and do not click your own.
- Keep the radio page free of ads.

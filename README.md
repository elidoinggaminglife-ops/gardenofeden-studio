# Garden of Eden Web Studio: website

A static website (plain HTML, CSS, and a little JavaScript): 8 main pages (including an FAQ) plus a privacy policy and a 404 page. No build tools, frameworks, or fonts from other sites, so it's fast and can be hosted almost anywhere.

## Pages

| File | Page | What's on it |
|---|---|---|
| `index.html` | Home | Headline, industries served, results, 3 featured projects, services summary, process, promises, call to action |
| `services.html` | Services | All 8 services (including student portfolios), "Accessible by design" section, platforms |
| `work.html` | Work | 3 client projects (The BlackList Network, Chasser Le Papier, Upsrd Photography), then 3 concept case studies + a hidden case study template |
| `process.html` | Process | 5 steps from discovery to launch, what you need from the client |
| `pricing.html` | Pricing | 2 website tiers (with a playable Tier 2 demo), monthly upkeep and what it covers, 2 student portfolio options, extras, FAQ |
| `faq.html` | FAQ | 34 common questions in 6 topics, each in a box that opens and closes. If you change an answer, change it in three places: its question box in `faq.html`, the FAQPage list in that page's `<head>`, and `faq.md`. |
| `about.html` | About | Studio story, founder card, values, who you work with |
| `contact.html` | Contact | Intake form (free mockup / site review), email, phone, socials |
| `privacy.html` | Privacy policy | What the contact form collects and how it's used (linked in every footer) |
| `404.html` | Page not found | Shown by your host for broken links. Its links start with `/`, so it only looks right once the site is hosted. |

Shared files: `css/styles.css`, `js/main.js`, `favicon.ico` and `images/favicon-192.png` (the red apple in browser tabs and Google results; Google does not accept SVG icons, so `images/favicon.svg` is only the drawing they are made from), `images/apple-touch-icon.png` (iPhone home-screen icon), `images/og-image.png` (the picture shown when someone shares a link to the site), `sitemap.xml` (the list of pages for Google; add any new page to it), `robots.txt` (tells search engines they can visit the site and where the sitemap is).

The pricing page also has its own `css/pricing.css` and `js/pricing.js`, a small demo typeface in `fonts/`, and pictures and a short film in `images/pricing/`. The orchard in the demo (Juniper Hill) is made up. The film only downloads when someone presses play.

When you change `css/styles.css` or `js/main.js`, raise the number after `?v=` in its link on every page (for example from `css/styles.css?v=4` to `css/styles.css?v=5`). Browsers keep these files for up to a week, so without a new number, returning visitors still get the old version.

On phones (640px wide and narrower) the site has its own layout: sections fold into tappable boxes, card rows scroll sideways, the homepage's concept designs become a slider with dots and a pause button, and boxes fade in as you scroll. It's all in the "Phone layout" and "Phone extras" parts of `css/styles.css` and `js/main.js`.

## Preview it

Double-click `index.html` to open it in your browser. Or, in VS Code, install the **Live Server** extension, right-click `index.html`, and choose **Open with Live Server**.

## Before you launch: replace the placeholders

Search the project for `REPLACE` to find each spot.

- [x] **Email** and **phone**: done. Send a test email to make sure the inbox works.
- [ ] **Contact form**: connect Formspree (see below). Until then, nobody's request reaches you.
- [x] **Social links**: Instagram, Facebook, and LinkedIn
- [x] **Founder card** on `about.html`, with your photo (`images/elijah.jpg`)
- [x] **Share image**: each page's `og:image` tag points to `https://gardenofeden-studio.com/images/og-image.png`. If the domain ever changes, update that address on every page.
- [ ] **Client sites** on `work.html`: add each site's live address (the commented-out "Visit the live site" links), and results or quotes once clients give them
- [ ] **Privacy policy**: read `privacy.html` and make sure it matches how you handle people's information
- [ ] **Prices** on `pricing.html`: the deployment fees and the $100 monthly upkeep appear in the header card, the two tiers, the Monthly upkeep section, the client agreement (30-day domain protection), and the questions (plus the FAQPage list in the `<head>`). They are also in the answers on `faq.html`, the Monthly upkeep card on `index.html`, `services.html` (upkeep and student portfolio prices), and the budget choices on `contact.html`, and in the `.md` copies of those pages, so change them together.
- [ ] **Platforms**: the site says you work with Shopify, Squarespace, and WordPress. Remove any you don't use.
- [ ] **Promises**: check you're happy committing to a reply "within two business days", fixed quotes, two revision rounds, and 3 to 6 week timelines

Tip: VS Code's **Find in Files** (`Ctrl+Shift+H`) can replace the email and phone across every page at once.

## Connect the contact form

The form is set up for [Formspree](https://formspree.io) (free plan available):

1. Create a Formspree account and a new form.
2. Copy the form ID (the part after `/f/` in the endpoint).
3. In `contact.html`, replace `YOUR_FORM_ID` in the form's `action`.

Until you do, submitting the form shows a friendly message asking people to email you instead. If you host on Netlify, you can use Netlify Forms instead.

## Add real work and testimonials

- **Case studies:** `work.html` has a commented-out *case study template* near the bottom. Copy it, fill it in, and add a screenshot to `images/`. Once you have real projects, you can remove the concept projects or keep them labeled as concepts.
- **Testimonials:** `index.html` has a commented-out testimonial block in the "Our promise" section. Aim for one short quote from each type of client (retail, students, local services). Only use real quotes, with the client's permission.

## Images

The concept mockups are built in HTML/CSS, and the pricing page uses 3D illustrations, so the only photo on the site is the founder photo on `about.html` (`images/elijah.jpg`, 384×384, shown as a 136px circle). To swap it, crop the new photo to a square with your face in the middle, save it over `images/elijah.jpg`, and update the `alt` text. When you add images:

- Export as `.webp` (or compressed `.jpg`), around 1200–1600px wide at most.
- Always write alt text that describes what's shown ("Student demonstrating a solar-powered rover"), never a file name.
- Add `width`, `height`, and `loading="lazy"` to images below the top of the page.

## Publish it

Any static host works. Easy free options:

- **Netlify Drop**: drag this folder onto app.netlify.com/drop.
- **GitHub Pages**: push the folder to a repository and turn on Pages.
- **Cloudflare Pages**: connect a repository or upload the folder.

Then connect your domain and update your Google Business Profile with the new link.

Finally, help Google find the site: go to [Google Search Console](https://search.google.com/search-console), add `gardenofeden-studio.com`, verify you own it (it walks you through this), then open **Sitemaps** and submit `sitemap.xml`.

## Accessibility built in

The site practices what it sells: a skip link, semantic headings and landmarks, visible keyboard focus, color contrast of at least 4.5:1, labeled form fields with clear error messages and autofill, selections that never rely on color alone, no autoplaying content, and support for "reduced motion" settings.

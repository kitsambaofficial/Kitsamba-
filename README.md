# KITSAMBA — Official Website
Official portfolio and creative technology website of Kitsamba Joshua.

**Website:** https://kitsambaofficial.github.io/Kitsamba-/

## Publishing
GitHub Pages publishes the `main` branch at the repository root. The `.nojekyll` marker makes GitHub Pages serve the site's HTML, CSS, JavaScript, and images directly. Watch the repository's **Actions → pages build and deployment** run to confirm a new commit has been deployed.

## Design
The entire site uses one main stylesheet, `assets/site.css`, a shared floating-control stylesheet, `assets/lessons.css`, and one shared script, `assets/site.js`, to prevent conflicting page designs. Light mode is pure white (`#FFFFFF`) with black text; dark mode is pure black (`#000000`) with white text. The theme icon stays on the right of the navigation bar, with Menu centered. Kitsamba Website Lectures is a readable, movable WhatsApp button that floats over all pages instead of occupying the navigation. Its position and the light/dark choice are saved in the visitor's browser. The homepage photograph fills the first screen; other pages retain clean solid backgrounds.

## Live website features
- Fourteen linked public HTML pages, including biography, portfolio, projects, theories, gallery, contact, and inspiration.
- All locally used personal images are stored under `Images/`.
- WhatsApp contact: `+256 756 208 230`.
- Partner enquiry form opens WhatsApp with the visitor's message ready to send; it does not silently submit or collect visitor information.
- KITSAMBA AI is a **working on-site informational guide** with answers about Kitsamba Joshua and website services. It is **not** a generative model or hosted external AI API. A full AI service would require a backend.
- Kizora social networking and messaging platform is a future project on hold pending funding.

## Advertising and privacy
There are no advertisements, ad-network integrations, analytics trackers, or hidden data-collection forms in the site's source. The site stores only a display preference locally in the browser; the on-site guide processes its messages in the browser.

## Maintaining the site
Update the centralized stylesheet and script rather than inserting more competing inline styles into individual pages. Add any new page to the website menu and test the links before publishing.

## KITSAMBA AI — full conversational AI backend (prepared, not yet activated)

The site now contains a secure AI function at `netlify/functions/chat.mjs`. It uses a server-side Netlify AI Gateway model through the official `openai` SDK, rather than sending visitors to another website or asking them to register with Puter. The front end in `ai.html` can post to `/api/chat` after the project has been deployed to Netlify.

**Important:** GitHub Pages serves static files and cannot run this function. Until a compatible backend is deployed and connected, the existing GitHub Pages URL uses the honest built-in website-learning guide.

To activate the full AI: connect Netlify to this repository, deploy the production branch, enable AI Gateway on a supported credit-based plan, and verify `/api/chat` works. The `netlify.toml` and `scripts/build-netlify.mjs` files prepare a separate Netlify deployment without disrupting GitHub Pages. After the function has a real deployed URL, set `window.KITSAMBA_AI_API_URL` on `ai.html` if you want the original GitHub Pages domain to call the Netlify function without navigation.

The system uses general-knowledge AI but intentionally **does not generate complete websites for visitors**. Instead, it teaches website planning, HTML, CSS, JavaScript, domains, hosting, accessibility, and publishing. The server enforces the no-website-building rule as well as the user interface. The API limits request length, enforces origin restrictions, and has Netlify per-IP rate limiting (8 requests per 60 seconds). The endpoint does not intentionally store user chat history, but messages sent to the AI service are processed by its providers. Chats stored by the browser remain in that browser.

AI usage consumes Netlify credits and may incur charges under the account's plan. Check the account's usage and budget before opening it to public traffic. There are no model credentials in public website files.

A browser's `origin` header alone is not a strong authentication mechanism. Consider adding user-based quotas or authentication before heavy public use.

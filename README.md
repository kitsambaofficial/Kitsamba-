# KITSAMBA — Official Website
Official portfolio and creative technology website of Kitsamba Joshua.

**Official website:** https://kitsambawritesafrica.com/\n\n**Vercel preview and deployment domain:** https://kitsamba.vercel.app/\n\n**Legacy GitHub Pages URL:** https://kitsambaofficial.github.io/Kitsamba-/ (page visits redirect to the matching Vercel page)

## Publishing
Vercel publishes https://kitsambawritesafrica.com/ from the `main` branch and runs the private `/api/chat` and `/api/images` functions. The Vercel deployment and verified live AI access are separate: a valid secret `XAI_API_KEY` and provider billing are needed. GitHub Pages publishes a legacy static copy of the `main` branch at the repository root. The `.nojekyll` marker makes GitHub Pages serve the site's HTML, CSS, JavaScript, and images directly. Watch the repository's **Actions → pages build and deployment** run to confirm a new commit has been deployed.

## Design
The entire site uses one main stylesheet, `assets/site.css`, a shared floating-control stylesheet, `assets/lessons.css`, and one shared script, `assets/site.js`, to prevent conflicting page designs. Light mode is pure white (`#FFFFFF`) with black text; dark mode is pure black (`#000000`) with white text. The theme icon stays on the right of the navigation bar, with Menu centered. Kitsamba Website Lectures is a readable, movable WhatsApp button that floats over all pages instead of occupying the navigation. Its position and the light/dark choice are saved in the visitor's browser. The homepage photograph fills the first screen; other pages retain clean solid backgrounds.

## Live website features
- Fourteen linked public HTML pages, including biography, portfolio, projects, theories, gallery, contact, and inspiration.
- All locally used personal images are stored under `Images/`.
- WhatsApp contact: `+256 756 208 230`.
- Partner enquiry form opens WhatsApp with the visitor's message ready to send; it does not silently submit or collect visitor information.
- KITSAMBA AI has a local guide on GitHub Pages and prepared Grok chat + Grok Imagine backend functions for Netlify. Full AI requires backend deployment and a server-side xAI API key. The image creator saves generated images in the browser Library when connected.
- Kizora social networking and messaging platform is a future project on hold pending funding.

## Advertising and privacy
There are no advertisements, ad-network integrations, analytics trackers, or hidden data-collection forms in the site's source. The site stores the theme setting, local chat history, projects, and uploaded/generated Library images on the visitor's device. When Grok is activated, visitor prompts and image descriptions are processed by xAI through the server.

## Maintaining the site
Update the centralized stylesheet and script rather than inserting more competing inline styles into individual pages. Add any new page to the website menu and test the links before publishing.

## Vercel setup — keep KITSAMBA AI inside the website

The repository is also prepared for **Vercel**: `vercel.json` runs the static build, and `api/chat.js` and `api/images.js` provide server-side endpoints. Visitors use the KITSAMBA AI interface at `/ai.html`, without visiting Grok's website.

1. Connect **Vercel** to GitHub repository `kitsambaofficial/Kitsamba-` (main branch), and import the project. Use **Framework Preset: Other**; the `vercel.json` build settings use `npm run build` and output directory `dist`.
2. Under **Project Settings → Environment Variables**, add `XAI_API_KEY` (secret xAI API key). Set usage limits and a spending budget with the AI provider. Optionally set `KITSAMBA_GROK_MODEL` to a currently supported model name. Never add an API key to HTML, JavaScript, GitHub, chat, or screenshots.
3. Deploy/redeploy and use the project website URL supplied by Vercel. Test `/ai.html`, `/api/chat` (POST), and `/api/images` (POST). Check that answers and generated images appear in the existing KITSAMBA interface.
4. For a single official website address, connect an owned custom domain to the Vercel project when available. The current GitHub Pages URL remains **static** and will show the limited guide until a verified backend URL is configured there.
5. **Before public AI launch:** Enable Vercel Firewall / rate limiting or equivalent server-side protections and provider spending controls. Netlify's function rate-limit configuration does **not** automatically apply to Vercel. Monitor usage and test a mobile browser. Image responses must fit Vercel's function payload limits.

The source files and Vercel configuration do not prove that the project has been deployed or that billing and API access are activated. Real AI works only after the owner connects hosting and supplies a valid private key.

## KITSAMBA AI — Grok chat and Grok Imagine images

The website now contains two private-backend functions:
- `netlify/functions/chat.mjs` → `POST /api/chat` → xAI `grok-4.7` general conversational model.
- `netlify/functions/images.mjs` → `POST /api/images` → `grok-imagine-image-2.0` text-to-image model.

The corresponding UI is in `ai.html`, featuring Chat, New Chat, Projects, Create Images and Library. **It must not pretend images were generated** when the image backend is unavailable.

**GitHub Pages runs static files only; its published URL still uses the limited local guide and cannot generate AI images until an external API endpoint is configured.** Adding code to the GitHub repository does NOT activate Grok. An AI backend must be deployed and funded, and credentials must be configured securely.

### Activation checklist (requires owner action)

1. Create an API key in the official xAI console: https://console.x.ai/ . Ensure API usage/billing is enabled and set a budget.
2. Connect a backend-capable host such as Netlify to `kitsambaofficial/Kitsamba-` (branch `main`). The included `netlify.toml` uses `npm run build`, publishes `dist`, and deploys the two functions.
3. In **Netlify Site settings → Environment variables**, add `XAI_API_KEY` with the private xAI key. **Never paste it into GitHub, HTML, a screenshot, or a public chat.** Optionally set `KITSAMBA_GROK_MODEL` to a supported xAI model; default is `grok-4.7`.
4. Redeploy on Netlify. Open `https://YOUR-SITE.netlify.app/ai.html`; this keeps visitors inside the same KITSAMBA site and makes `/api/chat` and `/api/images` available. Test a general question, a request to build a complete website (must produce teaching steps instead), and image creation.
5. If retaining `https://kitsambaofficial.github.io/Kitsamba-/` as the public address, configure `window.KITSAMBA_AI_API_URL = "https://YOUR-SITE.netlify.app/api/chat"` and `window.KITSAMBA_IMAGE_API_URL = "https://YOUR-SITE.netlify.app/api/images"` **in a script before the main AI app script**, after verifying the real endpoint. The user stays on GitHub Pages; the browser calls the private Netlify function. Do not invent or deploy unverified URLs.

**Current status:** source code is prepared and can be tested with mock API responses, but no real xAI key or Netlify deployment has been confirmed, so general Grok answers and live image generation are **not** activated on GitHub Pages.

### Behavior, storage and costs

- Grok answers general questions while following a special website policy: **teach people how to make websites, but do not provide complete website builds**. Both the chat UI and backend contain guard logic; no natural-language system can guarantee perfect adherence in every prompt.
- Image creation sends one text prompt to Grok Imagine Image 2.0 and requests one medium-quality 1K image. It returns an image to the page and attempts to save it to **IndexedDB in that browser**. The Library is local to one browser/device: no cloud sync or account.
- Chat requests go through a private server-to-xAI API, and API keys are never sent to visitors' browsers. xAI still processes the request content; do not describe the full AI as fully local or private.
- Platform rate limits are prepared: 8 chat requests per minute, 2 image requests per minute, grouped by IP/domain. Origin checks alone are not strong authentication. Enforce billing caps and stronger abuse controls before high-volume public use.
- xAI API usage costs money independently of ChatGPT Plus. An xAI web subscription by itself does not supply an API key or server hosting.
- No external Grok site login is required for visitors. A backend hosting connection and xAI API key are required for the website owner.

References: https://docs.x.ai/overview and https://docs.x.ai/developers/model-capabilities/images/generation


## Public website content and launch review — 28 November 2026

The **15 public content pages** have been expanded with informative, original copy: Home, Biography, Business, Contact, Gallery, Others (privacy), Partnership, Portfolio, Projects, Quotes, Technology, Web Design Theories, Inspiration, and KITSAMBA AI help. The site also includes a friendly custom 404 page.

Launch review completed in the source:
- All 14 public pages have unique page titles, descriptions, canonical URLs, sharing metadata, a favicon, a mobile viewport and a skip link.
- Local page links resolve to included HTML files. All referenced gallery photographs and video files were present in the repository during the review.
- The homepage preserves the owner's original archive photograph, white/black themes, gold theme switch and movable WhatsApp Lessons control.
- The gallery shows 31 archival photographs and five videos, with an in-page photo viewer, keyboard controls and lazy loading.
- Website content describes unfinished Kizora, Kitsamba Writes Africa and Grok-powered AI work honestly. No fabricated clients, AI images, testimonials or sponsorship commitments are presented.
- The shared website JavaScript passed syntax checking, and the recent GitHub Pages deployment completed successfully.

**Still requires checking before publicly advertising full AI features:** deploy the private Grok backend to a supported hosting service, configure the xAI API key securely, verify budget and rate limits, and run real chat/image tests. Until then, the local guide is the functional AI experience on GitHub Pages. A GitHub Pages publication is not evidence that the Grok API functions are running.

**Additional review recommended:** inspect the rendered pages on real phone browsers, double-check that all personal biographical details and the intended contact information are correct, verify external media and social links, and test the full contact/WhatsApp journey.


## Quotes from billionaires — sourced collection

The public Quotes page now includes a dedicated `#billionaire-quotes` collection featuring Jeff Bezos, Warren Buffett, Mark Zuckerberg, Bill Gates and Richard Branson. These are short remarks checked against their original shareholder letters, regulatory filing, personal essay and direct interview. Each card provides its original source link and editorial context. The original KITSAMBA reflections remain separate and are **not attributed to those people**.

The homepage links directly to the new collection. For launch, verify that external source links remain available and continue avoiding unverified social-media quote attributions.

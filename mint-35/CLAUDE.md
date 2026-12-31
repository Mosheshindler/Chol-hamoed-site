# Mint 35: notes for Claude

Mint Media's product for short (30–60 sec) AI commercials. Standalone Next.js 16 app in `mint-35/`,
separate from the Mint Media video site at the repo root (don't touch root files without asking).

## Stack
- Next.js 16 (app router, `proxy.js` instead of middleware), plain CSS (`app/globals.css`, `app/admin/admin.css`)
- Supabase (Postgres, auth, private storage bucket `project-files`); schema in `supabase/migrations/`
- Resend for email (`lib/email.js`); Vercel project `chol-hamoed-site-43jl`, Root Directory `mint-35`
- Live at https://www.mint35.com (mint35.com redirects there; DNS at GoDaddy), connected Oct 19 2026. The vercel.app
  link still works for testing. Production branch `main`. Email links use NEXT_PUBLIC_SITE_URL (https://www.mint35.com).

## Workflow the owner approved
- **Auto-merge:** for changes inside `mint-35/` only, Claude opens the PR and merges it after testing
  (build, click-through, desktop + phone screenshots), then checks the live review link and sends a screenshot.
- Anything touching files outside `mint-35/` (the Mint Media video site): ask first.
- mint35.com is connected, so merges go live to customers: ask before merging larger changes.
- Schema changes need the SQL run in Supabase's SQL Editor; tell the owner before merging code that depends on it.
- From Oct 30 2026 Supabase no longer auto-grants API access to NEW tables in `public` (existing tables keep theirs).
  Any new table's SQL must add grants, e.g. `grant select, insert, update, delete on public.x to authenticated, service_role;`
  (service_role for the server/order API, authenticated for the admin, which still goes through RLS). Never grant to anon.

## Brand
- Official logo: `public/brand/mint35-logo-v2.png` (wordmark), `mint35-logo-full-v2.png` (with "Powered by mintmedia").
  When replacing a logo, use a new file name (v3...) so phones do not keep showing a cached old copy. /brand and /hero files are
  cached for a week (next.config.js headers), so always use a new file name when one changes.
- Page weight (Oct 21): ~450 KB per homepage visit. Video posters use YouTube's WebP thumbnails; hero frames are WebP; icon.png is 192px.
  Current logo is "mint:35" (colon version, supplied Oct 2026). Made transparent from the supplied artwork; never recolor or redraw.
- Colors: lime `#88C040`, deep green `#107838`, near-black background.
- Hidden from search until `NEXT_PUBLIC_ALLOW_INDEXING=true`.

## Decisions so far
- Packages and prices live in `lib/packages.js` (Single 35 $2,800, Campaign 3 $7,200, Momentum Pack $3,800 [slug online-campaign; 4 videos since Nov 2: Live, 50%, 75%, We made it! (was 5)];
  Momentum Pack is for online fundraisers (organizations), org name required).
- Orders: visitors add packages (repeats allowed) to a browser-side cart, then fill one form: contact + brand
  once, a brief per package. Each package becomes its own job sharing `order_id`.
- Payments: QuickBooks Payments only (`lib/qb.js`). Checkout tokenizes the card in the browser (Intuit tokens
  endpoint; numbers never hit our server), the server saves it as a card on file under customer id = order_id.
  Accepting a job with a card moves it to `card_saved`; "Start job & charge card" charges the job price;
  confirming an add-on charges it. Owner connects QuickBooks at /admin/settings (OAuth, tokens in `qb_connection`,
  service-role only; access tokens kept in memory only, refresh token AES-256-GCM encrypted with a key from QB_TOKEN_KEY or the client secret). Without keys/connection, checkout takes orders with no card.
  Charges send context {mobile:false, isEcommerce:true}. Owner reported (Oct 28) Intuit billing them at the keyed rate (2.9% vs 2.6%);
  since Oct 29 the card token also carries the order's billing street/city/state when its ZIP matches the card ZIP (AVS).
  Owner is asking Intuit which rate API card-on-file charges qualify for; switching to QuickBooks invoices is the fallback.
- Email: Resend, mint35.com verified (Oct 12); sent from hello@mint35.com. mint35.com has no mailbox (no MX), so replies go to
  EMAIL_REPLY_TO (set to hello@mint35.com in Vercel; that is also the default). Every public contact (site footer, project page,
  Terms, Privacy, 404, email footer) shows hello@mint35.com (owner, Nov 2).
  A client flagged the first-cut email as phishing (Oct 26): sendEmail now adds a plain-text copy (toText) and a sender footer
  (Mint Media LLC, email, site; owner removed the phone Nov 2) to every email; customer emails show the project page address in plain text and "Questions? Just reply to this email." (owner: no call option there).
  Auth DNS is in place (DKIM resend._domainkey, SPF on send., DMARC p=quarantine). The From/Reply-To domain mismatch and the
  new domain's lack of reputation remain; owner-side fixes: turn off Resend click/open tracking, and ideally give mint35.com a mailbox.
- No WhatsApp. Plan: shared admin Inbox fed by a website chat bubble, email (hello@mint35.com) and a customer
  job page thread; AI drafts every reply and learns from approved answers.

- Customer project page `/p/[customer_token]` (no login; token per job, page shows the whole order). Dashboard per job (owner, Nov 2):
  progress bar, a "Right now" card (newest item + what to do: review file with Approve/Request changes, finals + retention note when
  delivered, latest team message), then tiles (<details>, open spans full width): Videos & files (newest first), Messages (thread +
  form), Extras (tempting `pitch` lines from lib/addons.js), Your uploads (AddFiles), Billing (package, confirmed extras, tax, payments,
  card). Add-on requests at any stage (order to delivery; homepage says extras can be added anytime).
  Add-on list in `lib/addons.js`: extra format $450/video, 15-sec cutdown $175/video, subtitles $150/video;
  extra revision and rush are custom quotes. Team replies and confirms add-ons from the job page.
  Server actions startAddFiles/finishAddFiles (app/p/[token]/actions.js) hand out signed upload URLs under
  `<job>/added/<batch>/`, record what arrived as kind `media`, log a `files_added` event, save any note as a message and email
  the team. Admin Project page lists each batch separately ("Added after ordering") with "Download all".
- Upload limit (owner, Oct 25): MAX_UPLOAD_MB = 50 per file (`lib/intake.js`; Supabase's default per-file limit) on the order
  form and the project page. Sizes show next to each file. Bigger files are left out and a pop-up (`components/TooBigDialog.js`)
  asks the client to share them from their own Google Drive or Dropbox (owner prefers their storage to ours). Links go in
  brief.media_links (per video), brief.brand_links, design_link, or (project page) a message + email + `files_added` event.
  Files left out for being too big, from boxes with no link added, are sent as skippedFiles -> brief.skipped_files; the
  confirmation email then has a "Still to send" box with Drive/Dropbox steps and a link to the project page (team email lists them too).
  Admin Files can share a deliverable as an upload, a link (e.g. Google Doc) or pasted text (`recordShared`; project_files.url /
  .body, migration 20261021000000_shared_links.sql, placeholder path with no storage object). The customer page opens links in a
  new tab and shows pasted text inline.

- AI Production Disclaimer (owner's wording) lives in `lib/disclaimer.js`: page /ai-disclaimer, footer link, FAQ,
  and a required checkbox at checkout. The API refuses orders without the current DISCLAIMER_VERSION and logs a
  `disclaimer_accepted` event per job. Bump the version when the wording changes.

- Business days skip weekends and closed holidays (`lib/holidays.js`, via @hebcal/core, diaspora): Yom Tov,
  all Chol Hamoed (incl. Hoshana Raba), Purim, Tisha B'Av, plus New Year's, Memorial Day, July 4, Labor Day,
  Thanksgiving, Christmas. Erev Yom Tov (RH, YK, Sukkot, Pesach, Shavuot) is closed; Chanukah, other fasts and other US holidays are working days. Orders at/after 5pm ET count
  from the next business day; earliest in-hand date = 8 business days after that (`earliestDelivery`, FINAL_LEAD_BUSINESS_DAYS in lib/dates.js; first cut is 5, LEAD_BUSINESS_DAYS; owner changed from 3/6 on Nov 2).

- Order form v2 (`components/ProjectForm.js`): steps 1 You, 2 Your brand, 3 one page per video (classic vs
  Momentum Pack questions), 4 Review & pay. Option lists in `lib/intake.js`. One point of contact (name,
  email, cell, company always required; no title field since Oct 21; alerts by email only for now).
  Campaign 3 ("3 different videos, one look"; owner: avoid "stories") asks "General direction only" vs "I have an idea for each video" (3 optional boxes) -> brief.stories / brief.video_ideas. Logo required unless "I only have a
  logo for what I'm promoting" (then each video's media upload is required). Per-video answers beyond the old
  columns live in `projects.brief` (jsonb); `latest_date` is the in-hand deadline (Momentum: launch date).
  Chosen files are also kept in the browser (IndexedDB, `lib/fileStash.js`) so a reload keeps them; cleared on submit or after 14 days.
  Disclaimer: 3 key points ticked + full text scrolled to the end before the accept box unlocks.
  Upload boxes that take several files add to the list when used again ("Add more", Remove per file). Step 1 opens with the
  owner's "Before you start, please prepare for the following:" checklist (PREP_CLASSIC / PREP_CAMPAIGN in ProjectForm.js).

- Checkout has Cloudflare Turnstile (`lib/turnstile.js`, widget above Submit) when NEXT_PUBLIC_TURNSTILE_SITE_KEY and
  TURNSTILE_SECRET_KEY are set in Vercel; the order API refuses orders without a valid token. QuickBooks errors log intuit_tid.

- Terms of Service (/terms) and Privacy Policy (/privacy), owner-approved Oct 2026 (`components/LegalPage.js`, effective date there);
  linked in the footer and above Submit on checkout.

- Owner decisions Oct 19 (site review): no "budget-friendly"; FAQ says cancel free before we start the project;
  card charge phrase everywhere = "when we start your project"; earliest in-hand date 6 business days; extras are offered only at checkout (owner):
  an "Add extras" card on Review & pay above the card (CHECKOUT_EXTRAS in lib/packages.js, priced per video, quote ones
  flagged; saved in brief.extras and added to price_cents); the homepage only mentions it. Extra formats: checkboxes under
  Orientation (`extraFormatsCost`, $450 x videos, brief.extra_formats); style renamed "3D animated characters" (no Pixar);
  intro pricing stays open-ended; no testimonials yet. Header nav collapses into a menu button below 1120px.

- AI limits (owner decided): no custom characters to client specs, no look-alikes of real people, no celebrities or
  copyrighted characters; exact product looks need the client's real photos/footage. Shown in Not included, FAQ, form.

- Site check: `npm run check:site [url] [out-dir]` (scripts/site-check.mjs) screenshots the site on phone + desktop
  and checks loading, errors, images, sideways scroll, prices (from lib/packages.js), promise tiles, 5 How it works
  steps, order form steps, missing-field list, disclaimer, terms and privacy pages, admin login and that the order API refuses an empty
  order. It never submits an order. A weekly Routine (Mondays 8:56am ET) runs it against the live site and also reviews the screenshots
  by eye. Update the script's expectations when content changes on purpose.

- Homepage order (owner, Oct 20): hero, Work ("See what's possible", style captions), Why Mint 35 (3 icon benefits +
  "Perfect for" chips), Powered by Mint Media (real logo + link), How it works, What's included ("Fixed scope. Focused results."),
  Packages (+ formats box, "First cut in 5 business days once production starts. Final video in about 8."), FAQ (incl. "What counts as a revision?"), final CTA repeats "Powerful video. Simplified." Mint 35 vs Mint Media stays a pop-up
  (CompareModal), opened from How it works, What's included and Packages. Footer: Mint 35 logo + real Mint Media logo.
  Blocks fade up as they scroll in (`components/ScrollReveal.js`, homepage only, off for reduced motion); the site check scrolls
  through before its full-page shot.
- Scope wording (owner, Oct 21): Single 35 and Campaign 3 list "Script approval" (Campaign 3: one per video); Momentum Pack:
  "Script and 1 sample video to approve first", "1 revision round on the first video" (the other 3 follow the approved look; matches Terms §4).
  Customer word is "video format" (not orientation/export).
- Momentum two-step approval (owner, Nov 2; migration 20261102000000_sample_files.sql adds file kind `sample`): new Momentum jobs get
  brief.review_stage 'script' at order; both steps run in_progress -> script_sent. Approving the script (client or admin "Mark script
  approved") goes back to in_progress with review_stage 'sample'; approving the sample goes to in_production. Progress has "Skip the
  script for this job" (skipScriptStep). Helpers in lib/status.js: reviewStage(job), reviewKind(job) ('sample' file kind at the
  sample step), scriptWord(job), forPackage(label, job); pass the job, not just the package. Momentum jobs ordered before Nov 2 have no
  review_stage and keep the old flow (sample video only, shared as kind 'script') unless the team clicks "Add a script step" (addScriptStep).

- Team sign-in (Oct 21): owner adds a teammate with name + email only; they get an invite email (Resend, `lib/passwordLink.js`)
  with a one-time link to /admin/set-password. Login has "Forgot password?" (/admin/forgot). Links come from
  auth.admin.generateLink (recovery) as ?token=hashed_token; the token is only verified (verifyOtp) when the form is
  submitted, so email link scanners can't use it up. Team page has "Send set-password link" per teammate.

- Admin job pages (Oct 21): /admin/projects/[id] is an order hub with 4 tiles (Project overview, Billing & payment, Progress,
  Communications), each opening its own tab page (project/, billing/, progress/, communications/; tab bar in layout.js).
  All load the whole order via `_lib/order.js` (loadOrder, React cache). Progress holds the next-step buttons: steps that email
  the client show the exact email (`customerNotice` in lib/notices.js, same function moveStatus sends) plus an optional personal
  line (also saved as a team message); delivery steps (script/first cut/final) include the share box (link, text or file).
  updateJob only changes the fields a form sends (price on Billing, assignee on Communications, due date on Progress).
  Progress shows "First cut by" (due_date) and "Final by" (latest in-hand / launch) with business-day countdowns
  (`businessDaysUntil` in lib/dates.js), and a Deliverables checklist (`deliverables()` in _lib/text.js): script, first cut,
  final, plus extra formats (kind `extra_format`, labeled by shape) and the 15-sec cutdown (kind `cutdown`) as separate files;
  subtitles are noted as part of the video. Kinds added in migration 20261022000000_more_deliverables.sql.
  Sending the script / first cut / final is blocked until one is shared (button disabled + moveStatus refuses), after a first cut
  went out with nothing on the client page (Oct 26). Every client email from moveStatus/resendNotice is logged as an `email` event
  {to, subject, ok, error}; a failed send warns the team, and Progress has "Email the client again" with the last email's status.
  Client emails sent from admin are editable before sending (owner, Oct 30): step emails, "Email the client again" and add-on
  Confirm/Decline show Subject + Message (greeting and body as plain text, prefilled with the standard wording) and a live preview
  (EmailEditor in EmailPreview.js). Receipt, project page link, sign-off and footer stay fixed. Unedited text sends the standard HTML.
  Shared pieces in lib/emailParts.js (esc, toText, FOOTER_*, MESSAGE_SLOT/fillMessage/messagePart, addonEmail).
  Client greetings use the full name entered (greetName in lib/emailParts.js; owner, Nov 25: "Hi Bnos Esther Malka", not "Hi Bnos").
  Every client email is BCC'd to hello@mint35.com only (owner, Oct 30; EMAIL_COPY_TO overrides); sendEmail({copy:false}) for internal mail.
  Team notifications (new orders, client messages, add-on requests, added files) go to hello@mint35.com (owner, Nov 1;
  TEAM_NOTIFY_EMAIL overrides). hello@mint35.com is a Google Workspace alias of info@mintmediallc.com; EMAIL_REPLY_TO is set to it in Vercel.

- Discount codes (Oct 22): Admin → Discounts (owner creates/turns off; % or $ off, packages it applies to, use limit, last day,
  note). Table `discount_codes` + `claim_discount()` (migration 20261022010000_discount_codes.sql). Checkout "Have a discount
  code?" on Review & pay calls /api/discount for a preview; the order API re-checks, claims one use, and lowers each video's
  price_cents (math in lib/discounts.js, shared). Saved as brief.discount {code, label, cents}; Billing shows a discount line.
  Discount covers package + checkout extras, not later add-ons.

- Sales tax (owner, Oct 22): NJ 6.625% only on orders with a New Jersey billing address (`lib/tax.js`, SALES_TAX_RATE,
  TAX_STATE). Step 1 asks for a billing address (saved per job as brief.billing {line1, line2, city, state, zip}); other states
  get brief.tax {exempt:false, rate:0, outside:true} and no exempt box. NJ orders are taxed unless the client ticks "My organization is
  tax-exempt" at checkout, picks a reason (EXEMPT_REASONS) and optionally uploads a certificate (file kind `tax_exempt`,
  migration 20261022020000_tax_exempt_files.sql). Saved per job as brief.tax {exempt, reason, rate}; price_cents stays pre-tax.
  Charges (job and later add-ons) add tax via withTax/jobTaxRate; jobs without brief.tax (ordered before Oct 22) stay untaxed.
  Billing → "Client is tax-exempt? Remove sales tax" (owner, Nov 26; setTaxExempt, TaxExempt in ClientForms.js): for NJ jobs not charged yet,
  the team can mark the order exempt with a reason (brief.tax {exempt, reason, rate: 0, set_by_team}) or turn tax back on; logged as notes.
  Shown at checkout, in emails/receipts, on the client's page (incl. tax) and on admin Billing/Project. The certificate upload has no
  "Optional" tag (owner's call) but is still not required.

- File retention (owner, Oct 26; `lib/retention.js`, daily Vercel cron vercel.json -> /api/cron/delete-files, needs CRON_SECRET):
  files clients send (logo, brand images/materials, design files, media, references) are deleted once the job has been Delivered
  7 days and the file is 7 days old (deliveries before RETENTION_START, Oct 26, count from then, so Agudah gets its full 7 days); uploaded deliverables (script, cuts, final, extras) are deleted 90 days after delivery while
  clients are told 60 (owner's choice). Shared links, tax-exempt certificates and team files stay. Shared order-wide files wait
  until every job using them is due. Logs `files_deleted` / `deliverables_deleted` events. Delivery email, the client's page and
  /privacy: "deleted 7 days after you receive all your final files"; "final videos are available on your project page for 60 days".
- Branding (owner, Oct 26): Terms §9 and the FAQ "Who owns the video?" say Mint 35 reserves the right to add a small Mint 35
  logo at the end of videos and to show them in its online portfolio (replaced the old "unless you ask us in writing" opt-out).
  Admin has Download all for files sent with the order and for each added batch.
- Clients can add photos/videos/links from their project page at any stage except declined/cancelled (`canAddFiles`). Once past
  PRE_PRODUCTION_STATUSES a pop-up warns that new files may not be included; the team is emailed for every upload or link
  (subject notes the stage when late).

- Custom offers (owner, Nov 25; migration 20261125000000_custom_offers.sql, table `custom_offers`): Admin → Offers (any team member, owner Nov 25) makes a
  package for one client (name, email, org, package name, what's included, videos 1–20, price, note, last day; default 30 days,
  OFFER_DAYS) and emails a private link /start?offer=<token> (offerEmail in lib/offerEmail.js, BCC hello@ as usual; Copy link too).
  The link skips the cart: an offer card (OfferFlow in app/start/StartFlow.js) + the usual ProjectForm (offerToken, prefill), classic
  questions, extras priced per offer video, no discount codes. The order API (findOffer in lib/offerServer.js) uses the offer's title as
  `package`, saves brief.offer {id, title, items, videos, price_cents}, and claims the offer (status 'ordered', order_id) so each link
  orders once. jobPackage(j) in lib/offers.js prices custom jobs for Billing and QuickBooks (item "Custom package", OFFER_ITEM;
  the bookkeeper needs that product/service). Withdraw / Reopen / Email again on the Offers page. Momentum-style (fundraiser) offers aren't supported.

- Client details are editable (owner, Nov 26: an order came in with "Mint Media" as the organization): Project tab → Client → Edit
  client details (updateClient, ClientDetails in ClientForms.js) changes first/last name, email, cell and organization on every job in
  the order and logs the change. The job header shows the organization, else the name.
- Mark completed (owner, Nov 25): some work happens outside the system, so Progress has "Finished outside the system? Mark completed"
  (MarkCompleted.js -> markCompleted in app/admin/actions.js) on any ACTIVE job: moves it to Delivered with no client email, no card
  charge (warns when a saved card wasn't charged) and no final file needed; logged as a status event {offline: true, note}. Retention
  treats it like any delivery (client files deleted 7 days later). The client's page then says "Your project is complete" when no
  final files are shared.

## Planned (owner asked)
- Homepage samples (owner, Nov 25 redesign: "taking up too much room"): one swipeable row (components/WorkStrip.js) from WORK in
  lib/samples.js, in display order. Every card the same height (--wh 320px, 280px on phones), title + style over the bottom of the
  video, arrows on desktop, swipe on phones (wide videos trimmed at the sides on phones until played); videos play in place.
  Shorts take `vertical: true` (9:16, YouTube oardefault cover). A Momentum Pack shows as one series card ({series: true, title, kind,
  videos: [{id, label}]}) with a short label under each video and no "1 of 4" numbering (owner: Orlando Torah Academy only made 2:
  "50% there" t5hypa-rZT0, "Goal reached!" -cZfgsGZOPA). Add a video to its `videos`.
  Second series (owner, Dec 31): Bnos Esther Malka, all four (Campaign video OgaUezL4uqE first per owner, then We're live! 9HkHT-DZgD8,
  50% there! p14AHsgB9rk, We did it! BXp8htzYcPY), second in the row after AllFit. ScrollReveal fades the whole row, not each card.
  Style sample still missing for "Animated graphics & text" (owner will send); add the YouTube id as `sample` in STYLES (`lib/intake.js`).
- Twilio texting / WhatsApp alerts (after launch): the form's alert choice is hidden and sends 'email'; restore it
  in ProjectForm step 1, then send alerts per `alert_channel` at each job step. Add SMS wording back to /terms and /privacy.
- Automated customer emails at each job step, once the site is confirmed.
- QuickBooks bookkeeping sync (built Nov 12 2026 with the bookkeeper's answers; `lib/qbBooks.js`): every admin card charge (Start job,
  confirmed add-on) also creates a QBO sales receipt. One customer per client (company, else the person; no sub-customers), DocNumber
  M35-#### (add-ons M35-####-A<id4>, also the duplicate guard), lines = the bookkeeper's items by exact name (packages, Extra format,
  15-second cutdown, Subtitles, Extra revision round, Rush delivery; discounts/team price changes on "Price adjustment"). Tax "like a
  regular invoice": lines TAX + TxnTaxDetail.TotalTax override with the tax we charged (exempt/out of state: NON). CreditCardPayment
  CCTransId = Payments charge id + TxnSource IntuitPayment so QBO matches the deposit and fee itself (Intuit eCommerce guide).
  Logged as `qb_sync` events; Billing shows the status per charge with Try again (retryQbSync). Never blocks a charge.
  Needs the accounting scope: the owner reconnects QuickBooks in Settings once; "Connect for payments only" is the fallback.
  Charges before Nov 12 (e.g. Agudah, Chasdei Chashi L'Kallah Nov 2) were entered by hand and are not synced.

# Affordable Counselling — Gentle Beginnings

GitHub + Cloudflare Pages launch guide • prepared 3 November 2026

A buildless HTML/CSS/JavaScript website with a Cloudflare Pages Function for contact enquiries. No WordPress, database, paid theme or build framework is required. This is source code and setup instructions; no accounts, mailbox, DNS records or live deployment have been created for you.

The design follows the original Gentle Beginnings green/cream palette, headline, affordability band and three-step journey. A lightweight botanical illustration replaces the mock-up’s illustrative room photo. Replace it with a genuine photograph of Donna’s room when available. No invented reviews, qualifications, membership numbers or fee amounts have been added.

## 1. What you are setting up

| Service | Purpose |
|---|---|
| GitHub private repository | Stores and versions the website source |
| Cloudflare DNS + Pages | Domain DNS, HTTPS and website hosting |
| Cloudflare Pages Function | Validates contact forms on the server |
| Cloudflare Turnstile | Helps reject automated spam |
| Resend | Delivers form notifications to Donna |
| Purelymail (or Zoho) | Donna’s inbox and normal outgoing replies |

Cloudflare Pages, low-volume Functions, Turnstile and Resend have free tiers. Purelymail’s simple plan is US$10/year, subject to its usage policy and any applicable taxes/currency charges. Domain renewal is additional. Check the providers’ current terms at signup. This guide uses Purelymail as a concrete low-cost mailbox route; Zoho can replace it without changing the website code.

Website mail flow: visitor submits → Cloudflare verifies → Resend sends → Donna receives in her mailbox → Donna clicks Reply. The From address belongs to your verified website sending domain; Reply-To is the enquirer. The visitor cannot choose another notification recipient. There is no automatic email to the visitor in this version and no website message database.

## 2. Extract the files

Unzip the download on your computer. Open the `affordable-counselling` folder. Its contents belong at the TOP LEVEL of your GitHub repository, rather than inside another nested folder.

| File/folder | Purpose |
|---|---|
| `public/index.html` | Homepage and contact form |
| `public/styles.css` | Responsive styling |
| `public/app.js` | Form submission and success/error handling |
| `public/config.js` | Public Turnstile site key |
| `public/assets/botanical.svg` | Local botanical artwork |
| `public/privacy.html` | Privacy notice draft to complete |
| `public/_headers` | Security headers and temporary noindex |
| `public/_routes.json` | Runs Functions only for `/api/*` |
| `public/robots.txt`, `sitemap.xml` | Search engine configuration |
| `functions/api/contact.js` | Server-side email handler |
| `tests/contact.test.js` | Automated handler checks |
| `package.json` | Enables the test command; no dependencies |

Only `public` is published as static content. The `functions` folder MUST remain beside `public` at the repository root. Do not upload only the HTML file: the form, styles and security depend on the accompanying files.

## 3. Review the content before launch

1. Check Donna’s name, adult age range, online and Herne Bay availability, and description of her qualification.
2. The Fees section currently asks people to enquire. Add the agreed price, session length and reduced-rate terms when confirmed. The old £20–£40 discussion has not been treated as a final fee policy.
3. Add a realistic reply timescale to the contact section and success text in `public/app.js` if Donna can commit to one.
4. Complete every bracketed item in `public/privacy.html`, then remove the yellow draft paragraph. Confirm the legal business identity, enquiry retention period, processing basis, arrangements for any sensitive information disclosed, provider details and international processing arrangements. This draft does not establish compliance by itself.
5. Ask only for brief initial enquiries; use a separate suitable process for detailed client intake and records. The optional message field still means sensitive details could be volunteered.
6. Decide who can access Donna’s mailbox and enable two-factor authentication on the business accounts. Avoid putting real enquiries in GitHub, screenshots, debugging logs or analytics.
7. No analytics or advertising pixels are installed. If adding them later, reassess the privacy and consent arrangements.

The form starts disabled and the site asks search engines not to index it. These are staging safeguards, NOT access control: a deployed Pages URL is public unless you separately protect it.

## 4. Put the domain’s DNS on Cloudflare

1. Sign in to https://dash.cloudflare.com/ and add `affordablecounselling.co.uk` as a domain/site. Choose the Free DNS plan.
2. Let Cloudflare scan existing DNS records. Compare its imported records with your current DNS provider. Preserve existing email MX, TXT, verification and other service records that are still needed.
3. If DNSSEC is active at your old provider, follow Cloudflare’s DNSSEC migration instructions before changing nameservers; a stale DS record can break the domain. Re-enable correctly after migration.
4. Cloudflare supplies two authoritative nameservers. Copy the EXACT names shown in your account.
5. At the company where you registered the domain, open the domain’s nameserver settings. Replace the old nameservers with those two Cloudflare nameservers.
6. Wait until Cloudflare shows the domain as Active. DNS changes may take time to propagate.
7. You do NOT need to transfer the domain registration to Cloudflare. Continue renewing it with your registrar.

Official DNS setup: https://developers.cloudflare.com/dns/zone-setups/full-setup/setup/

## 5. Create Donna’s business mailbox

Purelymail route:

1. Go to https://purelymail.com/ and create the account. Select the appropriate simple pricing option after reviewing the current terms.
2. In its domain setup area, add `affordablecounselling.co.uk`.
3. Copy the exact verification, MX, SPF and DKIM records from the provider’s setup screen into Cloudflare → your domain → DNS → Records. Follow the provider’s priorities and names exactly. Do not guess record values.
4. Replace obsolete root-domain MX records only when you are ready to switch receiving mail. If there is already working email, arrange its migration first.
5. Mail-related CNAME records should be DNS-only where the provider requires it; MX and TXT records are not proxied.
6. Ensure there is only ONE SPF TXT record at each hostname. Merge authorised senders if necessary rather than creating duplicate SPF records. Configure DMARC according to the provider guidance and check delivery before tightening enforcement.
7. Complete domain verification and create one mailbox, for example `info@affordablecounselling.co.uk`.
8. If wanted, add `help@` and `donna@` as aliases delivering to that mailbox. Configure and test any alias used as a sending identity; receiving aliases alone do not prove sending is configured.
9. Open the provider’s webmail and send a test to your personal email. Reply from the personal account. Verify both directions and spam folders.
10. Add the mailbox to Donna’s phone or Outlook using the exact IMAP/SMTP settings from the provider. Use IMAP to keep devices synchronised.

Do not enable Cloudflare Email Routing on the root domain when Purelymail or Zoho owns the root MX records. Competing root MX configurations can misroute incoming mail.

Zoho alternative: https://www.zoho.com/mail/zohomail-pricing.html — free plan availability depends on data centre; it lacks normal IMAP/POP access. Use Zoho’s own interface if choosing that plan. If using Zoho, replace the mailbox provider reference in the privacy notice.

## 6. Create the GitHub repository

1. Sign in to https://github.com/.
2. Create a new repository called `affordable-counselling`. Private is suitable. Select a README if GitHub needs an initial commit; replace it with this one during upload.
3. Select Add file → Upload files. Drag in the CONTENTS of the extracted `affordable-counselling` folder, including `public`, `functions`, `tests`, `package.json` and this README. Ensure `.gitignore` is also included if your operating system hides it.
4. Commit to `main` with a message such as `Add Gentle Beginnings website`.
5. Check that you can see `public/index.html` and `functions/api/contact.js` in the expected folders.
6. Do not turn on GitHub Pages. GitHub stores the code; Cloudflare Pages hosts and runs it.

Git users can instead initialise this folder locally and push to a new empty repository:

```bash
git init
git add .
git commit -m "Add Gentle Beginnings website"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/affordable-counselling.git
git push -u origin main
```

Replace YOUR-USERNAME. Never commit API keys, `.env` or `.dev.vars` files.

## 7. Connect Cloudflare Pages to GitHub

1. In Cloudflare, open Workers & Pages.
2. Choose Create application and the Pages/Git import route (wording may vary). Choose Import an existing Git repository / Connect to Git.
3. Connect GitHub and authorise access to only the repository needed.
4. Select `affordable-counselling`.
5. Use these build settings:

| Setting | Value |
|---|---|
| Project name | `affordable-counselling` or an available name |
| Production branch | `main` |
| Framework preset | None |
| Build command | `exit 0` |
| Build output directory | `public` |
| Root directory | Leave blank (repository root) |

6. Deploy. Cloudflare should discover `functions/api/contact.js` automatically.
7. Open the exact `https://YOUR-PROJECT.pages.dev` address Cloudflare supplies. Do not assume the project name was available.
8. Check the homepage, navigation, FAQ expansion and privacy page. At this point the form is intentionally unavailable.

Use Git integration, not dashboard drag-and-drop of the static folder: the server Function must be deployed as well.

Official references:
- https://developers.cloudflare.com/pages/get-started/git-integration/
- https://developers.cloudflare.com/pages/configuration/build-configuration/
- https://developers.cloudflare.com/pages/functions/get-started/

## 8. Connect the real domain and HTTPS

1. Open the Pages project → Custom domains → Set up a custom domain.
2. Add `affordablecounselling.co.uk` and follow the prompts. With the zone active in the same account, Cloudflare can create the required DNS record.
3. Add `www.affordablecounselling.co.uk` through the same Custom domains screen.
4. Wait for both domain statuses and certificates to become Active. Confirm both open over HTTPS.
5. Do not manually add only a CNAME without registering the hostname in Pages first.
6. Optionally redirect `www` to the root domain using Cloudflare’s redirect rules. Keep the rule scoped to the `www` hostname, preserving path and query string; do not redirect the root domain to itself.
7. Enable Always Use HTTPS for the zone once certificates are active. Do not use Flexible SSL as a workaround for errors.

Official reference: https://developers.cloudflare.com/pages/configuration/custom-domains/

## 9. Set up Resend for website notifications

1. Create an account at https://resend.com/.
2. Add a sending domain: `forms.affordablecounselling.co.uk`. Using a subdomain separates the form’s delivery configuration from Donna’s normal mailbox.
3. Copy the exact DNS records shown by Resend into Cloudflare. These can include DKIM TXT and bounce/return-path SPF and MX records at subdomains.
4. Leave the root-domain MX records for Donna’s mailbox in place. Do not enable Resend inbound receiving for the root domain.
5. Wait until the sending domain is verified.
6. Create a sending-only API key, restricted to this sending domain if available. Store it in your password manager; it goes in Cloudflare secrets, not GitHub.
7. Use `Affordable Counselling Website <website@forms.affordablecounselling.co.uk>` as CONTACT_FROM and `info@affordablecounselling.co.uk` as CONTACT_TO.
8. Turn off open/click tracking for these enquiry notifications. Review the provider’s retention and processing settings for the privacy notice.

Resend will accept sends only to permitted recipients until the domain/account setup is complete. Successful API acceptance means queued for delivery, not guaranteed inbox arrival. Monitor delivery failures/bounces in Resend.

Official reference: https://resend.com/docs/api-reference/emails/send-email

## 10. Create the Turnstile widget

1. In Cloudflare, open Turnstile → Add widget.
2. Name it `Affordable Counselling contact`.
3. Add these allowed hostnames, without `https://` or paths:
   - `affordablecounselling.co.uk`
   - `www.affordablecounselling.co.uk`
   - The exact `YOUR-PROJECT.pages.dev` hostname if you will test there.
4. Choose Managed mode. Leave optional pre-clearance off for this simple form.
5. Copy the public Site Key into `public/config.js`, replacing `REPLACE_WITH_TURNSTILE_SITE_KEY` and retaining the quotation marks.
6. Keep the Secret Key private. Add it in the next step.
7. Commit the public site-key change to GitHub. It is safe for the Site Key to be public; the Secret Key is not.

The server verifies the token, expected `contact` action and exact hostname. Do not use test keys on the live site.

Official reference: https://developers.cloudflare.com/turnstile/get-started/server-side-validation/

## 11. Add the Cloudflare variables and secrets

Open the Pages project → Settings → Variables and Secrets (or Functions / environment variables, depending on the dashboard version). Select the Production environment.

| Name | Type | Value |
|---|---|---|
| `RESEND_API_KEY` | Secret/encrypted | Your Resend sending key |
| `TURNSTILE_SECRET_KEY` | Secret/encrypted | Your Turnstile secret |
| `CONTACT_TO` | Text | `info@affordablecounselling.co.uk` |
| `CONTACT_FROM` | Text | `Affordable Counselling Website <website@forms.affordablecounselling.co.uk>` |
| `ALLOWED_ORIGINS` | Text | See below |
| `CONTACT_ENABLED` | Text | `false` initially; change to `true` after completing the privacy notice and mailbox setup |

ALLOWED_ORIGINS is a comma-separated list with no trailing slashes:

```text
https://affordablecounselling.co.uk,https://www.affordablecounselling.co.uk,https://YOUR-PROJECT.pages.dev
```

Replace YOUR-PROJECT with the actual Pages hostname, or omit that entry if testing only on the real domain. No wildcards. The allowed origins and Turnstile allowed hostnames must agree.

After saving variables/secrets, trigger a fresh production deployment (Deployments → retry/redeploy, or make a GitHub commit). Existing deployments do not automatically acquire every configuration change. If only a Preview environment was configured, the production form will remain unavailable. Leave arbitrary branch-preview deployments disabled for enquiries unless separately configured and approved for that hostname.

Official reference: https://developers.cloudflare.com/pages/functions/bindings/

## 12. Test end to end before promoting

1. Complete the privacy notice and verify the business inbox works.
2. Set CONTACT_ENABLED to `true` and redeploy.
3. Visit the actual HTTPS website. Complete the form with your own test name/email, with a short non-sensitive test message. Do not use real client details.
4. Confirm the submit button becomes available after the security check.
5. Send once. Check that the page reports submission and does not erase details on an error.
6. Verify the notification actually arrives in Donna’s mailbox, not only in Resend’s Sent list. Check spam/junk.
7. Click Reply in Donna’s mailbox. The To field must show YOUR test email, not `website@forms...`. Send the reply and verify its sender is the business address and that you receive it.
8. Test telephone preference: the form must require a number if telephone is chosen.
9. Check the website on a phone and desktop, including the form, privacy link and FAQ accordions. Use keyboard Tab navigation as well.
10. Confirm direct emails to `info@` and any aliases work independently of the form.
11. Test a provider failure on a staging configuration (for example a temporary invalid key): the form should show a failure, never a false success. Restore the key and redeploy before launch.
12. Run `npm test` with Node 20+ if you want to repeat the included automated checks. They use mocked providers and do not send real email.

The supplied handler passed 10 automated checks for origin restrictions, disabled configuration, validation, payload limits, honeypot, invalid captcha, hostname validation, reply routing and provider failure. The desktop page and FAQ were also checked in a browser. Live Cloudflare/Turnstile/Resend delivery requires your configured accounts and has not been tested here. Test mobile layout on your device before launch.

## 13. Enable indexing and promote

1. Remove `X-Robots-Tag: noindex, nofollow` from `public/_headers`.
2. Replace `public/robots.txt` with:

```text
User-agent: *
Allow: /
Sitemap: https://affordablecounselling.co.uk/sitemap.xml
```

3. Remove the `<meta name="robots" content="noindex">` line from the completed privacy page if you want it indexed.
4. Commit these changes and verify the new production deployment. Check the sitemap opens.
5. Register the domain in Google Search Console, add its TXT verification record in Cloudflare, and submit `sitemap.xml`.
6. Set up Google Business Profile if the face-to-face practice meets Google’s eligibility criteria. Use consistent business details and a real photograph.
7. Consider adding agreed fees, Donna’s genuine portrait and verified professional register details before buying advertising.
8. Keep raw enquiry text, email addresses and health information out of Google Analytics or advertising events. This starter includes no such integrations.

## 14. Everyday administration

Donna reads and replies to enquiries in her business inbox. No website dashboard is required. Create inbox folders such as New enquiries / Replied / Closed if helpful. Apply the agreed retention policy, including sent mail and provider-held copies where relevant.

For site edits: change files in GitHub → commit to `main` → Cloudflare deploys automatically. For configuration/secrets: change them in Cloudflare → redeploy. For a bad code release: revert the GitHub commit or use Pages’ rollback option, then align the repository with the intended version.

Send a test enquiry periodically and after DNS, mailbox or form changes. Check Resend delivery status if expected messages are missing. Turnstile reduces automated spam but is not a full per-person rate limiter; if abuse occurs, add a Cloudflare rate-limiting control appropriate to your plan and avoid logging message bodies. Use a sending key restricted to the one domain.

## Troubleshooting

| Symptom | Check |
|---|---|
| Homepage 404 | Output directory must be `public`; `public/index.html` must exist |
| Form unavailable before security widget | Replace the site key in `public/config.js` and redeploy |
| Form says temporarily unavailable | Production secrets/variables missing, CONTACT_ENABLED not `true`, or deployment not refreshed |
| Security check fails | Real key pair, allowed hostname, matching action and origin |
| `/api/contact` returns 404 | `functions/api/contact.js` must be at repository root alongside `public`; deploy with Git integration |
| 403 on form | ALLOWED_ORIGINS must include the exact HTTPS origin used |
| Submission accepted but no inbox message | Resend delivery/bounce status, mailbox spam rules, MX and sender authentication |
| Donna’s replies go to wrong address | Inspect Reply-To in notification; do not change it to the website sender |
| Business email stopped after DNS change | Restore intended mailbox provider root MX/SPF/DKIM; remove conflicting root routing configuration |
| Domain 522 / certificate pending | Associate domain in Pages first, then check DNS, conflicting records and restrictive CAA entries |
| Site not appearing in Google | Remove staging noindex/robots block and request indexing; inclusion is not immediate or guaranteed |

## Provider documentation

- Cloudflare Pages: https://developers.cloudflare.com/pages/
- Custom domains: https://developers.cloudflare.com/pages/configuration/custom-domains/
- Turnstile: https://developers.cloudflare.com/turnstile/
- Resend: https://resend.com/docs
- Purelymail: https://purelymail.com/ and https://purelymail.com/pricing
- Zoho alternative: https://www.zoho.com/mail/zohomail-pricing.html
- ICO guidance: https://ico.org.uk/for-organisations/

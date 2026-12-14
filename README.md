# Affordable Counselling with Donna

The complete floral website for affordablecounselling.co.uk. Use **Cloudflare Workers with Static Assets**, connected to GitHub. There is no separate Pages project, database, external form service or paid form subscription. The Worker serves the site, validates Turnstile and emails a single verified destination using Cloudflare Email Service. It does not send automatic replies to visitors.

## 1. Prepare the accounts

1. Extract the ZIP. Use a dedicated GitHub repository, preferably private. In an existing repository create a branch first and keep a copy of any existing work. Upload the **contents** of this folder. At the repository root you should see README.md, settings.json, package.json, wrangler.jsonc, build.mjs, worker.mjs, site/ and tests/. Do not upload the ZIP itself or put these inside another folder. Keep .gitignore if using Git. No credentials belong in the repository.
2. Use the Cloudflare account that manages DNS for affordablecounselling.co.uk. Cloudflare Email Service requires Cloudflare DNS. If migrating nameservers, first record and verify every existing DNS entry, especially mail, SPF, DKIM and DMARC. Leave current website records alone until cutover. Confirm info@affordablecounselling.co.uk can receive **and reply**. The website does not create a mailbox.
3. In Cloudflare, open Compute → Email Service → Email Sending → Onboard Domain. Set up **notify.affordablecounselling.co.uk** as the sending subdomain. Review the proposed authentication and bounce records, then wait for verification. The sender is website@notify.affordablecounselling.co.uk. Do not replace the main domain’s MX records or enable incoming Email Routing just to send mail.
4. In Email Service → Destination Addresses add Donna’s actual private receiving mailbox and click the verification email. Use the real inbox behind any forwarding alias, with access limited to Donna. Enable two-step verification. Sending to a verified destination is free under the current Workers Free terms. If your account does not offer sending yet, leave the form disabled and use the email link while resolving availability. No paid upgrade is required for the email link.

## 2. Connect the repository for testing

In Cloudflare Workers & Pages create a **Worker** by importing the GitHub repository. Select the production branch (usually main). Set the Worker name to **affordable-counselling**, matching wrangler.jsonc.

| Setting | Value |
| --- | --- |
| Root | Repository root |
| Build command | npm test |
| Deploy command | npx wrangler@4 deploy |
| Node | 22 or 24 (set NODE_VERSION to 22 if needed) |
| Output | Managed by wrangler.jsonc. No Pages output field. |

The build creates public/ from site/ and settings.json and runs the tests. Wrangler also regenerates public/ on deployment. Never edit public/ directly. Leave live false. Note the actual hostname, e.g. affordable-counselling.YOUR-SUBDOMAIN.workers.dev. This test URL is internet accessible. The noindex setting discourages indexing but is not access control. Use only approved public details and dummy enquiries. Use Cloudflare Access if the test must be private.

## 3. Enable the form

1. Create a free **Managed** Turnstile widget. Add the exact Worker hostname, affordablecounselling.co.uk and www.affordablecounselling.co.uk without https or paths. Leave pre-clearance off. Put the **public site key** in turnstileSiteKey in settings.json. Keep the secret key out of GitHub.
2. On the Worker, open Settings → Variables and Secrets. Add these two encrypted **runtime secrets**, not build variables. Save and deploy the changes.

| Secret name | Value |
| --- | --- |
| TURNSTILE_SECRET | Secret from the same Turnstile widget |
| CONTACT_TO | Verified receiving mailbox from step 1, without display name |

3. In settings.json keep live false while testing. Commit the site key. Confirm the new deployment finishes. With a blank site key the form is intentionally hidden. If required secrets are absent, the server refuses requests. No API key is required for the EMAIL binding.
4. Open the workers.dev address. Enter dummy details and a safe email you control, tick consent, complete the check and submit once. Verify the actual email arrives, including in junk. Compose a **new** email to the visitor’s address in the notification, using the practice account. Replying to the notification would target the website sender. Test the direct mail link separately. A successful form response means Cloudflare accepted the request, not guaranteed inbox delivery.
5. Check the enquiry on mobile and desktop, the menu, keyboard navigation, FAQ panels, every footer link and the error page. Try sending without consent. If blocked, check the exact hostname, matching Turnstile keys, sending domain, EMAIL binding, verified recipient and secrets. Check Email Service activity without logging request bodies. Avoid repeated retries if delivery is uncertain.

## 4. Complete the public information

Edit settings.json using plain text inside the quotation marks. Every field here is **public**. Never add client information, private keys or an unpublished personal address.

| Field | What to enter |
| --- | --- |
| controller | Donna’s full legal name or the correct entity responsible for the practice |
| businessAddress | Agreed public business contact address suitable for legal notices |
| mailProvider | Actual mailbox and forwarding provider names |
| transferDetails | A full sentence explaining actual overseas processing, safeguards and how to obtain a copy, checked against provider agreements |
| sessionDetails | A complete sentence covering who can attend, appointment length, location or online format, availability and access |
| retentionDays | Agreed deletion interval for unsuccessful enquiries. 90 is a proposed policy, not an automated deletion setting or statutory period |
| reviewDate | Date Donna approves the notice. Update when the wording changes |
| turnstileSiteKey | Public widget key only |
| live | false until testing and sign-off, then true without quotes |

Read LAUNCH-CHECKLIST.md before switching. Edit homepage wording in site/index.html and legal pages in build.mjs. Search the whole repository if changing fees, domain or public email. To change the notification recipient, update the verified destination and CONTACT_TO only.

## 5. Connect the domain when ready

1. With live still false, finish the test above. Have the final settings change ready. Under Worker → Settings → Domains & Routes, add **affordablecounselling.co.uk** and **www.affordablecounselling.co.uk** as Custom Domains when you are ready to switch. Check conflicts with existing web records first. Preserve mail records. Wait for HTTPS. The Worker redirects www to the main address.
2. Immediately commit live true and wait for a successful deployment. While false, form submissions are accepted only on the workers.dev test host. While true, only the main production domain accepts submissions and the workers.dev landing page redirects there. The build rejects missing entries in live mode.
3. Repeat the inbox test from the real domain and verify the privacy page, www redirect, /robots.txt and /sitemap.xml. Submit the sitemap to Google Search Console if desired. Turn off any unnecessary analytics, injected scripts and email address obfuscation. Keep Turnstile active.
4. If contact delivery fails, set turnstileSiteKey to an empty string and live to false for a temporary email-only, noindex build, or roll back to a previously tested Worker version. Revert the corresponding GitHub change so it stays fixed.

## Local maintenance

Node 22.12+ or 24. Run npm test from the repository root. No npm dependencies are required for the tests. For a local visual check run node build.mjs then npx wrangler@4 dev. Real submissions are blocked on localhost. Tests use mocked verification and mail. Keep secrets in Cloudflare. Review usage limits, provider terms and failed deliveries periodically. All requests currently pass through the Worker for hostname redirects, so account quotas apply.

## Official documentation

- [Git builds](https://developers.cloudflare.com/workers/ci-cd/builds/) and [custom domains](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/)
- [Email setup](https://developers.cloudflare.com/email-service/get-started/send-emails/), [subdomains](https://developers.cloudflare.com/email-service/configuration/subdomains/) and [verified destinations](https://developers.cloudflare.com/email-service/configuration/destination-addresses/)
- [Turnstile plans](https://developers.cloudflare.com/turnstile/plans/) and [server validation](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/)
- [Worker secrets](https://developers.cloudflare.com/workers/configuration/secrets/) and [limits](https://developers.cloudflare.com/workers/platform/limits/)

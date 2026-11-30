# INFINITUS Phase 3 Growth & Indexation Execution Playbook

This operational kit accompanies the **INFINITUS Website** codebase (`https://infinitus-seven.vercel.app`) for executing **Phase 3 (Authority, Outreach & Long-Term Growth)** alongside **Google Search Console indexation rectification**.

---

## 1. Google Search Console Indexation Rectification (Do Immediately After Vercel Deploys)

Based on the GSC screenshot (`Not found (404)` = `1`, `Crawled - currently not indexed` = `4`):

1. **Open Google Search Console → Indexing → Pages → "Not found (404)"**:
   - Inspect the flagged URL (`google81c09b924edbe299.html` or `/live`).
   - Legacy routes `/live` and `/home` now permanently redirect (`308`/`301`) to `/events` and `/`, and `google2a39299a494a8746.html` is live.
   - Click **"Validate Fix"** inside the `Not found (404)` report (once the stale URL is confirmed no longer linked anywhere; note removing old verification file `google81c09b924edbe299.html` as 404 is expected if replaced by `google2a39299a494a8746.html`).
2. **Open "Crawled - currently not indexed"**:
   - List the 4 URLs shown in GSC (commonly `/contact`, `/gallery`, `/events/<slug>`, etc.).
   - We expanded raw SSR content across **all 47 `/events/[id]` pages**, `/contact`, `/gallery`, and `/about` (`350–900+` words per page) plus `Event` schema `offers` and full sitemap `lastmod` timestamps.
   - Run **URL Inspection → Test Live URL → Request Indexing** on those 4 URLs, and click **"Validate Fix"**.
3. **Resubmit Sitemap**:
   - In **GSC → Sitemaps**, submit `https://infinitus-seven.vercel.app/sitemap.xml` (`69` URLs across core pages, `/blog`, all `15` articles, and all `47` events).

---

## 2. Official Club NAP & Directory Citation Block (Tasks 1.4 & 3.1)

Use identical details across Google Business Profile, RIT Clubs Directory, and education portals:

- **Name**: `INFINITUS — Mathematics Club of Rajalakshmi Institute of Technology`
- **Institution**: `Rajalakshmi Institute of Technology (RIT)`
- **City / State / Country**: `Chennai, Tamil Nadu, India` *(TODO(owner): Add exact street address, PIN code `600124`, and verified public phone number if applicable)*
- **Official Website**: `https://infinitus-seven.vercel.app`
- **Contact Email**: `infinitus@ritchennai.edu.in`
- **Instagram**: `https://www.instagram.com/infinitus_club.rit/` (`@infinitus_club.rit`)
- **Founded**: `2023`
- **Short Bio (<= 150 chars)**: `Official Mathematics Club at RIT Chennai organizing competitions, Scilab workshops, Mathspire, SHINKA, and peer problem-solving since 2023.`
- **Medium Bio (<= 350 chars)**: `INFINITUS is the student-led Mathematics Club of Rajalakshmi Institute of Technology (RIT), Chennai. Founded in 2023, the club hosts 47+ competitions, logic quests, applied computing workshops, and SHINKA — Strikers 2026 under a 29-member Core Committee.`

---

## 3. Outreach & Backlink Templates (Task 3.2)

### A. RIT Official Website Club Directory Listing
> **Subject**: Request to List INFINITUS Mathematics Club Website on Official RIT Portal
>
> Dear RIT Web & Student Affairs Team,
>
> We have launched the updated official portal for **INFINITUS**, Rajalakshmi Institute of Technology’s Mathematics Club (`https://infinitus-seven.vercel.app`), featuring our complete archive of 47+ campus events, Core Committee 2026–27 directory, gallery, and 15 student-authored mathematics & Olympiad preparation guides.
>
> Could we request an official link to `https://infinitus-seven.vercel.app` under the Student Clubs & Technical Societies section of `ritchennai.org`? We also welcome sharing upcoming symposium notices such as SHINKA — Strikers 2026.
>
> Warm regards,  
> INFINITUS Core Committee (`infinitus@ritchennai.edu.in`)

### B. Inter-College Math Club Collaboration & Mutual Link Exchange
> **Subject**: Inter-College Math Event Collaboration & Resource Exchange — INFINITUS (RIT Chennai)
>
> Hello [Club Name] Team,
>
> I’m reaching out from **INFINITUS**, the Mathematics Club at Rajalakshmi Institute of Technology, Chennai. Over the past three years we have hosted 47+ logic relays, Scilab workshops, Mathspire editions, and SHINKA — Strikers 2026.
>
> We’d love to collaborate on a joint weekend logic relay or cross-promote open competition preparation guides for students across Chennai (`https://infinitus-seven.vercel.app/blog`). Would your team be open to a quick call next week?
>
> Best regards,  
> INFINITUS Leadership | `@infinitus_club.rit`

---

## 4. YouTube & Social Launch Blueprint (Tasks 3.3 & 3.4)

### YouTube Channel Setup (`INFINITUS Math Club — RIT Chennai`)
- **Links to add in Channel About**: Website (`https://infinitus-seven.vercel.app`), Blog (`https://infinitus-seven.vercel.app/blog`), Instagram (`@infinitus_club.rit`).
- **Update `Infinitus/lib/site.js` `SOCIAL.youtube` and `SOCIAL.linkedin`** once URLs are created so sitewide `Organization` JSON-LD automatically includes both `sameAs` profiles.
- **First 6 Video Topics (5–7 min each)**:
  1. *Welcome to INFINITUS — Inside RIT Chennai’s Mathematics Club* (link `/about`)
  2. *How We Solve Relay & Olympiad Puzzles Faster (7 Heuristics)* (link `/blog/mathematics-problem-solving-techniques-and-tricks`)
  3. *SHINKA — Strikers 2026 Official Highlight Recap* (link `/blog/event-report-shinka-strikers-2026`)
  4. *Hands-On Scilab Simulation Basics for Engineering Students* (link `/events/scilab-workshop`)
  5. *How to Join INFINITUS Core Committee & Student Wings* (link `/blog/how-to-join-infinitus-math-club-at-rit`)
  6. *Core Members Share Their Journey: First Year to Leadership* (link `/blog/interview-series-infinitus-members-share-their-journey`)

---

## 5. Email Marketing Integration (Task 3.5)

The website now exposes a rate-limited, hardened intake route at `POST /api/newsletter` (`app/api/newsletter/route.js`) wired directly to `<NewsletterSignup />`.

- **Connect any ESP / Webhook (Resend, Buttondown, ConvertKit, Zapier/Make)**:
  - Set `NEWSLETTER_WEBHOOK_URL="https://..."` in **Vercel → Project Settings → Environment Variables**.
  - Incoming signups automatically `POST` `{ email, source, club: "INFINITUS RIT", subscribedAt }` to your webhook without any code changes.

---

## 6. Member & Participant Review Script (Task 3.6)

Share via WhatsApp / event feedback closes once Google Business Profile is verified:
> *"Thanks for participating in today’s INFINITUS session at RIT Chennai! If you enjoyed the event or learned something new, please leave a quick review on our Google profile [GMB Review Link] and subscribe to our Mathematics Digest at https://infinitus-seven.vercel.app/blog."*

---

## 7. Google Search Console Reprocessing Checklist (Site Name & Favicon Update)

After deploying the production build containing the `<head>` blocking metadata fix, homepage `WebSite` schema, and `48×48` / `96×96` / `192×192` / `512×512` favicons:

1. Verify property ownership via `/google2a39299a494a8746.html` in Google Search Console.
2. Submit `https://infinitus-seven.vercel.app/sitemap.xml`.
3. Open **URL Inspection** for `https://infinitus-seven.vercel.app/` → click **Test Live URL** → confirm canonical is `https://infinitus-seven.vercel.app/` and click **Request Indexing**.
4. Open **URL Inspection** for `https://infinitus-seven.vercel.app/about` → click **Test Live URL** → click **Request Indexing**.
5. Validate fixed 404/non-indexed reports under **Indexing → Pages**.
6. Monitor Google Search results over the following days/weeks for Google to refresh the selected site name (**INFINITUS**) and icon (**INFINITUS** crest). *(Google controls reprocessing frequency and display timing independently.)*


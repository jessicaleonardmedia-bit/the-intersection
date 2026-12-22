# Site update: design system pass

Changed
- index.html: plain web logo (name + Look both ways tag), hero tag removed, overprint discs in the hero, linked supporters line with the CBF added, CBF acknowledgement block with logo, Google Fonts link removed.
- style.css: design system colours (white ground, no green or cream), Overpass, Big Shoulders Display and Boston Traffic, black text on pink buttons, zebra band on the footer, Memphis confetti removed, page focus outline fix, inner page spacing.
- thank-you.html: rebuilt in the new look (the old file was cut off mid-stylesheet).

Added
- fonts/ (7 font files, self-hosted)
- cbf-logo-white.png

Deleted
- secret.html (superseded old site)

Not touched
- admin/ (Decap CMS). Wiring it up is a separate round.
- shazma-gaffoor.html and shazma-gaffoor.css (keeps its own styling).

# Dashboard round (merged with the design system pass)

Changed
- admin/config.yml: rebuilt. Three editable sections: Announcements, Episodes, People. Edits save as drafts and go live when published (delete the publish_mode line to skip that).
- admin/index.html: page title, noindex.
- index.html: announcement slot at the top of Home, a new Episodes page with nav and footer links that stay hidden until an episode is set to show, People cards read from the dashboard (the written cards stay as a fallback), Netlify login script only loads from invite and password emails.
- style.css: styles for announcements, episodes, and the optional role and bio on person cards, kept to the design system (yellow as edge and tag only, pink buttons).

Added
- content/announcements.json, content/episodes.json, content/people.json
- images/uploads/ (where dashboard uploads go)

# Footer logos round

Changed
- index.html, volunteer.html, easy-read/about.html: CBF taken out of the "With support from" line. New logo row in the footer with the Auspicious Arts Projects logo and the C31 logo.
- index.html only: CBF logo (linked to cbf.org.au) and the set sentence from grant clause 14.2E, now in the logo row. Volunteer and Easy Read pages no longer carry the CBF block.
- style.css: .cbf-ack and .cbf-logo replaced with .partner-logos, .partner-logo and .cbf-line. All logos 56px tall. Auspicious logo has clear space of one "A" width, per their guidelines.

Added
- images/logos/auspicious-arts-projects-white.svg (from the Auspicious kit, unaltered)
- images/logos/c31-white.png (white C31 logo)

# Easy Read About goes live

Changed
- easy-read/about.html: noindex removed, canonical tag added, footer heading "Elsewhere" changed to "Socials".
- index.html: "Read about the show in Easy Read" link at the top of the About section.
- sitemap.xml: /easy-read/about added.
- style.css: .easy-read-link style.

Not done yet
- Easy Read index page and footer link (planned once Contact and Volunteer Easy Read pages exist).
- index.html: pilot sentence on the About page now names the guests (Heti Mackallah, Aula Idris) and drops the host descriptors.

# Easy Read Contact and Volunteer

Added
- easy-read/contact.html and easy-read/volunteer.html, built from the About page template.
- images/easy-read/: ask, calendar, chat, choose, clock, come, communities, credit, email, email-back, email-send, form, guest, help, laptop, money, no-pay, share, skill, studio, team, tick, together, website-form (Mulberry, recoloured; no-pay is money with a cross).

Changed
- index.html: "Read how to get in touch in Easy Read" link under the Contact heading.
- volunteer.html: "Read about volunteering in Easy Read" link under the heading. "Community and access" group and its form row removed (community adviser, cultural consultant, Auslan interpreter, access consultant dropped for now). Community language translator moved to "Getting the word out".
- sitemap.xml: both new Easy Read pages added.


# Easy Read index and footer link

Added
- easy-read/index.html (served at /easy-read/): what Easy Read is, and links to the About, Contact and Volunteer Easy Read pages.

Changed
- Footer "Pages" list on index.html, volunteer.html and all three Easy Read pages: "Easy Read" link to /easy-read/.
- sitemap.xml: /easy-read/ added.

# Search round

Changed
- index.html: structured data (schema.org TVSeries) naming the show, its hosts, where it's made and its socials.
- shazma-gaffoor.html: search description, canonical link, Australian English.
- Photos recompressed (same size and look, smaller files): support-control-room.jpg, support-producers.jpg, support-studio.jpg, p1240718_1.jpg, Shazma_Gaffoor_Headshot_2026.jpg.

To delete on GitHub (not used anywhere)
- host_promo_website_vertical.png
- intersection_lockup_pink.png

# Crew access round (17 November 2026)

Changed
- index.html: after an invite or password email, people go to the page that matches their role (Executive Producer to /admin, Content Admin to /content-admin, everyone else to /crew/coming-up).
- admin/index.html: only Executive Producers stay on the full dashboard. Others are sent to their own page.

Added
- crew/coming-up.html: crew-only page listing approved and scheduled social posts from Notion, soonest first. Hidden from search.
- netlify/functions/coming-up.js: reads the Notion Posts database with a read-only key (NOTION_TOKEN and NOTION_POSTS_DB in Netlify settings). Sends titles, dates, pillar, content type, platforms and the approved caption and alt text (from the page body), an image preview (from Photos or videos, or an image in the page) for Approved and Scheduled posts only, to logged-in crew with a role.
- content-admin/: an Episodes-only dashboard for Content Admins.

Roles (Netlify Identity)
- Executive Producer: full dashboard, Coming up.
- Content Admin: Episodes dashboard, Coming up. Sets episodes to Ready; an Executive Producer publishes.
- Volunteer: Coming up only.
- Git Gateway is limited to Executive Producer and Content Admin.

# Volunteer pages unlinked (25 November 2026)

Volunteer applications are closed for now. Both volunteer pages stay live and unchanged, but nothing links to them and search engines are told not to list them.

Changed
- index.html: "Volunteer with us" removed from the menu and the footer.
- easy-read/index.html: "Volunteer with us" row removed, and volunteering taken out of the page description.
- sitemap.xml: /volunteer and /easy-read/volunteer removed.

Added
- _headers: tells search engines not to list /volunteer and /easy-read/volunteer (X-Robots-Tag: noindex). robots.txt is unchanged on purpose: blocking the pages there would stop search engines seeing the noindex.

Not touched
- volunteer.html, volunteer.css, easy-read/volunteer.html.

To bring the pages back: put the links back, add both pages to sitemap.xml, and delete their lines from _headers.

# Social posts for Content Admins (2 December 2026)

Changed
- content-admin/config.yml: the Content Admin dashboard now shows Social posts (the "From our socials" strip on the home page) as well as Episodes. Same fields as the full dashboard. Content Admins set posts to Ready; an Executive Producer publishes.
- content-admin/index.html: page title is now "The Intersection content dashboard".

To upload to GitHub
- content-admin/config.yml
- content-admin/index.html
- CHANGES.md

# Coming up: Drive previews and alt text (2 December 2026)

Volunteers now put a Google Drive file link in Photos or videos instead of uploading to the form. The page only showed images from links ending in .jpg, .png and so on, so Drive posts had no preview, and alt text only ever went inside the image, so it never showed either.

Changed
- netlify/functions/coming-up.js: a Drive file link (drive.google.com/file/d/... or ...?id=...) becomes Drive's thumbnail address for the preview. Works because the Social drafts media folder is shared as anyone with the link. Folder links get no preview. The function also sends the Photos or videos link.
- crew/coming-up.html: each post shows an "Open the photos or videos" link, and the drop-down is now "Read the caption and alt text", with the alt text under the caption.

To upload to GitHub
- netlify/functions/coming-up.js
- crew/coming-up.html
- CHANGES.md

# Reach page for crew (December 2026)

A new crew page, /crew/reach, behind the same login as Coming up. Anyone with a crew role (Executive Producer, Content Admin, Volunteer) can see it.

Added
- crew/reach.html: website visitors and the weekly socials snapshot numbers. Socials show the latest week per platform (followers or subscribers, reach, engagement, change on the week before), a line per platform over the last 12 weeks, and the week's best post and website pick. Every chart has a table version.
- netlify/functions/reach.js: gets the numbers. Social numbers come from the "Reach feed" tab of the snapshot Sheet, published as CSV (numbers and links only, no comments or notes). Website numbers come from Umami's share view on the free plan, or from Umami's API if the paid plan is ever used.

Changed
- crew/coming-up.html: a Reach button next to Website dashboard.

Netlify settings (Project configuration, Environment variables)
- SNAPSHOT_CSV_URL: the published CSV link for the Reach feed tab.
- UMAMI_SHARE_URL: the Umami share link for the website.
- Only on Umami's paid plan: UMAMI_API_KEY and UMAMI_WEBSITE_ID, which switch the website part to the page's own charts.

To upload to GitHub
- crew/reach.html
- crew/coming-up.html
- netlify/functions/reach.js
- CHANGES.md

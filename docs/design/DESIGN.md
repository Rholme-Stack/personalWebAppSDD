# Rodrigo Holme — Style Reference
> constellation of ink and red on warm paper

**Theme:** light (since 2026-12-02, feature [007-paleta-clara](../../specs/007-paleta-clara/spec.md); it replaced the original dark theme)

Source measurements are normalized; roles and recommendations are interpreted. Font summary lists are independent, not paired by position. HTML examples are reconstructions, not source components.

The site sits on warm cream paper with near-black ink and a single red accent, like a printed poster: flat, high-contrast and quiet, with red reserved for what should catch the eye. Typography is monolithic and weightless — Inter at weight 400 dominates every heading at outsized scales (78–113px) with aggressive negative tracking, so headlines feel sculptural rather than informational. The visual centerpiece is a constellation of tiny red, ink and gray triangular particles forming a 3D bust of Rodrigo that turns with the mouse and bursts apart as the visitor scrolls, which acts as the site's signature gesture: the person behind the site visualized as distributed points rather than a photo. Layout follows a spacious two-column rhythm — oversized left-aligned headlines paired with generous body copy. Reading sections (About Me, Stack) sit on a light, slightly translucent panel so the particles never cross the text; everything else floats on the cream page. Components are intentionally reduced to their most essential form: one black pill button, ghost text links, and large-format text blocks.

## Tokens — Colors

| Name | Value | Token | Role |
|------|-------|-------|------|
| Cream | `#f2f1ec` | `--color-bg` | Page canvas, header bar, negative space — warm off-white paper, never pure white, so the page feels printed rather than lit |
| Panel | `rgb(255 255 255 / 88%)` | `--color-surface` | Reading panels (About Me, Stack, Photos, privacy note) — almost white over cream, slightly translucent so the particles behind are only hinted |
| Ink | `#111111` | `--color-text` | Headlines, body text, icon fills, primary button fill — the typographic color, carrying maximum hierarchy on cream |
| Graphite | `#3d3d3d` | `--color-text-soft` | Body copy that should read softer than headlines (About Me bio) |
| Ash Gray | `#6b6b6b` | `--color-muted` | Muted nav text, language selector, secondary labels — the lightest gray that still passes AA on cream |
| Signal Red | `#c4001a` | `--color-accent` | The single accent: hero role and cursor, role label, menu hover/focus, focus outline, primary button hover — red marks what should catch the eye |
| Deep Red | `#8f0013` | — | Not a UI token: darker end of the logo gradient and one of the particle colors |
| Overlay | `rgb(242 241 236 / 85%)` | `--color-overlay` | Full-screen menu only: translucent cream over the page, never blurred |

**Contrast (WCAG AA):** Ink on Cream 16.7:1 · Ink on Panel 14.3:1 · Graphite on Panel 8.2:1 · Ash Gray on Cream 4.7:1 · Ash Gray icons on Panel 4.0:1 · Signal Red on Cream 5.5:1 · Signal Red on Panel 4.7:1 · Cream on Ink (button) 16.7:1 · Cream on Signal Red (button hover) 5.5:1. Signal Red was `#d6001c` until the gray panel: on it, the 12px role label fell to 4.1:1, so the red was deepened slightly.

## Tokens — Typography

> **Font decision (2026-10-31):** this site uses **Inter** (SIL Open Font License), variable version `InterVariable.woff2`, **self-hosted** in `public/fonts/` together with its `LICENSE.txt` and loaded with `@font-face`.
>
> - **Why Inter:** the reference design uses PPNeueMontreal, a commercial font with no license here. Inter is free, close in style, and one variable file covers every weight the design needs (200, 400, 600, 700).
> - **Why self-hosted:** loading it from Google Fonts would send every visitor's IP to Google (GDPR concerns) and add a request to an external domain.
> - **Discarded:** Manrope (free, but rounder and less similar) and licensing PPNeueMontreal (cost).
> - **Cost:** the file (~350 kB, cached after the first visit) and its license must be kept in the repo and updated by hand.

### Inter — Single typeface across all UI contexts. Display sizes (78–113px) carry headlines at weight 400 with -0.04em tracking — the same weight as body text but massive scale creates hierarchy. Weight 200 (ultra-light) is reserved for 18px body copy, a signature choice: most AI/SaaS sites use 400 for body, but the site strips weight to make paragraphs feel airy and non-aggressive. Weight 600 at 14px with 0.025em tracking and uppercase serves nav and small labels. The number 400 doing both 113px display and 15px body is unusual — it means the brand trusts scale, not weight, for hierarchy. · `--font-inter`
- **Replaces:** PPNeueMontreal (original font of the reference design, commercial license — not used)
- **Weights:** 200, 400, 600, 700
- **Sizes:** 12, 14, 15, 18, 24, 27, 36, 42, 48, 78, 113px
- **Line height:** 0.81, 0.90, 1.00, 1.10, 1.20, 1.25, 1.30, 1.50
- **Letter spacing:** -4.52px at 113px, -3.12px at 78px, -1.68px at 42px, -0.48px at 24px, normal at 18px body; 0.025em at 14px uppercase nav
- **OpenType features:** `"ss01" on`
- **Role:** Single typeface across all UI contexts. Display sizes (78–113px) carry headlines at weight 400 with -0.04em tracking — the same weight as body text but massive scale creates hierarchy. Weight 200 (ultra-light) is reserved for 18px body copy, a signature choice: most AI/SaaS sites use 400 for body, but the site strips weight to make paragraphs feel airy and non-aggressive. Weight 600 at 14px with 0.025em tracking and uppercase serves nav and small labels. The number 400 doing both 113px display and 15px body is unusual — it means the brand trusts scale, not weight, for hierarchy.

### Type Scale

| Role | Family | Weight | Size | Line Height | Letter Spacing | Token |
|------|--------|--------|------|-------------|----------------|-------|
| caption | — | — | 12px | 1.5 | — | `--text-caption` |
| nav-label | — | — | 14px | 1.2 | 0.35px | `--text-nav-label` |
| body | — | — | 18px | 1.5 | — | `--text-body` |
| heading-2xs | — | — | 24px | 1.25 | -0.48px | `--text-heading-2xs` |
| heading-xs | — | — | 27px | 1 | — | `--text-heading-xs` |
| subheading | — | — | 36px | 1.2 | — | `--text-subheading` |
| heading-sm | — | — | 42px | 1.2 | -1.68px | `--text-heading-sm` |
| heading | — | — | 48px | 1.1 | -1.68px | `--text-heading` |
| heading-lg | — | — | 78px | 1.1 | -3.12px | `--text-heading-lg` |
| display | — | — | 113px | 1.1 | -4.52px | `--text-display` |

## Tokens — Spacing & Shapes

**Base unit:** 6px

**Density:** comfortable

### Spacing Scale

| Name | Value | Token |
|------|-------|-------|
| 6 | 6px | `--spacing-6` |
| 12 | 12px | `--spacing-12` |
| 18 | 18px | `--spacing-18` |
| 24 | 24px | `--spacing-24` |
| 30 | 30px | `--spacing-30` |
| 36 | 36px | `--spacing-36` |
| 60 | 60px | `--spacing-60` |
| 96 | 96px | `--spacing-96` |
| 120 | 120px | `--spacing-120` |

### Border Radius

| Element | Value |
|---------|-------|
| nav | 24px |
| tags | 9999px |
| cards | 24px |
| buttons | 24px |

### Layout

- **Page max-width:** 1280px
- **Section gap:** 60-120px
- **Card padding:** 24px on mobile, 36px from 768px
- **Element gap:** 6-18px

## Components

### Primary Action Button
**Role:** Filled black pill, the sole interactive CTA

Background #111111 (Ink), cream #f2f1ec text, turning #c4001a (Signal Red) on hover. 24px border-radius (pill), 14px vertical padding × 18px horizontal padding. Inter 14px weight 600, uppercase with 0.025em tracking. The high radius on a ~45px height creates a full pill shape — soft, friendly, unmistakable as the primary action.

### Ghost Text Button
**Role:** Underlined or bare text link, secondary action

No background, no border, color #111111 or #6b6b6b. Inter 14px weight 400. Used for inline links. The absence of any container means visual hierarchy comes entirely from type weight and tracking.

### Logo Lockup
**Role:** Brand mark in header

The **RH monogram** (`public/logo-rh.svg`) at 28px, with no wordmark next to it. It is a link back to the top of the page and its `alt` is "Rodrigo Holme", so screen readers still hear the name.

**The mark:** R and H share the middle stem and the R's leg is the H's left foot, so the pair fits a square. Sharp, geometric strokes (stem ≈ 16% of the height); the R bowl has its top-right corner cut at 45° — the "angular fragment". Filled with a diagonal linear gradient from #c4001a (Signal Red, top-left) to #8f0013 (Deep Red, bottom-right). The H's top-right corner breaks off as a small #111111 ink triangle, echoing the bust bursting into particles on scroll. Always on the cream page; no outline, shadow or container. (Until 2026-12-02: violet #8052ff → teal #15846e with a mint #4fe3c1 fragment, on black.)

**Favicon:** the same file is the browser-tab icon (SVG), with `favicon.ico` (16, 32 and 48px, generated from the logo on a transparent background) as fallback. It still reads at 16px; the ink fragment becomes a single pixel.

**Discarded variants (2026-11-22):** a faceted version split into triangles and a constellation version with nodes and lines — both stop reading below 48px.

### About Me Card
**Role:** Portrait + name + role display

Sits inside a Section Panel together with the section title. Large rounded-rectangle portrait photo (~24px corner radius) with role label in 12px uppercase #c4001a and name in large ink display type below, then the bio in Graphite. The bio has three paragraphs. Under it, the title "Encuéntrame en" (14px weight 600) and one Social Button for LinkedIn, GitHub and Instagram: white pill with a 1px ink border, 20px ink icon and the name in 14px weight 600, at least 44px tall, wrapping on narrow screens; filled ink with white content on hover.

### Section Panel
**Role:** Keeps reading sections clear of the constellation

An almost white card (`--color-surface`, white at 88% over cream) holding a whole section, title included: About Me, Stack and Photos; the privacy note has its own. 24px radius (the same as the portrait), 24px padding on mobile and 36px from 768px, a 1px ink border at 10%, a soft shadow (`0 10px 30px` ink at 7%), no blur, and text at weight 400. The particles behind are only hinted, so reading is easy, while around the panel the constellation keeps its full strength. It stays inside the page gutters at every width. The hero has no panel.

### Instagram Strip
**Role:** Rodrigo's latest 18 Instagram posts, passing by themselves from right to left (feature 009)

A single row of Post Cards that scrolls sideways inside the page gutters, never widening the page. It moves on its own at a slow, steady ~30px/s and loops without a visible jump. The finger, the wheel and the keyboard move it too. No scrollbar, no dots: the movement itself shows there is more.
- **Stops** while touched (then waits 3s), under the mouse, with the keyboard inside, with a caption expanded or a photo enlarged, and off screen.
- **Pause button**, above the row on the right: an outline pill (1px ink border, transparent, 14px uppercase weight 600, 44px high) reading "Pausar"/"Reanudar", filled ink with cream text on hover.
- **Arrows**, from 768px only: 44px ink circles with a cream chevron, over the left and right edges of the row and centred on the photos; red on hover (cream on ink ≈ 17:1).
- **Reduced motion:** no movement and no pause button; a plain row that scrolls by hand.
- **Empty state:** with no posts, only the message "Coming soon", centered, in 14px uppercase Inter weight 600 with 0.025em tracking, color #6b6b6b.

### Post Card
**Role:** One Instagram post inside the Instagram Strip

No frame of its own: the section already has the panel. 240px wide on mobile and 280px from 768px, 18px/24px apart. On top, the photo cropped to 4:5 with a 12px radius; it is a button that enlarges it (zoom-in cursor). Below, the caption as on Instagram (line breaks, emojis and hashtags as plain text) in weight 400 graphite, cut to three lines with an ellipsis. Longer captions get a "Ver más"/"Ver menos" text button: 14px uppercase weight 600 ink, underlined, red on hover. No comments, likes or dates.

### Photo Viewer
**Role:** An enlarged post, over the page

A modal dialog up to 720px wide (18px from the screen edges on mobile) on cream with a 24px radius, over an ink backdrop at 75%. The photo fills the width without cropping (up to 70% of the screen height, on ink), and below it the whole caption in graphite (≈9.6:1 on cream), scrolling if it is long. The close button is a 44px ink circle with a cream ×, top right, red on hover. It closes with that button, Esc or a click outside; the page behind does not scroll meanwhile.

### Hero Constellation Visualization
**Role:** Signature brand imagery — 3D particle bust of Rodrigo

Thousands of tiny triangular glyphs in red, deep red, ink and gray forming a **3D bust of Rodrigo** — head, neck and shoulders, cut just below the shoulder line — on the cream page. The shape comes from his own photos (a full 360° turn, mainly for the shoulders) and a 360° selfie video (mainly for the head); only the person is used, never the background. The bust must read as a bust at a glance: his silhouette (head shape, hair, profile, shoulders) is recognizable, fine facial features are not required. The particles are alive: they shimmer and drift slightly (a few px) without breaking the shape. A few hundred loose particles float around it as well.

**Nodes and depth:** nodes sit on the surface of the bust, not inside it, slightly denser along the hairline, ears, profile, jaw, neck and shoulder line so the shape reads clearly. Each node keeps one color from the palette: red `#c4001a` (40%), ink `#111111` (25%), gray `#6b6b6b` (20%) and deep red `#8f0013` (15%). The canvas is transparent and nodes are painted over the page with their own opacity (normal blending): where many overlap the bust gets denser and darker, not brighter. (Until 2026-12-02: violet, mint, blue, magenta and teal, added up as light on black.) Node size is adjusted for the bust (was 1–2px for the flat figure): **1.5–4px depending on depth** — nearest nodes are the largest and fully opaque, farthest are the smallest at ~35% opacity. The bust is drawn with real perspective, so when it turns the face and the back of the head move at different speeds. These depth cues are what make it read as 3D: keep them.

**Placement:** a fixed background behind the whole page. Wide screens (≥ 1024px): right half of the first screen, next to the name and role, bust about 75% of the viewport height. Narrower screens: centered behind the content at ~50% opacity, bust about 60% of the viewport height and never wider than 90% of the viewport.

**Mouse (devices with a mouse):** the horizontal pointer position sets the rotation, no click needed — left edge −90°, center 0° (front view), right edge +90°; the face turns toward the pointer. The bust follows smoothly (eased, settles in ~0.4s), never jumps. Vertical pointer movement does nothing. When the pointer leaves the window, the bust eases back to the front view (~1s).

**Touch devices (no mouse):** slow continuous auto-rotation, one full turn every ~20s.

**Scroll behaviour:** the explosion follows the whole length of the page: progress = scroll position ÷ total scrollable distance (0 at the top, 1 at the bottom). At 0 the bust is fully composed. As progress grows, each node flies outward from the center of the bust along its own direction in 3D — sideways, up, down, toward the viewer and into the background — each at its own speed, so it bursts open rather than just scaling up; the start is gentle (eased). Nodes keep their full strength (no fading), and at 1 they are spread evenly across the whole viewport; they stay small and sparse, and the reading sections sit on a Section Panel, so text is always easy to read. The cloud keeps rotating (mouse or auto-rotation) at any point of the explosion. Scrolling back up recomposes it — it follows the scroll in both directions, and the same scroll position always shows the same state.

**Loading:** page content renders first; the constellation fades in (~600ms) once ready. If the browser cannot draw it, nothing is shown — just the cream page.

**Reduced motion:** with `prefers-reduced-motion`, the bust is shown composed, still and facing front (no shimmer, no rotation) and simply fades out with the scroll instead of exploding. It is decorative: hidden from screen readers, never focusable, and it never catches clicks or text selection.

### Hero Role
**Role:** What Rodrigo does, typed under the name in the hero

14px Inter weight 600, uppercase, 0.025em tracking, red `#c4001a`, 24px below the name: "Full-stack developer" / "Desarrollador full stack" / "Programador full stack". It is typed in a loop as if a person were writing it: letter by letter with an irregular rhythm (70–190ms, a little longer before a new word), 3s complete, deleted letter by letter (45ms each), 700ms empty, and again. A 2px red cursor follows the last letter: solid while typing or deleting, blinking (1s) while the text is still. The line keeps its height, so nothing around it moves. Changing the language starts again with the new text. Screen readers always get the whole text. With `prefers-reduced-motion`: whole text, still, no cursor. Only the hero role moves; the About Me role label is static.

### Section Headline Block
**Role:** Oversized left-aligned headline + supporting copy

Two-column asymmetric layout: headline at 78–113px weight 400 Inter in ink with -0.04em tracking, occupying left half. Body copy at 18px weight 200 (ultra-light) in ink or graphite, with a small uppercase label (#c4001a red) above the body. No borders — pure typographic composition on cream, or on a Section Panel when particles would cross the text.

### Navigation Bar
**Role:** Top-aligned site navigation

Cream background, the same as the page, so the bar blends into it. One row at every width, left to right: RH monogram, language selector, Contact button (filled black pill) and menu button; everything but the logo is grouped on the right, 24px apart (12px on mobile). There are no section links in the bar: they live in the Full-Screen Menu. No border, no backdrop blur.

**Contact button:** there is no contact section; the button opens Rodrigo's LinkedIn profile in a new tab. Its visible text is translated (Contact / Contacto / Contato), followed by the 16px LinkedIn logo in white on the black pill, 6px to the right and decorative (`alt=""`). Its accessible name starts with that same word and says it opens LinkedIn in a new tab.

**Language selector:** closed, a 64px-wide pill with only the language code (EN, ES, PT) and a small chevron: 14px Inter weight 600, 0.025em tracking, #6b6b6b (ink on hover/focus), transparent background, 1px #6b6b6b border, 24px radius, 6px 12px padding. The width never changes with the language. On top of it sits a transparent native `<select>`, so the dropdown, the keyboard and the screen reader announcement are the system's. Options are always written in full in their own language (English, Español, Português (Brasil)). Its label ("Language") is visually hidden but available to screen readers.

**Menu button:** 24px icon of three 2px ink lines, 44px to press, at the right edge. With the menu open it becomes an X in exactly the same place. Its accessible name ("Menu") never changes; `aria-expanded` tells the state.

### Full-Screen Menu
**Role:** Links to the sections (About Me, Stack, Photos)

Covers 100% of the screen, behind the bar (which stays visible and usable) and in front of the page. Background: `--color-overlay` (translucent cream), no blur, so the constellation keeps moving in view; the page text behind also fades to 40% so it does not compete with the options. Options stacked on the left at the page edge, vertically centered, clamp(48px, 8vw, 78px) Inter weight 400 ink with -0.04em tracking; red on hover and focus. Closes with the X, Escape, the logo or by choosing an option. While open, the page behind does not scroll and is inert. 200ms fade in and out; none with `prefers-reduced-motion`.

**Session options (feature 008):** after the sections and 36px apart, in the same type: "Login" without a session; "Dashboard" and "Cerrar sesión" (a button, `lang="es"`) for the owner. They are never translated, and none is shown until the session is known, so the owner never sees "Login" flash.

### Stack List
**Role:** Technologies Rodrigo works with

Horizontal row (wraps on mobile) of items, each one a 48px monochrome ink logo above its name in 18px Inter weight 400, ink. 36px gap between items. The title and the row sit on a Section Panel; no borders around the items.

### Photos Section
**Role:** Rodrigo's Instagram, without leaving the site (feature 009)

Section headline like the rest and below it the Instagram Strip, both on a Section Panel. Until the visitor gets close, an empty space of about the strip's height (480px, 530px from 768px) holds its place, so nothing jumps when it loads.

### Privacy Note
**Role:** Tells visitors what is measured (feature 008)

The last line of the landing page, inside the page gutters: 14px Inter weight 400 in #6b6b6b on cream (≈4.7:1, AA), 24px above and 36px below. Translated like the rest of the site. No box, no icon, no action to take: it never covers content.

### Login Form
**Role:** The owner's sign-in page (`/login`), always in Spanish

Same header as the landing page, no constellation. Heading "Login" in the section heading size, then a single 400px-wide column: label in 14px uppercase weight 600 above each field; fields with a 1px #6b6b6b border, 12px radius (`--radius-field`), 12px padding, 16px text (so phones do not zoom) on a transparent background. After the first try, an invalid field gets a red border and a 14px red message below it (#c4001a, 5.5:1 on cream), and the focus goes to the first one. Sign-in errors appear in red above the button. The submit button is the Primary Action Button ("Entrar"), at 60% opacity while sending.

### Stats Dashboard
**Role:** The owner's private figures (`/dashboard`), always in Spanish

Same header as the landing page, no constellation. Five Section Panels stacked 24px apart, each with a 27px heading:
- **Accesos:** four figures (Hoy, Últimos 7 días, Últimos 30 días, Desde siempre) in a 2 × 2 grid on mobile and one row from 768px; number at clamp(36px, 6vw, 48px) weight 400 with tabular figures, label below in 14px uppercase weight 600 graphite.
- **Ubicaciones, Clics por red, Últimos clics:** plain tables, full width, 12px cell padding, a 1px ink line at 15% between rows, headers in 14px uppercase weight 600 graphite, numbers right-aligned with tabular figures. Each table sits in a region that scrolls sideways (and can be focused with the keyboard) instead of widening the page.
- Text that is not a figure on the panel uses graphite #3d3d3d: #6b6b6b would fall below AA there.
- States: "Cargando datos…" while loading; on failure a message and a Primary Action Button "Reintentar"; empty blocks say "Aún no hay datos.".
- **Galería de Instagram** (feature 009), a fifth panel: "Última actualización" (date and time) and "Token" (days left), label above in 14px uppercase weight 600 graphite, side by side from 768px. With 10 days or fewer the days turn red weight 600 and a red weight 600 line below says "Actualiza la galería para renovar el token"; once expired, "Caducado" and "Genera un token nuevo y actualiza la galería". The warning starts with a decorative ⚠, never color alone. Red on the panel ≈ 4.7:1 (AA). Never updated: "Sin actualizar todavía.".

### Ambient Particle Field
**Role:** Decorative scattered triangle glyphs

Small triangles in the constellation palette (#c4001a red, #111111 ink, #6b6b6b gray, #8f0013 deep red) scattered at low opacity across the background outside the main constellation. Creates atmospheric depth without competing with the central visualization.

## Do's and Don'ts

### Do
- Use #111111 (Ink) for filled action buttons, with #c4001a (Signal Red) only on hover — no other color should appear as a button background
- Keep #c4001a (Signal Red) as the single accent — one red, used sparingly, for what should catch the eye
- Set every headline at weight 400, never bold — the site achieves hierarchy through scale (78–113px) and tracking (-0.04em), not font weight
- Use Inter weight 200 for 18px body text — the ultra-light weight is a signature, do not substitute weight 400
- Keep #f2f1ec cream as the page background — warm paper, not pure white
- Put reading sections that the particles would cross on a Section Panel
- Check every new color pair against WCAG AA on cream and on the panel
- Apply -0.04em letter-spacing on all display sizes 42px and above, converting to approximately -4.52px at 113px
- Use 24px border-radius for buttons, cards, and nav elements as the consistent radius token — pill shapes only at very small sizes
- Let the particle constellation be the only hero imagery — do not introduce photography, illustrations, or product screenshots into the hero region

### Don't
- Do not use filled red (#c4001a) for large background blocks or full sections — it is an accent color, not a surface
- Do not set body text at weight 400 — the site's signature ultra-light (200) body copy is what distinguishes the reading experience
- Do not give panels borders, shadows or blur — they are flat, like the rest of the page
- Do not use color #0000ee (default browser link blue) — never specify it; use #111111 ink or #c4001a red for links
- Do not use light grays (such as the old #9a9a9a) for text on cream — they fall below AA; #6b6b6b is the lightest allowed
- Do not add gradients to UI components — the site's palette is flat; gradients belong only in the logo
- Do not use system fonts as substitutes when Inter-equivalent geometry matters — use Inter as fallback but preserve the weight 200 body and weight 400 headline convention
- Do not place multiple filled buttons in proximity — the black pill is reserved for singular primary actions per view

## Surfaces

| Level | Name | Value | Purpose |
|-------|------|-------|---------|
| 0 | Cream Canvas | `#f2f1ec` | Full-page background and header bar |
| 1 | Panel | `rgb(255 255 255 / 88%)` | Reading sections (About Me, Stack), over the constellation; the blocks of the Stats Dashboard |
| 2 | Ink | `#111111` | Highest surface — the filled primary button only |

## Elevation

The site uses no shadows or elevation. All hierarchy is achieved through scale, color contrast, and whitespace on a flat cream page. Panels are separated from the page only by their light gray tint — no shadow, no border — so the page stays as flat as print.

## Imagery

Imagery is entirely procedural and abstract — no photography except the About Me portrait and Rodrigo's own Instagram posts in Photos (4:5 crops on Post Cards, never in the hero). The signature visual is a dense cloud of thousands of tiny triangular particles in red, deep red, ink and gray forming a 3D bust of Rodrigo. This particle field is animated and acts as both hero art and brand identity. Surrounding ambient particles drift at lower density across the page background. Triangles are 1.5–4px (sized by depth), sharp-edged, in the four palette colors only. About Me portraits appear as large rounded-rectangle crops (24px radius) without frames or overlays. The photos and video used to build the bust are never shown. No product screenshots, no lifestyle photography, no solid or shaded 3D renders — the bust is 3D only as points; the particle system IS the visual brand.

## Layout

Full-bleed sections on the cream page, max content width ~1280px centered. Hero is a two-column asymmetric split: oversized left-aligned headline (113px) with body copy and CTA on the left half, 3D particle bust on the right half as a fixed full-page background behind the content. Subsequent sections alternate the two-column composition (visual-left/text-right, then text-left/visual-right) creating a zigzag reading rhythm. Section gaps are generous (60–120px vertical). No card grids, no pricing tables, no multi-column feature blocks — content lives in spacious two-column text+visual arrangements, with one Section Panel per reading section at most. Navigation is a minimal cream top bar with a full-screen menu behind an icon, no sidebar, no mega-menu. Density is extremely spacious — one or two elements per viewport, never information-dense.

## Agent Prompt Guide

## Quick Color Reference
- Text: #111111 (primary), #3d3d3d (soft body), #6b6b6b (muted)
- Background: #f2f1ec (page), gray rgb(210 210 210) at 55% (panels)
- Border: none — the site uses no visible borders or dividers, except the 1px #6b6b6b outline of the language pill
- Accent: #c4001a (Signal Red) for emphasis, hover and focus
- primary action: #111111 (filled action), #c4001a on hover

## Example Component Prompts

1. **Hero Section**: Full-bleed #f2f1ec canvas. Two-column split. Left: headline at 78px Inter weight 400, #111111, letter-spacing -3.12px, reading 'Unlock collective wisdom.' Body copy at 18px weight 200 Inter, #111111, max-width 480px. Above body, a small uppercase label at 14px weight 600, #c4001a red, letter-spacing 0.35px. Below body, a filled black pill button: #111111 background, #f2f1ec text, red on hover, 14px weight 600 uppercase, 24px border-radius, 14px vertical padding × 18px horizontal padding. Right: large particle constellation visualization (thousands of tiny red, ink and gray triangles forming a 3D bust — head, neck and shoulders).

2. **Section Headline + Body**: on a Section Panel (white at 88% over #f2f1ec, 24px radius, 36px padding). Left-aligned headline at 42px Inter weight 400, #111111, letter-spacing -1.68px. Supporting body text at 18px weight 400 Inter, #3d3d3d, max-width 520px. 1px border and soft shadow.

3. **Navigation Bar**: #f2f1ec background. Left: 28px RH monogram (red #c4001a → deep red #8f0013 gradient, ink #111111 corner fragment), no wordmark. Right, in this order: 64px language pill with the code ('EN') and a chevron in #6b6b6b, 1px #6b6b6b border; filled black pill 'Contact' button with the white 16px LinkedIn logo after the text, opening LinkedIn in a new tab — #111111 background, #f2f1ec text, red on hover, 24px radius, 14px weight 600 uppercase; three-line menu icon in #111111 that opens a full-screen translucent cream menu with 'About Me', 'Stack' and 'Photos' in large ink Inter weight 400, red on hover.

4. **About Me Card**: on a Section Panel, no border. Large portrait photo with 24px border-radius. Above name: role label 'DEVELOPER' at 12px Inter weight 400, #c4001a, uppercase. Below photo: name 'Rodrigo Holme' at 27px Inter weight 400, #111111. Below the bio, "Encuéntrame en" and three outline pill buttons with ink icon and network name.

5. **Instagram Strip**: a row of Post Cards (no frame, on the section panel, 240px wide on mobile and 280px from 768px), each with a 4:5 photo (12px radius) and three lines of caption at 18px weight 400 #3d3d3d plus an underlined 14px uppercase 'Ver más'. The row drifts slowly right to left and loops; above it on the right, an outline pill 'PAUSAR' (1px #111111 border); from 768px, 44px ink circles with cream chevrons over both edges. No dots, no scrollbar. With no posts: only 'Coming soon' in 14px uppercase #6b6b6b.

## Similar Brands

- **Swiss / International Typographic Style posters** — Off-white paper, black grotesque type at large scale and a single red used sparingly: hierarchy from scale and placement, not decoration
- **Print automotive and product ads** — The direct reference for this palette: cream background, black headlines, one line in red and a black pill call to action
- **Runway** — Particle/constellation-style generative visuals as brand identity, combined with ultra-light body type and a single accent color

## Quick Start

### CSS Custom Properties

```css
:root {
  /* Colors */
  --color-bg: #f2f1ec;
  --color-surface: rgb(255 255 255 / 88%);
  --color-text: #111111;
  --color-text-soft: #3d3d3d;
  --color-muted: #6b6b6b;
  --color-accent: #c4001a;
  --color-overlay: rgb(242 241 236 / 85%);

  /* Typography — Font Families */
  --font-inter: 'Inter', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;

  /* Typography — Scale */
  --text-caption: 12px;
  --leading-caption: 1.5;
  --text-nav-label: 14px;
  --leading-nav-label: 1.2;
  --tracking-nav-label: 0.35px;
  --text-body: 18px;
  --leading-body: 1.5;
  --text-heading-2xs: 24px;
  --leading-heading-2xs: 1.25;
  --tracking-heading-2xs: -0.48px;
  --text-heading-xs: 27px;
  --leading-heading-xs: 1;
  --text-subheading: 36px;
  --leading-subheading: 1.2;
  --text-heading-sm: 42px;
  --leading-heading-sm: 1.2;
  --tracking-heading-sm: -1.68px;
  --text-heading: 48px;
  --leading-heading: 1.1;
  --tracking-heading: -1.68px;
  --text-heading-lg: 78px;
  --leading-heading-lg: 1.1;
  --tracking-heading-lg: -3.12px;
  --text-display: 113px;
  --leading-display: 1.1;
  --tracking-display: -4.52px;

  /* Typography — Weights */
  --font-weight-extralight: 200;
  --font-weight-regular: 400;
  --font-weight-semibold: 600;
  --font-weight-bold: 700;

  /* Spacing */
  --spacing-unit: 6px;
  --spacing-6: 6px;
  --spacing-12: 12px;
  --spacing-18: 18px;
  --spacing-24: 24px;
  --spacing-30: 30px;
  --spacing-36: 36px;
  --spacing-60: 60px;
  --spacing-96: 96px;
  --spacing-120: 120px;

  /* Layout */
  --page-max-width: 1280px;
  --section-gap: 60-120px;
  --card-padding: 24-38px;
  --element-gap: 6-18px;

  /* Border Radius */
  --radius-3xl: 24px;
  --radius-full: 9999px;

  /* Named Radii */
  --radius-nav: 24px;
  --radius-tags: 9999px;
  --radius-cards: 24px;
  --radius-buttons: 24px;

  /* Surfaces */
  --surface-cream-canvas: #f2f1ec;
  --surface-panel: rgb(255 255 255 / 88%);
  --surface-ink: #111111;
}
```

### Tailwind v4

```css
@theme {
  /* Colors */
  --color-bg: #f2f1ec;
  --color-surface: rgb(255 255 255 / 88%);
  --color-text: #111111;
  --color-text-soft: #3d3d3d;
  --color-muted: #6b6b6b;
  --color-accent: #c4001a;
  --color-overlay: rgb(242 241 236 / 85%);

  /* Typography */
  --font-inter: 'Inter', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;

  /* Typography — Scale */
  --text-caption: 12px;
  --leading-caption: 1.5;
  --text-nav-label: 14px;
  --leading-nav-label: 1.2;
  --tracking-nav-label: 0.35px;
  --text-body: 18px;
  --leading-body: 1.5;
  --text-heading-2xs: 24px;
  --leading-heading-2xs: 1.25;
  --tracking-heading-2xs: -0.48px;
  --text-heading-xs: 27px;
  --leading-heading-xs: 1;
  --text-subheading: 36px;
  --leading-subheading: 1.2;
  --text-heading-sm: 42px;
  --leading-heading-sm: 1.2;
  --tracking-heading-sm: -1.68px;
  --text-heading: 48px;
  --leading-heading: 1.1;
  --tracking-heading: -1.68px;
  --text-heading-lg: 78px;
  --leading-heading-lg: 1.1;
  --tracking-heading-lg: -3.12px;
  --text-display: 113px;
  --leading-display: 1.1;
  --tracking-display: -4.52px;

  /* Spacing */
  --spacing-6: 6px;
  --spacing-12: 12px;
  --spacing-18: 18px;
  --spacing-24: 24px;
  --spacing-30: 30px;
  --spacing-36: 36px;
  --spacing-60: 60px;
  --spacing-96: 96px;
  --spacing-120: 120px;

  /* Border Radius */
  --radius-3xl: 24px;
  --radius-full: 9999px;
}
```

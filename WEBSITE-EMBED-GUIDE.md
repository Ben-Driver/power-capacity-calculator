# How to Embed the Power Capacity Calculator on My Personal Website

> **Read me first (context for the assistant doing this work):**
> This document is a complete, standalone set of instructions for adding a
> pre-built calculator widget to an existing personal website. You do **not**
> need access to the calculator's source project — everything you need is either
> in this document or is a single file the site owner is copying in by hand
> (`app.js`, described below).
>
> The personal website is intentionally simple: a single `index.html` at the
> root plus a `docs/` folder holding images and a resume. Your job is to add the
> calculator without disturbing that structure or the existing page.

---

## 1. What the calculator is

A self-contained, pre-compiled front-end widget — a **data-center Power Capacity
Calculator** (enter rack/server/power numbers, it live-computes power draw,
cooling load, total kW, watts/ft², and max racks). It's a **dark-themed**,
responsive widget built with Vue 2 and already bundled into **one minified
JavaScript file**. There is no build step, no npm install, no server code — it's
static and runs entirely in the browser.

The widget's own background is dark navy (`#0b1120`) and it renders at a
**max width of ~680px, centered**.

---

## 2. The one file being provided to you

The site owner will place a single file into the website project:

```
app.js        (~120 KB, minified — the entire compiled calculator)
```

You do **not** edit this file. You do **not** need its source. Treat it as an
opaque, ready-to-ship artifact. Everything else in this guide is HTML you will
create or edit.

> If `app.js` is not yet present when you start, ask the owner to copy it in
> from their `Power-Capacity-Calculator` project (it lives at `dist/app.js`
> there). Do not attempt to build or recreate it.

---

## 3. Recommended approach: isolated folder + iframe

We embed the calculator in its **own subfolder** and pull it into the main page
with an `<iframe>`. This is the safest option for an existing site because it
**fully isolates** the widget:

- The calculator's CSS cannot leak into or collide with the rest of the site.
- The calculator's JavaScript (it mounts a Vue app onto an element with
  `id="app"`) cannot clash with anything on the main page — even if the main
  page also happens to use an `id="app"` or its own scripts.

This isolation is why iframe is preferred over pasting the widget directly into
the existing `index.html`.

---

## 4. Target folder structure

**Before** (current site):

```
personal-site/
├── index.html          # the main page (resume, etc.)
└── docs/               # images, resume, etc.
```

**After** (what you'll create):

```
personal-site/
├── index.html          # main page — you add ONE iframe block to it
├── docs/               # unchanged
└── calculator/         # NEW folder
    ├── index.html      # NEW — host page for the widget (full content in §5)
    └── app.js          # the provided bundle, copied into this folder
```

So: create a `calculator/` folder, put the provided `app.js` inside it, and add
the host `index.html` from the next section alongside it.

---

## 5. Create `calculator/index.html`

Create this file exactly as below. It is the host page the iframe will load. It
sets the dark background (so there's no white flash around the widget), provides
the mount point the bundle expects (`<div id="app"><Calculator></Calculator></div>`),
and loads `app.js`.

```html
<!DOCTYPE html>
<html lang="en-US">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Power Capacity Calculator</title>
    <style>
        html, body {
            margin: 0;
            padding: 0;
            background: #0b1120;            /* matches the widget's dark theme */
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
        }
    </style>
</head>
<body>
    <!-- The bundle mounts a Vue app here. Do not rename #app or remove <Calculator>. -->
    <div id="app">
        <Calculator></Calculator>
    </div>

    <script type="text/javascript" src="./app.js"></script>
</body>
</html>
```

> Note the script path is `./app.js` (same folder), NOT `./dist/app.js`. We
> flattened the file into the `calculator/` folder, so keep this relative path.

---

## 6. Add the calculator to the main `index.html`

In the existing main `index.html`, drop this block wherever you want the
calculator to appear (e.g. in a "Projects" section). It embeds the host page
above via an iframe.

```html
<!-- Power Capacity Calculator (embedded widget) -->
<section id="power-calculator">
    <iframe
        src="./calculator/index.html"
        title="Power Capacity Calculator"
        loading="lazy"
        style="width: 100%; max-width: 720px; height: 1800px; border: 0; display: block; margin: 0 auto; border-radius: 12px;">
    </iframe>
</section>
```

Sizing notes:

- **`max-width: 720px`** gives the ~680px widget a little breathing room and
  centers it. Leave the `width: 100%` so it shrinks gracefully on phones.
- **A fixed pixel height is NOT enough on its own — this widget changes height
  a lot between desktop and mobile.** Measured with the current build: about
  **1755px tall at desktop widths** (inputs laid out in a multi-column grid)
  but **~2350px tall at a 375px-wide phone viewport**, because the same grid
  collapses to a single column and stacks every field/result vertically. A
  fixed `height: 1400px` clips roughly a third of the widget on phones — this
  is very likely the "not ready for mobile" symptom you're seeing. Use the
  auto-resize script in §7 (recommended), or if you must use a fixed height,
  size it for the tallest case (~2400px) rather than the desktop case.
- Do not set the iframe height to a percentage — iframes need an explicit pixel
  height (or the auto-resize option in §7).

---

## 7. Auto-size the iframe to its content (recommended)

Given how much the widget's height changes between desktop and mobile (see §6),
prefer this over a fixed height. Add this small script to the **main
`index.html`**, after the iframe block. It works because the iframe is
same-origin (same website), so the parent page is allowed to read the inner
content's height.

```html
<script>
    (function () {
        var frame = document.querySelector('#power-calculator iframe');
        function fit() {
            try {
                var doc = frame.contentDocument || frame.contentWindow.document;
                var h = doc.documentElement.scrollHeight || doc.body.scrollHeight;
                if (h) frame.style.height = h + 'px';
            } catch (e) { /* ignore until frame is ready */ }
        }
        frame.addEventListener('load', function () {
            fit();
            // Re-fit a couple of times to catch the widget's async render.
            setTimeout(fit, 250);
            setTimeout(fit, 1000);
        });
        window.addEventListener('resize', fit);
    })();
</script>
```

The `height: 1800px` on the iframe is just the initial value shown before this
script runs on load — leave it in place as a reasonable fallback, the script
overrides it immediately after.

---

## 8. Verify it works

1. Open the site locally (e.g. open `index.html` in a browser, or serve the
   folder with any static server).
2. Confirm the calculator appears inside the main page with a **dark navy
   background**, styled inputs, and colored result cards.
3. Change an input (e.g. "Servers per Rack") and confirm the numbers update
   live. With the **default values**, sanity-check these outputs:
   - **Amps/Server = 1**
   - **kW/Server = 0.24**
   - **kW/Rack = 3.6**
   - **Total kW = 36**
   - **Max Racks = 714**
   If those match, the widget is functioning correctly.
4. Resize the browser narrow (phone width) and confirm the widget's inputs
   collapse to a single column and nothing overflows the iframe horizontally.
5. Confirm the **rest of the main page is unchanged** — no new scrollbars,
   restyled text, or broken layout. (Iframe isolation should guarantee this.)

---

## 9. Do / Don't summary

**Do**
- Keep the calculator in its own `calculator/` folder.
- Keep `calculator/index.html`'s `<div id="app"><Calculator></Calculator></div>`
  and the `./app.js` script tag exactly as given.
- Tune the iframe height after previewing.

**Don't**
- Don't edit `app.js`.
- Don't move `app.js` out of the `calculator/` folder without also updating the
  `src="./app.js"` path in `calculator/index.html`.
- Don't paste the widget's `#app` div directly into the main page's body — that
  bypasses the iframe isolation and risks a clash with the main page's scripts.
- Don't add a build step, npm, or a bundler — this is a finished static file.

---

## 10. Fallback: inline (only if an iframe is truly unwanted)

If the owner specifically does not want an iframe, you can inline the widget, but
it's riskier and should be a deliberate choice:

1. Copy `app.js` somewhere on the site (e.g. `docs/` or a `js/` folder).
2. In the main `index.html`, add the mount point where you want it:
   ```html
   <div id="app"><Calculator></Calculator></div>
   ```
3. Just before `</body>`, load the bundle:
   ```html
   <script src="./calculator/app.js"></script>
   ```

**Caveats with inlining:** the bundle mounts onto `id="app"` and defines a global
`Vue`. If the main page already has an element with `id="app"`, or already uses
Vue, they will conflict. The widget's own styles are scoped and prefixed
(`pcc__`), so CSS collisions are unlikely — but the JS mount is the real risk.
When in doubt, use the iframe approach in §3–§7.

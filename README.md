# Portfolio

Personal site of Samuel Ong Salado, BSIT student at CIT-U, Cebu City.

Plain HTML, CSS and JavaScript, animated with [GSAP](https://gsap.com) (ScrollTrigger, SplitText, ScrollToPlugin). GSAP is vendored in `vendor/gsap/`, so there is no build step.

## Run it

Open `index.html` in a browser, or serve the folder:

```
npx serve .
```

## Publish on GitHub Pages

Settings → Pages → Deploy from a branch → `main` / root. The site will be at `https://ryzzz44.github.io/Portfolio/`.

## Motion

- Hero: contribution-style grid builds out from the center, name reveals letter by letter, cells keep lighting up like new commits, grid follows the pointer.
- Section headings rise word by word as they scroll in; stats count up.
- Projects pin and scroll sideways on desktop; stacked cards on mobile.
- Skills marquee speeds up with scroll velocity; contact button is magnetic.
- `prefers-reduced-motion` turns all of it off, and the page is fully readable without JavaScript.

# LitOptix website

Next.js site built from the LitOptix Figma file, with a scroll-driven glass stack (React Three Fiber) in the services section.

## Run it

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # production build
```

Deploy: import the repo on [Vercel](https://vercel.com/new); no settings needed.

## Where things live

| What | Where |
|---|---|
| All page copy | `src/content.ts` |
| Page sections | `src/components/Sections.tsx` |
| Services pills + scroll logic | `src/components/Services.tsx` |
| 3D glass stack | `src/components/GlassStack.tsx` |
| Styles and Figma tokens | `src/app/globals.css` |

## Assets to add

These are referenced in code but not in the repo yet:

- `public/video/hero.mp4` and `hero.webm`: the looping hero video (muted, under ~8 MB)
- `public/images/litoptix-logo.svg`: then swap the placeholder in `Logo()` in `Sections.tsx`
- `public/images/office.jpg`: the office photo in the intro section
- `public/icons/01-trial-presentations.svg` … `06-3d-animations.svg`: the six "Expertise" icons (white strokes)

The process cards and experience rows still use the Figma gradient placeholders.

## Notes

- Font: Satoshi, loaded from Fontshare. Self-host it under `public/fonts` for best performance.
- The glass stack respects `prefers-reduced-motion`: the section is not pinned and shows the finished stack.

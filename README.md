# LitOptix website

Next.js site built from the LitOptix Figma file, with a scroll-driven glass stack (React Three Fiber) in the services section.

## Run it

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # production build
```

## Live site

Every push to `main` rebuilds the site and publishes it to GitHub Pages:
https://verrilm.github.io/litoptix-site/

To move to Vercel or a custom domain later, import the repo on Vercel and leave `NEXT_PUBLIC_BASE_PATH` unset.

## Where things live

| What | Where |
|---|---|
| All page copy | `src/content.ts` |
| Page sections | `src/components/Sections.tsx` |
| Services pills + scroll logic | `src/components/Services.tsx` |
| 3D glass stack | `src/components/GlassStack.tsx` |
| Styles and Figma tokens | `src/app/globals.css` |

## Assets

Logo, office photo and the six Expertise icons are exported from Figma (`public/images`, `public/icons`). Satoshi is self-hosted in `src/app/fonts`.

Still to add: the looping hero video (see `hero.video` in `src/content.ts`). The process cards and experience rows use the gradient placeholders from Figma until real imagery is ready.

## Notes

- The glass stack respects `prefers-reduced-motion`: the section is not pinned and shows the finished stack.

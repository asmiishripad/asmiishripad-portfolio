# Portfolio

A single-page portfolio built with **React + TypeScript + Vite**, animated with **Framer Motion**, styled with plain CSS.

## Edit your content
Everything you'll want to change is in **`src/data.ts`**: name, intro words, about, skills, experience (sphere nodes), projects and contact links. Replace the `[placeholders]` and the whole site updates.

- Résumé: drop `resume.pdf` into `public/` and set `resumeUrl: "/resume.pdf"`.
- Colours and fonts: the tokens at the top of `src/styles.css`.

## Run locally
```bash
npm install
npm run dev
```

## Deploy to Vercel
1. Push this folder to a GitHub repository.
2. On vercel.com → **Add New → Project** → import the repo.
3. Vercel detects Vite automatically (build: `npm run build`, output: `dist`). Click **Deploy**.

Every push to `main` redeploys; pull requests get preview URLs.

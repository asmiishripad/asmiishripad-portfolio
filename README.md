# Asmii Shripad — Portfolio

**Live site: [asmiishripad-portfolio.vercel.app](https://asmiishripad-portfolio.vercel.app)**

My personal portfolio as a Computer Science freshman at the University of Illinois Urbana-Champaign. It's a single scrolling page with an introduction, an about section, skills, projects and contact details.

## Features

- **"Ask me" chat**: visitors pick a question and the answer streams in word by word, like a language model replying.
- **Interactive background**: coloured clusters of points, one per project and labelled with its keywords. The cursor draws attention-style arcs to nearby points, and clicking empty space adds new points.
- **Project cards**: each card has its own illustrated cover and tilts in 3D on hover. Clicking a card opens a detail view with the description, technologies and links.
- **Built-in viewers**: my research paper, résumé and certificates open inside the page, with download buttons.
- **Light and dark mode**, and a layout that works on phones.

## Built with

- [React](https://react.dev) and TypeScript
- [Vite](https://vitejs.dev) for the build
- [Framer Motion](https://www.framer.com/motion/) for animations
- Plain CSS, with an HTML canvas for the background
- Hosted on [Vercel](https://vercel.com)


## Running it locally

Requires [Node.js](https://nodejs.org) 18 or newer.

```bash
npm install
npm run dev
```
Then open http://localhost:5173.



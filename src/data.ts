// ─────────────────────────────────────────────────────────────
//  All of your content lives here. Replace the [placeholders]
//  and the whole site updates — no need to touch components.
// ─────────────────────────────────────────────────────────────

export const profile = {
  name: "Asmii Shripad",
  initials: "AS",
  school: "CS @ UIUC",
  year: "Class of 2030",
  status: "Open to internships for Summer 2027",
  location: "Urbana-Champaign, IL",
  resumeUrl: "resume/Asmii_Shripad_Resume.pdf", // the PDF, in public/resume/. Empty = buttons hidden.
  // Image of the résumé page, shown in the on-page viewer (re-export it if the PDF changes:
  // pdftoppm -png -r 200 -singlefile resume.pdf out  →  convert out.png out.webp).
  resumeImage: "resume/Asmii_Shripad_Resume.webp",
};

// Fallback labels for the four background clusters. Once project N has
// keywords, cluster N is labelled with that project's title instead.
export const backgroundTopics = ["AI / ML", "systems", "web", "theory", "ideas"];

// One-line intro under your name.
export const intro = "Hi I'm Asmii, CS Freshman at UIUC. I am always down to learn new topics, explore how things work, and devise creative solutions, especially in computer science.";

// The "ask me" chat at the top of the page. Visitors click a question and
// the answer streams in token by token, like an LLM.
// Answers are shown exactly as written. (Optional: {option:prob|option:prob}
// makes the "model" pick between alternatives at that spot.)
export const askMe = {
  prompts: [
    {
      q: "Who are you?",
      a: "Hi I am Asmii! I am a cheerful and ambitious person, actively looking for opportunities that help me step out of my comfort zone.",
    },
    {
      q: "What are you studying?",
      a: "I'm a freshman at UIUC majoring in Computer Science.",
    },
    {
      q: "What are you into?",
      a: "I'm currently interested in exploring AI models, LLMs and their applications in various fields.",
    },
    {
      q: "What do you do for fun?",
      a: "I enjoy reading (fiction and non-fiction), playing chess, walking, doing origami, tackling new challenges and solving riddles (like sudoku) that sharpen my problem-solving skills.",
    },
  ],
};

// Your handwritten "about" — goes directly under the intro.
export const about = {
  paragraphs: [
    "Computer science excites me because it gives me the opportunity to build something impactful. I love problem-solving, and that's at the heart of CS.",
    "Right now, I'm interested in how LLMs work. I'm especially looking into their architecture and into LLM agents, a new and fast-growing field.",
  ],
};

// Shown as chips in a single Skills box, in this order.
export const skills: string[] = ["Python", "Java", "SQL", "GitHub", "Critical Thinking", "Problem-solving", "Leadership"];

export type Project = {
  title: string;
  short?: string; // shorter name for the background cluster label
  year: string;
  blurb: string; // one line — shown on the card
  description: string; // shown in the detail view
  stack: string[];
  outcomes?: string[]; // optional — the "Outcomes" heading hides when empty
  // Image links (.webp/.png/.jpg) open in an on-page viewer. A link with `pages`
  // (images of a PDF's pages) opens a scrollable reader with a Download button.
  links: { label: string; href: string; pages?: string[] }[];
  keywords: string[]; // float in the background, next to points in this project's cluster
  cover?: "braille" | "memory" | "news" | "robot" | "chat"; // optional special card art; otherwise a generated motif
  image?: string; // optional screenshot, e.g. "/projects/one.png" in /public
};
export const projects: Project[] = [
  {
    title: "Detecting Fake News using BERT and RoBERTa Models",
    short: "Fake News Detection",
    year: "2024",
    blurb:
      "By systematically varying the values of these models' hyperparameters, I aimed to train and fine-tune BERT and RoBERTa to improve their ability to detect fake news.",
    description:
      "Fake news has traditionally been difficult to detect and classify, as there are various factors to consider, such as the tone of writing, psychological aspects and sentence structure. After reading multiple research papers and articles, I chose my methodology. BERT and RoBERTa models are excellent at generic text classification tasks but struggle with very specific ones. By systematically varying the values of these models' hyperparameters, I aimed to train and fine-tune them to improve their ability to detect fake news. I presented this paper at the ConsILR 2024 conference.",
    stack: ["Python", "PyTorch", "Hugging Face Transformers", "pandas"],
    links: [
      {
        label: "Paper",
        href: "papers/fake-news-detection-bert-roberta.pdf",
        pages: Array.from({ length: 14 }, (_, i) => `papers/fake-news-pages/p-${String(i + 1).padStart(2, "0")}.webp`),
      },
    ],
    keywords: ["ML", "text classification", "fake news"],
    cover: "news",
  },
  {
    title: "Robot Development",
    year: "2025",
    blurb:
      "An Arduino robot that uses IR sensors to follow lines and decode nodes across a competition arena. My team placed 2nd at the IARC event, Techkriti 2025 (IIT Kanpur).",
    description:
      "For the IARC robotics competition at IIT Kanpur's Techkriti 2025, my team built an Arduino-based robot that navigates an arena by following lines and decoding nodes along the way. IR sensors detect the line, and I taught myself C through online tutorials to write the code that reads those sensors, keeps the bot on track and decodes each node with precision. Our team secured 2nd place in the event.",
    stack: ["C", "Arduino", "IR sensors"],
    outcomes: ["2nd place, IARC robotics event, Techkriti'25, IIT Kanpur (March 2025)"],
    links: [{ label: "Certificate", href: "certificates/techkriti-2025-iarc-2nd-place.webp" }],
    keywords: ["robotics", "C", "line following", "Arduino"],
    cover: "robot",
  },
  {
    title: "Tactidio",
    year: "2025",
    blurb:
      "An innovative GUI designed to enable seamless communication and accessibility for people who are blind or visually impaired.",
    description:
      "Tactidio lets users upload any audio file using voice commands or button clicks, then convert it to braille with a single spoken instruction. It can also convert English text in any image to braille, and braille back to English. A live translation feature turns English text from a camera feed into braille in real time, and the entire interface can be navigated by audio to make it fully accessible.",
    stack: ["Python"],
    links: [{ label: "GitHub", href: "https://github.com/asmiishripad/Tactidio/tree/main" }],
    keywords: ["accessibility", "web development", "audio"],
    cover: "braille",
  },
  {
    title: "Memory Game",
    year: "2024",
    blurb:
      "A memory game developed using Java Frames, in which the player has to remember the order of the fruits as displayed and click on them in the right order.",
    description:
      "This is one of my very first projects, in which I experimented with different features available in Java. The UI and functionality are built entirely in Java. This project is a memory game developed using Java Frames, in which the player has to remember the order of the fruits as displayed and click on them in the right order. Good luck!",
    stack: ["Java"],
    links: [{ label: "GitHub", href: "https://github.com/asmiishripad/MemoryGame" }],
    keywords: ["game", "java"],
    cover: "memory",
  },
  {
    title: "Chat Bot",
    year: "2024",
    blurb:
      "A chatbot for my school's Vivriti Science Festival that helped 1,028+ parents find accurate project and venue details.",
    description:
      "For the Vivriti Science Festival at National Public School, HSR Layout (Bengaluru), I ideated and proposed a chatbot to help visitors find their way around the festival. I built a prototype, implemented feedback, and then deployed the working chatbot, which helped 1,028+ parents find accurate project and venue details.",
    stack: ["Python", "Ollama"],
    outcomes: ["Used by 1,028+ parents during the festival"],
    links: [{ label: "Certificate", href: "certificates/vivriti-2024-certificate.webp" }],
    keywords: ["chatbot", "deployment", "user feedback"],
    cover: "chat",
  },
];

export const contact = {
  email: "asmiishripad@gmail.com",
  blurb: "I'm open to internships that help me explore my skill sets.",
  socials: [
    { label: "GitHub", href: "https://github.com/asmiishripad" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/asmiishripad" },
  ],
};

/* ==========================================================================
   All the words on the site live here. Edit, save, refresh. No build needed.
   Facts come from Man_Patel_Resume.pdf. "Used in" lists and every count on the
   site are worked out from this file, so there are no totals to keep in sync.
   ========================================================================== */

window.PORTFOLIO = {
  profile: {
    name: "Man Patel",
    role: "Software Developer",
    focus: "Backend-focused",
    company: "Quido Fintech",
    location: "Ahmedabad, India",
    email: "manpatel240406@gmail.com",
    phone: "+91 7069530165",
    linkedin: "https://linkedin.com/in/man-patel-24j06y2004",
    linkedinLabel: "man-patel-24j06y2004",
    github: "https://github.com/24-ManPatel",
    githubLabel: "24-ManPatel",
    resumePdf: "Man_Patel_Resume.pdf",
    avatar: "avatar-512.png", // square image. null shows the drawn character.
    coreStack: ["Django", "React", "AWS", "Shopify APIs"],
    summary:
      "Backend-focused software developer with hands-on experience building and maintaining production web applications using Django, React, and AWS, with a focus on Shopify and e-commerce. Comfortable working across the stack, uses AI-assisted tools to work efficiently, and builds side projects in machine learning and AI.",
  },

  education: {
    school: "Ganpat University - ICT",
    place: "Ahmedabad, India",
    degree: "B.Tech CSE - Big Data Analytics",
    when: "Sept. 2022 – July 2026",
    cgpa: "9.32",
    rank: "Ranked 2nd in the B.Tech CSE (Big Data Analytics) batch",
  },

  /* Newest first. `tools` must match names in `skills` (or a project tool). */
  experience: [
    {
      id: "quido-dev",
      role: "Software Developer",
      company: "Quido Fintech Services Pvt. Ltd.",
      short: "Quido Fintech",
      place: "Ahmedabad, India",
      when: "May 2026 – Present",
      current: true,
      evolvedFrom: "quido-intern",
      bullets: [
        "Develop and maintain backend services for a suite of Shopify apps, and build new apps for the product line.",
        "Write and run migration scripts for Shopify access tokens and other app-level changes.",
        "Resolve GitHub security alerts across all of the organization’s repositories.",
        "Investigate and resolve customer support tickets, including frontend and routing fixes.",
        "Work hands-on with AWS for the company’s applications, and use Claude Code with plugins and MCP servers to speed up development.",
      ],
      tools: ["Shopify APIs", "AWS", "Git/GitHub", "Claude Code"],
    },
    {
      id: "quido-intern",
      role: "Software Development Intern",
      company: "Quido Fintech Services Pvt. Ltd.",
      short: "Quido Fintech",
      place: "Ahmedabad, India",
      when: "Dec. 2025 – May 2026",
      bullets: [
        "Built scalable web applications using Django and React, contributing to Shopify integrations and Stripe payment workflows.",
        "Developed and maintained RESTful APIs and TypeScript components, improving code reliability and reducing integration errors across payment and e-commerce modules.",
      ],
      tools: ["Django", "React", "TypeScript", "Shopify APIs", "Stripe"],
    },
    {
      id: "synconic",
      role: "Web Development Intern",
      company: "Synconic Solutions and Services Pvt. Ltd.",
      short: "Synconic Solutions",
      place: "Gandhinagar, India",
      when: "June 2024 – July 2024",
      bullets: [
        "Built and deployed a React website with JWT-auth APIs and Tailwind CSS, improving UI responsiveness by 25%.",
        "Designed 3+ UI prototypes in Figma and contributed to Django backend development, gaining hands-on full-stack experience across the project lifecycle.",
      ],
      tools: ["React", "Django", "Tailwind CSS", "Figma"],
    },
    {
      id: "academic",
      role: "Academic Internships",
      company: "Ganpat University & Karma Foundation",
      short: "Ganpat University & Karma Foundation",
      place: "Ahmedabad, India",
      when: "June 2023 – Mar. 2024",
      bullets: [
        "Across three university-led internships: researched cost-efficient home automation (WSRIP), designed a UV-enabled smart dustbin prototype improving hygiene efficiency by 20% (SSRIP), and collected demographic data from 75+ rural families for targeted development programs (Karma Foundation).",
      ],
      tools: [],
    },
  ],

  /* `repo: null` hides the code button. `demo` picks the small interactive on the card. */
  projects: [
    {
      id: "stream-clipper",
      name: "Stream Clipper",
      pitch: "Watches a live Twitch chat, spots the hype, and cuts the Short for you.",
      tools: ["Python", "FFmpeg", "Whisper", "SQLite", "Twitch API", "YouTube Data API"],
      bullets: [
        "Built a Python tool that records live Twitch streams, logs chat over WebSockets, and detects hype moments from chat-rate spikes against a rolling baseline; auto-cuts them into vertical 9:16 Shorts with FFmpeg and burned-in captions generated by Whisper, an AI speech-to-text model.",
        "Integrated OAuth uploads to YouTube through the Data API, with a review queue and daily quota limits; added a CPU/RAM guard that pauses heavy jobs so the PC stays responsive.",
      ],
      repo: null,
      demo: "clipper",
    },
    {
      id: "app-success-analyzer",
      name: "App Success Analyzer",
      pitch: "Predicts whether a mobile app will succeed, using the best of three models.",
      tools: ["Python", "Flask", "XGBoost", "LightGBM", "Scikit-learn", "MongoDB", "Tailwind CSS"],
      bullets: [
        "Built an ML-powered web app predicting mobile app success from key metrics; automated CSV ingestion, cleaning, preprocessing, and EDA using Flask and Pandas, with OTP-based email auth and a MongoDB-backed prediction history system.",
        "Trained XGBoost (81%), LightGBM (79.8%), and Random Forest (78.5%) models with dynamic model selection; integrated LLM-generated insights into the Arena, Advisor, and Blueprint roadmap features.",
      ],
      models: [
        { name: "XGBoost", accuracy: 81 },
        { name: "LightGBM", accuracy: 79.8 },
        { name: "Random Forest", accuracy: 78.5 },
      ],
      repo: "https://github.com/24-ManPatel/App-Success-Analyzer",
      demo: "models",
    },
    {
      id: "doc-emr",
      name: "Doc-EMR",
      pitch: "Lets doctors register, search and manage patient records on web and Android.",
      tools: ["MongoDB", "Express.js", "Node.js", "React", "Tailwind CSS"],
      bullets: [
        "Programmed a full-stack EMR platform enabling doctors to register, search, and manage 100+ patient records; integrated with an Android app for real-time mobile-based record creation and updates.",
        "Built secure REST APIs with Express and MongoDB, and implemented a responsive UI using React and Tailwind CSS, improving cross-device accessibility by 20%.",
      ],
      repo: "https://github.com/24-ManPatel/Doc_EMR",
      demo: "records",
    },
  ],

  /* The six cards. `moves` are real things done with the tool, straight from the résumé. */
  party: [
    {
      tool: "Django",
      job: "Backend",
      moves: [
        "Scalable web apps at Quido Fintech, alongside React",
        "Backend development at Synconic",
      ],
    },
    {
      tool: "Python",
      job: "Language",
      moves: [
        "Stream Clipper: chat-spike detection and automatic clipping",
        "App Success Analyzer: data cleaning, EDA and three trained models",
        "Certified by IBM and NPTEL (IIT Madras)",
      ],
    },
    {
      tool: "Shopify APIs",
      job: "E-commerce",
      moves: [
        "Backend services for a suite of Shopify apps",
        "Migration scripts for access tokens",
        "Shopify integrations, alongside Stripe payment work",
      ],
    },
    {
      tool: "React",
      job: "Frontend",
      moves: [
        "Web apps at Quido Fintech, with TypeScript components",
        "A deployed site with JWT auth at Synconic",
        "The responsive Doc-EMR interface",
      ],
    },
    {
      tool: "AWS",
      job: "Cloud",
      moves: ["Hands-on work across the company’s applications at Quido Fintech"],
    },
    {
      tool: "MongoDB",
      job: "Database",
      moves: [
        "100+ patient records in Doc-EMR",
        "Prediction history in App Success Analyzer",
      ],
    },
  ],

  /* Groups and names follow the résumé. `logo` is a key in src/ui/logos.js. */
  skillGroups: [
    { id: "languages", name: "Languages" },
    { id: "frameworks", name: "Frameworks & Libraries" },
    { id: "data", name: "Databases & Services" },
    { id: "ai", name: "AI Tools" },
    { id: "platforms", name: "Tools & Platforms" },
    { id: "project", name: "From Projects" },
  ],
  skills: [
    { name: "Python", group: "languages", logo: "python", cert: "Python 101 for Data Science (IBM), The Joy of Computing Using Python (NPTEL)" },
    { name: "JavaScript", group: "languages", logo: "javascript" },
    { name: "TypeScript", group: "languages", logo: "typescript" },
    { name: "Java", group: "languages", logo: "java" },
    { name: "R", group: "languages", logo: "r", cert: "Data Visualization with R (BDU)" },
    { name: "Golang", group: "languages", logo: "go" },
    { name: "HTML", group: "languages", logo: "html" },

    { name: "React", group: "frameworks", logo: "react" },
    { name: "Django", group: "frameworks", logo: "django" },
    { name: "Flask", group: "frameworks", logo: "flask" },
    { name: "Node.js", group: "frameworks", logo: "node" },
    { name: "Tailwind CSS", group: "frameworks", logo: "tailwind" },
    { name: "Shopify APIs", group: "frameworks", logo: "shopify" },

    { name: "MySQL", group: "data", logo: "mysql" },
    { name: "MongoDB", group: "data", logo: "mongodb" },
    { name: "Redis", group: "data", logo: "redis" },
    { name: "Stripe", group: "data", logo: "stripe" },
    { name: "Customer.io", group: "data" },
    { name: "Crowdin", group: "data", logo: "crowdin" },

    { name: "Claude Code", group: "ai", logo: "claude", note: "With plugins and MCP servers" },
    { name: "Claude Cowork", group: "ai", logo: "claude" },

    { name: "Git/GitHub", group: "platforms", logo: "github" },
    { name: "AWS", group: "platforms", logo: "aws" },
    { name: "Figma", group: "platforms", logo: "figma" },
    { name: "Postman", group: "platforms", logo: "postman" },
    { name: "Hadoop", group: "platforms", logo: "hadoop", cert: "MapReduce and Yarn (IBM)" },
    { name: "IBM SPSS Modeler", group: "platforms" },
    { name: "Jupyter/Colab", group: "platforms", logo: "jupyter" },

    { name: "XGBoost", group: "project" },
    { name: "LightGBM", group: "project" },
    { name: "Scikit-learn", group: "project", logo: "sklearn" },
    { name: "FFmpeg", group: "project", logo: "ffmpeg" },
    { name: "Whisper", group: "project" },
    { name: "SQLite", group: "project", logo: "sqlite" },
    { name: "Twitch API", group: "project", logo: "twitch" },
    { name: "YouTube Data API", group: "project", logo: "youtube" },
    { name: "Express.js", group: "project", logo: "express" },
  ],

  certifications: [
    { name: "CCNA: Switching, Routing, and Wireless Essentials", issuer: "Cisco" },
    { name: "CCNA: Introduction to Networks", issuer: "Cisco" },
    { name: "Deep Learning with TensorFlow", code: "ML0120EN", issuer: "IBM" },
    { name: "Python 101 for Data Science", code: "PY0101EN", issuer: "IBM" },
    { name: "MapReduce and Yarn", code: "BD0115EN", issuer: "IBM" },
    { name: "Data Visualization with R", code: "DV0151EN", issuer: "BDU" },
    { name: "NPTEL: The Joy of Computing Using Python", issuer: "IIT Madras" },
  ],

  /* The résumé page prints these lines exactly. */
  resumeSkills: [
    ["Languages", "Python, JavaScript, TypeScript, Java, R, Golang, HTML"],
    ["Frameworks & Libraries", "React, Django, Flask, Node.js, Tailwind CSS, Shopify APIs"],
    ["Databases & Services", "MySQL, MongoDB, Redis, Stripe, Customer.io, Crowdin"],
    ["AI Tools", "Claude Code (plugins, MCP servers), Claude Cowork"],
    ["Tools & Platforms", "Git/GitHub, AWS, Figma, Postman, Hadoop, IBM SPSS Modeler, Jupyter/Colab"],
  ],

  /* ---------- Landing conversation ----------
     `go` jumps to a section, `do` runs an action (resume | walk), `to` opens another node. */
  town: {
    start: "hello",
    nodes: {
      hello: {
        lines: [
          "Hey, I’m Man. I build the backend of Shopify apps at Quido Fintech.",
          "This town is my portfolio. Every building is a section you can walk into.",
          "So, what brings you here?",
        ],
        choices: [
          { label: "I’m hiring", to: "hiring" },
          { label: "I’m a developer", to: "developer" },
          { label: "Just looking around", to: "walk" },
        ],
      },
      hiring: {
        lines: ["Good timing. I joined Quido as an intern and became a Software Developer in May 2026. I work with Django, React, AWS and the Shopify APIs."],
        choices: [
          { label: "Read my résumé", do: "resume" },
          { label: "See my experience", go: "work" },
          { label: "Get in touch", go: "contact" },
          { label: "Back", to: "hello" },
        ],
      },
      developer: {
        lines: ["Then start with the projects. One of them watches Twitch chat and cuts the clips for me."],
        choices: [
          { label: "See the projects", go: "projects" },
          { label: "Check my stack", go: "skills" },
          { label: "Start a tech battle", go: "battle" },
          { label: "Back", to: "hello" },
        ],
      },
      walk: {
        lines: ["Take a walk, then. Click a building and I’ll head over, or steer me with the arrow keys."],
        touchLines: ["Take a walk, then. Tap a building and I’ll head over."],
        choices: [
          { label: "Start walking", do: "walk" },
          { label: "Back", to: "hello" },
        ],
      },
    },
    buildings: {
      work: { sign: "WORK", line: "My office. Two roles at Quido Fintech, and the internships that got me there." },
      projects: { sign: "PROJECTS", line: "The workshop. Three builds, each with a small demo you can poke at." },
      skills: { sign: "SKILLS", line: "The library. Every tool on my résumé, and the jobs and projects behind the starred ones." },
      battle: { sign: "BATTLE", line: "The arena. Pick a tool, beat the bug. You’ll do fine." },
      awards: { sign: "AWARDS", line: "The hall. Seven certifications and a second-place finish in my batch." },
      hobbies: { sign: "HOBBIES", line: "The court. Volleyball. Come keep a rally going." },
      contact: { sign: "CONTACT", line: "The post office. My inbox is open." },
    },
  },

  /* ---------- Tech battle ----------
     One `best` move per round. Its line must be true to the résumé. */
  battle: {
    rounds: [
      {
        foe: "EXPIRED TOKENS",
        intro: "EXPIRED TOKENS block the road! A whole suite of Shopify apps is about to lose access.",
        moves: [
          { tool: "Figma", line: "A prettier login screen won’t refresh a token." },
          { tool: "Shopify APIs", best: true, line: "I write and run migration scripts for Shopify access tokens at Quido Fintech.", proof: "work" },
          { tool: "Hadoop", line: "The cluster took longer to start than the fix would have." },
          { tool: "Tailwind CSS", line: "The error page is now beautifully responsive." },
        ],
      },
      {
        foe: "3-HOUR STREAM",
        intro: "A 3-HOUR STREAM blocks the road! Somewhere in there are thirty good seconds.",
        moves: [
          { tool: "Postman", line: "There’s no endpoint for “the funny part”." },
          { tool: "Stripe", line: "Charging the streamer did not shorten the stream." },
          { tool: "Python", best: true, line: "Stream Clipper finds the chat spikes, cuts vertical Shorts with FFmpeg and captions them with Whisper.", proof: "projects" },
          { tool: "MySQL", line: "You stored all three hours. All three hours are still there." },
        ],
      },
      {
        foe: "MYSTERY APP",
        intro: "A MYSTERY APP blocks the road! Will it be a hit or a flop? Nobody can tell.",
        moves: [
          { tool: "XGBoost", best: true, line: "It scored 81%, the best of the three models I trained for App Success Analyzer.", proof: "projects" },
          { tool: "Crowdin", line: "Now it’s a mystery in several languages." },
          { tool: "Redis", line: "You cached the mystery. It’s a very fast mystery." },
          { tool: "HTML", line: "It’s a mystery with a heading now." },
        ],
      },
      {
        foe: "PAPER RECORDS",
        intro: "PAPER RECORDS are piled across the road! Over a hundred patients, one filing cabinet.",
        moves: [
          { tool: "AWS", line: "You put the filing cabinet in the cloud. It’s still a filing cabinet." },
          { tool: "Golang", line: "You searched the drawers concurrently. Impressive, but no." },
          { tool: "Jupyter/Colab", line: "A lovely chart of how many folders there are." },
          { tool: "MongoDB", best: true, line: "Doc-EMR lets doctors register, search and manage 100+ patient records, synced with an Android app.", proof: "projects" },
        ],
      },
    ],
    finale: {
      foe: "OPEN ROLE",
      intro: "The road ends at an OPEN ROLE. It’s looking for a backend-focused developer. Your call.",
    },
  },

  /* ---------- Hobbies ----------
     Shown in this order. A group with no entries stays hidden, so fill in `lines`
     (for example ["Valorant", "FIFA"]) whenever you like and it appears. */
  hobbies: [
    { id: "sports", title: "Sports", lines: ["Volleyball"] },
    { id: "games", title: "Games I play", lines: [] },
    { id: "books", title: "Books I like", lines: [] },
    { id: "music", title: "On repeat", lines: [] },
    { id: "travel", title: "Places I’ve been", lines: [] },
  ],
};

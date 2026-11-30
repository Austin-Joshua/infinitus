export const BLOG_PART_2 = [
  {
    slug: 'mathematics-problem-solving-techniques-and-tricks',
    title: 'Mathematics Problem-Solving Techniques & Tricks',
    keyword: 'math problem solving',
    keywords: ['math problem solving', 'olympiad tricks', 'invariants and parity', 'combinatorial intuition'],
    category: 'Problem Solving',
    tags: ['Techniques', 'Heuristics', 'Algebra', 'Combinatorics'],
    publishedAt: '2026-10-08',
    readMinutes: 8,
    featured: true,
    coverImage: '/events/reverse-logic.webp',
    coverAlt: 'Reverse Logic problem-solving tournament poster showcasing deductive mathematics strategies',
    metaDescription:
      'Master practical math problem-solving techniques—parity invariants, telescoping sums, symmetry, extremal reasoning, and reverse deduction from INFINITUS RIT.',
    excerpt:
      'Seven battle-tested heuristics used by finalists across Mathspire, Reverse Logic, and collegiate olympiads when standard formulas hit a dead end.',
    author: {
      name: 'Austin Joshua M',
      role: 'President, INFINITUS (CSE III Year)',
      bio: 'President of INFINITUS Mathematics Club at RIT Chennai, coordinating technical initiatives, algorithmic contests, and campus olympiads.',
    },
    sections: [
      {
        id: 'mindset-before-algebra',
        heading: 'Why Strategy Selection Beats Brute Force in Math Problem Solving',
        paragraphs: [
          'Strong math problem solving rarely looks like ten pages of frantic algebraic expansion. When experienced contenders confront an unfamiliar identity, tiling constraint, or recursive sequence, they spend their first sixty seconds scouting structure: testing small values (`n = 1, 2, 3`), inspecting symmetry, checking dimensions or degrees, and asking what quantity remains constant.',
          'Whether competing inside fast campus rounds like Reverse Logic or working through dynamic programming recurrences during technical interviews, practicing explicit problem-solving heuristics builds confidence across unfamiliar territory.',
        ],
      },
      {
        id: 'seven-core-tricks',
        heading: 'Seven High-Leverage Problem-Solving Heuristics With Concrete Examples',
        bullets: [
          '1. Test Small Cases Immediately: Never guess general `n = 2026` formulas blindly. Compute `n = 1, 2, 3, 4` carefully—most closed forms and parity cycles reveal themselves within four concrete rows.',
          '2. Track Parity & Modulo Invariants: Whenever steps flip signs, swap adjacent items, or add fixed amounts, analyze the state mod 2, mod 3, or mod 9 (such as checking whether sum invariants prevent reaching a target board configuration).',
          '3. Work Backwards (Reverse Logic): If forward branching explodes exponentially from starting values, start from the desired terminal target and trace forced inverse operations backward.',
          '4. Telescope Messy Sums & Products: Rewrite fractional or radical terms as clean consecutive differences `f(k) − f(k + 1)` via partial fractions or rationalizing denominators so intermediate terms cancel out cleanly.',
          '5. Exploit Cyclic Symmetry & Normalization: In symmetric multi-variable expressions or cyclic inequalities, substituting clean symmetries or dividing out homogeneous scale turns three messy unknowns into one manageable constraint.',
          '6. Double Count Combinatorially: Count elements in a grid, tree, or tournament graph two distinct ways (e.g., summing row counts versus column degrees) to prove identities in three lines without induction.',
          '7. Apply the Extremal Principle & Pigeonhole Bounds: Focusing on the smallest element, longest edge, or maximum discrepancy frequently yields an immediate contradiction that dissolves entire families of possibilities.',
        ],
        internalLinks: [
          { label: 'Full 8-Week Competition Preparation Plan', href: '/blog/how-to-prepare-for-math-competitions-complete-guide' },
          { label: 'See Reverse Logic Event Details', href: '/events/reverse-logic' },
        ],
      },
      {
        id: 'putting-heuristics-into-routine',
        heading: 'How to Build Pattern Recognition Without Memorizing Tricks',
        paragraphs: [
          'Whenever you finish reviewing a solution, pause for two minutes to write down the exact trigger phrase that unlocked it—for instance, "Alternating signs suggested telescoping," or "Integer chessboard moves hinted at coloring parity." Cataloging triggers inside a short review notebook helps your intuition fire the right heuristic automatically under contest timers.',
        ],
        callout:
          'Practice Rule: If a single problem takes twenty minutes and teaches you one clean invariant idea, always re-solve a cousin variation two days later from blank paper.',
      },
    ],
    cta: {
      label: 'Test Your Skills in Live Contests',
      href: '/events',
      subtext: 'Join upcoming puzzle sprints and olympiad challenges organized by INFINITUS.',
    },
  },
  {
    slug: 'interview-series-infinitus-members-share-their-journey',
    title: 'Interview Series - INFINITUS Members Share Their Journey',
    keyword: 'math club member interviews',
    keywords: ['math club member interviews', 'INFINITUS leaders', 'RIT Chennai student leaders'],
    category: 'Community',
    tags: ['Interviews', 'Leadership', 'Mentorship', 'Core Committee'],
    publishedAt: '2026-10-01',
    readMinutes: 6,
    featured: false,
    coverImage: '/team/posters/austin-joshua-m.webp',
    coverAlt: 'Austin Joshua M, President at INFINITUS Math Club 2026-27 leadership spotlight poster',
    metaDescription:
      'Read exclusive math club member interviews with INFINITUS RIT leaders—sharing career growth, hackathon insights, mentoring newcomers, and leadership lessons.',
    excerpt:
      'Presidency and domain leads reflect on stepping from anxious first-year contestants to orchestrating championships, building web software, and mentoring juniors.',
    author: {
      name: 'INFINITUS Editorial Wing',
      role: 'Student Publication Team',
      bio: 'Curates member spotlights, faculty perspectives, and academic interviews at RIT Chennai.',
    },
    sections: [
      {
        id: 'bridges-between-code-design-and-proofs',
        heading: 'Conversations Behind the 29-Member Core Committee at RIT Chennai',
        paragraphs: [
          'Behind every championship poster, interactive web visualizer, and campus puzzle hunt stands a collaborative student organization spanning Computer Science, Electronics, Artificial Intelligence & Data Science, and Faculty Mentors. In this math club member interviews spotlight, Core Committee coordinators reflect on what joining INFINITUS changed in their engineering journey.',
          'Rather than operating solely during annual symposium week, the committee meets across domain teams throughout the academic calendar to brainstorm problem statements, review puzzle wording for edge-case bugs, and ship lasting open-access learning resources.',
        ],
      },
      {
        id: 'cross-wing-reflections',
        heading: 'Technical Engineering Meets Event Storytelling',
        paragraphs: [
          'Students inside our Technical Wing describe how translating textbook mathematics into fast browser experiences—rendering animated Fourier epicycles, interactive knowledge graphs of 47 club events, and mobile liquid gesture physics—demanded deeper mastery than merely passing coursework.',
          'Meanwhile, Event Planning and Design coordinators emphasize empathy for first-time attendees: balancing challenge levels so beginners score early victories while seasoned contenders still find clever final-round twists.',
        ],
      },
      {
        id: 'key-takeaways-from-student-leaders',
        heading: 'Three Practical Pieces of Advice for Incoming Freshmen',
        bullets: [
          'Ownership Teaches Faster Than Passive Attendance: Designing a fair 20-problem round forces you to examine every edge case beforehand and articulate crystal-clear explanations afterward.',
          'Blend Disciplines Openly: Pairing visual design, coding, and rigorous math proofs turns dry concepts like eigenvalues or Euler’s totient function into memorable experiences.',
          'Build Reusable Systems for Future Batches: Documenting clean runbooks, shared templates, and accessible archives lets each succeeding Core Committee innovate from a stronger baseline.',
        ],
        internalLinks: [
          { label: 'Meet All 29 Core Committee Members', href: '/team' },
          { label: 'How to Join INFINITUS RIT', href: '/blog/how-to-join-infinitus-math-club-at-rit' },
        ],
      },
    ],
    cta: {
      label: 'Connect with Our Leadership Team',
      href: '/team',
      subtext: 'Inspect individual committee domains and role responsibilities across 2026–27.',
    },
  },
  {
    slug: 'best-resources-for-mathematics-learning-and-competition-prep',
    title: 'Best Resources for Mathematics Learning & Competition Prep',
    keyword: 'math learning resources',
    keywords: ['math learning resources', 'math books engineering students', 'Scilab and visualization tools'],
    category: 'Resources',
    tags: ['Books', 'Tools', 'Courses', 'Self-Study'],
    publishedAt: '2026-09-24',
    readMinutes: 7,
    featured: false,
    coverImage: '/events/scilab-workshop.webp',
    coverAlt: 'Scilab Scientific Computing Workshop poster by INFINITUS RIT Chennai',
    metaDescription:
      'Curated list of the best math learning resources—olympiad books, visual intuition channels, scientific computing tools like Scilab, and free online archives.',
    excerpt:
      'A vetted stack of classic problem books, interactive visual courses, open-source computational tools, and free competition problem archives for self-learners.',
    author: {
      name: 'INFINITUS Academic Guidance Team',
      role: 'Workshops & Curriculum Wing',
      bio: 'Curates problem sets, Scilab lab guides, and foundational references for INFINITUS workshops.',
    },
    sections: [
      {
        id: 'curated-books-and-platforms',
        heading: 'High-Signal Math Learning Resources Without Information Overload',
        paragraphs: [
          'Searching online for math learning resources easily buries undergraduates beneath hundreds of unvetted PDFs and disconnected video playlists. The fastest way to build lasting mastery—both for engineering coursework and campus competitions—is choosing one trusted interactive visual guide, one foundational textbook, and one structured problem archive per branch.',
          'Rather than rushing passively through solutions, pair visual intuition with active pen-and-paper verification and quick computational experiments.',
        ],
      },
      {
        id: 'recommended-stack-by-pillar',
        heading: 'Books, Platforms & Computational Tools Recommended by Mentors',
        bullets: [
          'Visual & Intuitive Video Series: Grant Sanderson’s 3Blue1Brown (Essence of Linear Algebra, Essence of Calculus, Neural Networks) transforms matrix determinants and series transforms into immediate spatial intuition.',
          'Undergraduate Calculus & Reference Notes: Paul’s Online Math Notes and MIT OpenCourseWare (Gilbert Strang’s Linear Algebra) provide clear worked steps without fluff.',
          'Competition & Olympiad Problem Books: Art of Problem Solving (AoPS) community problem archives, Problem-Solving Strategies by Arthur Engel, and Number Theory by Titu Andreescu.',
          'Open Computational & Plotting Tools: Scilab (featured directly in INFINITUS workshops), Python with NumPy/SymPy, Desmos, and GeoGebra for exploring dynamic trajectories, eigenvalues, and geometric loci visually.',
          'Indian & Global Mathematical Heritage: Inspect Madhava’s infinite series, Brahmagupta’s cyclic quadrilaterals, and Srinivasa Ramanujan’s notebooks highlighted inside our interactive INFINITUS Heritage Timeline.',
        ],
        internalLinks: [
          { label: 'Explore INFINITUS Math Heritage Timeline', href: '/about#heritage' },
          { label: 'See Scilab Workshop Overview', href: '/events/scilab-workshop' },
        ],
      },
      {
        id: 'building-a-sustainable-study-routine',
        heading: 'Pairing Free Resources With Weekly Peer Practice',
        paragraphs: [
          'Even the finest textbooks cannot replace discussing why two approaches work aloud with classmates. Pick one tricky weekly exercise, verify boundary edge cases in Python or Desmos, and share your proof walkthrough inside friend circles or club prep hours.',
        ],
      },
    ],
    cta: {
      label: 'Suggest a Resource or Workshop Topic',
      href: '/contact',
      subtext: 'Have a tool or mathematical subject you want covered in our next campus session?',
    },
  },
  {
    slug: 'infinitus-achievements-and-recognition-2024-2026',
    title: 'INFINITUS Achievements & Recognition 2024-2026',
    keyword: 'math club achievements',
    keywords: ['math club achievements', 'INFINITUS milestones 2024 2026', 'RIT Best Vice President'],
    category: 'Milestones',
    tags: ['Achievements', 'History', 'Awards', 'Impact'],
    publishedAt: '2026-09-18',
    readMinutes: 6,
    featured: false,
    coverImage: '/events/mathspire.webp',
    coverAlt: "Mathspire Expilog '25 four-round flagship mathematics event poster at RIT Chennai",
    metaDescription:
      'Review INFINITUS math club achievements from 2024 to 2026—from Math-O-Fest and Mathspire Expilog to SHINKA 2026 and RIT institutional awards.',
    excerpt:
      'Tracing three years of milestones: flagship conventions, keynote guest lectures, 47 total events hosted, and institutional leadership honours.',
    author: {
      name: 'Sanjay Yuvaraj',
      role: 'Vice President, INFINITUS (ECE III Year)',
      bio: 'Vice President of INFINITUS at RIT Chennai, coordinating interdisciplinary outreach, event operations, and member mentoring.',
    },
    sections: [
      {
        id: 'three-years-of-consistent-growth',
        heading: 'Three Years of Measurable Math Club Achievements (2023–2026)',
        paragraphs: [
          'Every credible campus organization earns lasting trust by delivering consistently across graduating batches rather than peaking once. Reviewing INFINITUS math club achievements from its late-2023 genesis under the Department of Science & Humanities at Rajalakshmi Institute of Technology through 2026 highlights clear, compounding growth in event variety, academic rigor, and regional reach.',
          'What began with four foundational events in late 2023—including an unforgettable National Mathematics Day celebration blending Srinivasa Ramanujan tributes with geometric Mathematical Rangoli art—has evolved into a cornerstone student community hosting 47 total documented programs.',
        ],
      },
      {
        id: 'milestone-highlights-year-by-year',
        heading: 'Defining Milestones Across 2024, 2025 & 2026',
        bullets: [
          '2024 Inter-Departmental & Academic Expansion: Launched Math-O-Fest ’24 multi-track symposium, welcomed keynote speaker Dr. S. Sundararajan from SSN College of Engineering on Cryptographic Number Theory, and hosted the multi-stage Infinity Quest ’24 intellectual marathon.',
          '2025 Flagship Conventions, Multimedia & Institutional Awards: Delivered the 4-stage Mathspire Expilog ’25 championship, launched The Math Podcast breaking down paradoxes and Millennium Prize problems, ran Matrix Reloaded applied linear algebra workshops, and received RIT’s Best Vice President 2024–25 institutional honour.',
          '2026 Regional Outreach & Digital Transformation: Scaled our archive to 47 events across 29 Core Committee leaders, hosted PI-QUEST, PiDoku, and Algo-Odyssey, and welcomed hundreds of Tamil Nadu school students to SHINKA — Strikers 2026 alongside shipping interactive 3D/Fourier web simulations.',
        ],
        internalLinks: [
          { label: 'Explore Complete 2023–2026 Journey Timeline', href: '/about#journey' },
          { label: 'View Event Highlights Gallery', href: '/gallery' },
        ],
      },
      {
        id: 'looking-ahead',
        heading: 'Looking Forward: Deepening Technical & Olympiad Culture',
        paragraphs: [
          'Moving into 2026–27, INFINITUS continues uniting pure mathematical intuition with modern software hackathons like Ramanujan Reimagined, open educational writing, and collaborative mentoring across campuses in Chennai.',
        ],
      },
    ],
    cta: {
      label: 'Read More About Our Journey',
      href: '/about',
      subtext: 'Inspect interactive chronological cards inside the About page.',
    },
  },
  {
    slug: 'mathematical-thinking-in-careers-infinitus-insights',
    title: 'Mathematical Thinking in Careers - INFINITUS Insights',
    keyword: 'mathematics careers',
    keywords: ['mathematics careers', 'applied math engineering jobs', 'analytical problem solving skills'],
    category: 'Careers',
    tags: ['Careers', 'AI & Data', 'Engineering', 'Problem Solving'],
    publishedAt: '2026-09-10',
    readMinutes: 7,
    featured: false,
    coverImage: '/events/matrix-reloaded.webp',
    coverAlt: 'Matrix Reloaded linear algebra and data systems workshop poster by INFINITUS RIT',
    metaDescription:
      'Discover how mathematics careers thrive across AI, software engineering, cryptography, and quantitative finance—backed by INFINITUS RIT insights.',
    excerpt:
      'Why employers consistently prize mathematical maturity—probabilistic reasoning, graph intuition, and clean abstraction—across software, AI, and hardware roles.',
    author: {
      name: 'INFINITUS Career & Technical Advisory',
      role: 'Senior Student Contributors',
      bio: 'Upper-division CSE, ECE, and AI&DS leads bridging mathematical training with industry interviews.',
    },
    sections: [
      {
        id: 'why-analytical-rigor-compounds',
        heading: 'How Mathematics Careers Extend Far Beyond Traditional Academia',
        paragraphs: [
          'Far too many undergraduates assume mathematics careers lead solely to classroom instruction or pure academic papers. In today’s engineering economy, organizations depend heavily on quantitative fluency—the rare ability to translate messy real-world requirements into clean abstractions, worst-case performance invariants, and testable statistical hypotheses.',
          'Programming frameworks rotate every few years, yet strong mathematical intuition in linear algebra, discrete structures, and probability stays timeless across every major technology transition.',
        ],
      },
      {
        id: 'high-impact-industry-paths',
        heading: 'Core Technology & Analytical Career Tracks Powered by Math',
        bullets: [
          'Artificial Intelligence & Machine Learning Engineering: Built atop multivariable partial derivatives, convex gradient descent, Singular Value Decomposition, vector embeddings, and Bayesian confidence bounds.',
          'Algorithms, Search & Distributed Systems Architecture: Powered directly by graph algorithms, amortized time-space complexity proofs, consistent hashing, and queueing probability.',
          'Cryptography, FinTech & Security Engineering: Rooted in modular arithmetic, prime factorization hardness, elliptic-curve groups, zero-knowledge proofs, and entropy analysis.',
          'Data Analytics, Operations & Product Experimentation: Driven by hypothesis testing, unbiased A/B sampling, variance reduction, and clear data visualization.',
        ],
        internalLinks: [
          { label: 'Read Real-Life Math Case Studies', href: '/blog/mathematics-in-real-life-infinitus-case-studies' },
          { label: 'Explore Mathspire Competition', href: '/events/mathspire' },
        ],
      },
      {
        id: 'standing-out-in-placements',
        heading: 'How INFINITUS Experience Translates Into Technical Interviews',
        paragraphs: [
          'During coding assessments and systems design rounds, recruiters look closely at how candidates reason aloud when stuck. Habitually stating base cases, verifying boundary invariants, and analyzing edge complexity—skills practiced weekly in campus math relays and hackathons—gives engineering applicants an unmistakable edge.',
        ],
      },
    ],
    cta: {
      label: 'Build Quantitative Projects With Us',
      href: '/contact',
      subtext: 'Join technical projects and peer interview prep sessions at INFINITUS.',
    },
  },
  {
    slug: 'event-report-shinka-strikers-2026',
    title: 'Event Report: SHINKA — Strikers 2026',
    keyword: 'SHINKA Strikers 2026',
    keywords: ['SHINKA Strikers 2026', 'SHINKA RIT Chennai', 'inter school math championship Tamil Nadu'],
    category: 'Event Reports',
    tags: ['SHINKA 2026', 'Event Recap', 'School Outreach', 'Championship'],
    publishedAt: '2026-09-02',
    readMinutes: 6,
    featured: true,
    coverImage: '/events/shinka-2026.webp',
    coverAlt: 'SHINKA Strikers 2026 championship showcase poster organized by INFINITUS RIT',
    metaDescription:
      'Full event report on SHINKA — Strikers 2026 organized by INFINITUS at RIT Chennai—highlighting Math Olympiad, Math Bee, Innovation Expo, and student takeaways.',
    excerpt:
      'Recapping two days of Olympiad energy, Math Bee finals, and live innovation prototypes welcoming hundreds of high school competitors to RIT Chennai.',
    author: {
      name: 'Austin Joshua M & Josewa Aghai',
      role: 'INFINITUS Executive & Operations Leads',
      bio: 'Co-led organizational execution across SHINKA — Strikers 2026 rounds and logistics.',
    },
    sections: [
      {
        id: 'shinka-overview',
        heading: 'Two Days of Regional Mathematical Ambition at RIT Chennai',
        paragraphs: [
          'SHINKA — Strikers 2026 marked one of the most ambitious milestones in INFINITUS history: opening campus auditoriums and competition halls at Rajalakshmi Institute of Technology to bright high school contenders across Tamil Nadu for a two-day festival of analytical discovery.',
          'Rather than running a single isolated test paper, the Core Committee engineered a multi-format championship welcoming both solo Olympiad thinkers and team-oriented makers eager to bridge mathematics with science innovation.',
        ],
      },
      {
        id: 'competition-tracks-and-highlights',
        heading: 'Three Defining Pillars of SHINKA — Strikers 2026',
        bullets: [
          'Olympiad Problem-Solving Track: Challenging written rounds designed to reward geometric insight, clean parity observations, and creative algebraic substitutions rather than mechanical rote drilling.',
          'Stage Math Bee Showdown: Fast-paced auditorium heats demanding mental calculation speed, keen listening accuracy, and steady composure in front of cheering classmates and faculty mentors.',
          'Student Innovation & Mathematical Modeling Expo: Teams demonstrated creative physical and digital science projects showcasing symmetry, optimization, and applied mathematical reasoning.',
        ],
        internalLinks: [
          { label: 'View Official SHINKA Event Record', href: '/events/shinka-2026' },
          { label: 'See Event Moments in Gallery', href: '/gallery' },
        ],
      },
      {
        id: 'organizing-lessons-and-next-edition',
        heading: 'Participant Feedback & Operational Takeaways',
        paragraphs: [
          'Running simultaneous examination halls, real-time evaluation desks, hospitality logistics, and auditorium finales challenged all 29 Core Committee coordinators to operate as one cohesive team. Visiting school mentors and students praised both the warmth of RIT hospitality and the refreshing creativity of problem statements—setting an energetic benchmark for every future outreach championship.',
        ],
      },
    ],
    cta: {
      label: 'Host or Partner on Future Championships',
      href: '/contact',
      subtext: 'Schools and student partners can connect directly with our outreach team.',
    },
  },
  {
    slug: 'frequently-asked-questions-about-infinitus-math-club',
    title: 'Frequently Asked Questions About INFINITUS Math Club',
    keyword: 'INFINITUS FAQ',
    keywords: ['INFINITUS FAQ', 'RIT mathematics club questions', 'join INFINITUS'],
    category: 'FAQ',
    tags: ['FAQ', 'Joining', 'Membership', 'Events'],
    publishedAt: '2026-08-25',
    readMinutes: 5,
    featured: false,
    coverImage: '/events/infinity-quest.webp',
    coverAlt: 'Infinity Quest puzzle challenge poster showcasing INFINITUS interactive club culture',
    metaDescription:
      'Answers to top INFINITUS FAQ—how to join at RIT Chennai, membership cost, time commitment, skill requirements, event certificates, and contact details.',
    excerpt:
      'Clear answers to every common question from incoming RIT students regarding participation, Core Committee recruitment, commitment, and benefits.',
    author: {
      name: 'INFINITUS Core Committee',
      role: 'Membership & Operations Desk',
      bio: 'Supporting RIT students across inquiries, recruitment, and event registrations.',
    },
    sections: [
      {
        id: 'common-questions-overview',
        heading: 'Everything You Want to Ask Before Your First Event (INFINITUS FAQ)',
        paragraphs: [
          'Whether you discovered our event boards in academic blocks at Rajalakshmi Institute of Technology or found our interactive portal online, this INFINITUS FAQ answers the practical questions incoming students ask most frequently about joining activities, applying for leadership roles, balancing coursework, and contacting the team.',
          'If your exact question is not answered below, submit our General Queries Google Form or write directly to our official club inbox—we respond promptly ahead of every event cycle.',
        ],
        internalLinks: [
          { label: 'Open Recruitment & Queries Page', href: '/contact' },
          { label: 'Read Detailed Joining Guide', href: '/blog/how-to-join-infinitus-math-club-at-rit' },
        ],
      },
    ],
    faqs: [
      {
        question: 'What is INFINITUS?',
        answer:
          'INFINITUS is the official Mathematics Club at Rajalakshmi Institute of Technology (RIT Chennai), founded in late 2023 to cultivate logical reasoning, applied computation, and creative mathematical problem solving through 47+ campus events.',
      },
      {
        question: 'How do I join INFINITUS at RIT Chennai?',
        answer:
          'You can participate in workshops and competitions directly via the links on our Events page or Instagram (@infinitus_club.rit), and apply for official Core Committee roles via the recruitment form on our Contact page.',
      },
      {
        question: 'Is there any membership fee required?',
        answer:
          'Participating in general club activities and joining the Core Committee carries no club membership fee; select major external workshops or symposiums clearly state any applicable registration details upfront.',
      },
      {
        question: 'Do I need olympiad medals or top math grades to join?',
        answer:
          'Not at all. Curiosity, consistency, and willingness to learn or contribute (whether solving puzzles, writing code, designing posters, or coordinating logistics) matter far more than prior contest medals.',
      },
      {
        question: 'What is the typical weekly time commitment?',
        answer:
          'General participants attend events whenever their schedule allows. Core Committee coordinators invest a few flexible hours ahead of scheduled workshops or flagship events without disrupting exam prep.',
      },
      {
        question: 'Can first-year students join or volunteer?',
        answer:
          'Yes! First-year students across all B.E. / B.Tech. departments actively compete, volunteer, and grow into domain leadership positions within INFINITUS.',
      },
      {
        question: 'How can I contact INFINITUS for collaborations or questions?',
        answer:
          'Email infinitus@ritchennai.edu.in, submit our General Queries form on the Contact page, or reach out directly via Instagram @infinitus_club.rit.',
      },
    ],
    cta: {
      label: 'Still Have Questions? Contact Us',
      href: '/contact',
      subtext: 'Send a direct message via our query form or official club email.',
    },
  },
];

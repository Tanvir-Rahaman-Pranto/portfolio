export const profile = {
  fullName: 'Tanvir Rahaman Pranto',
  title: 'Computer Science & Engineering Student',
  shortIntro: 'CSE undergraduate at United International University, majoring in Software Engineering, with a focus on backend development, DevOps and game development.',
  about: [
    'I am a Computer Science and Engineering undergraduate at United International University, majoring in Software Engineering.',
    'I have foundational knowledge of programming, web technologies, and database systems.',
    'I have completed academic projects involving web application development, database design, backend functionality, and AI-based game development.',
  ].join('\n\n'),
  email: 'tanvirrahamanpranto0@gmail.com',
  phones: ['01629671648', '01540093283'],
  location: 'Dhaka, Bangladesh',
  githubUrl: 'https://github.com/Tanvir-Rahaman-Pranto',
  linkedinUrl: 'https://linkedin.com/in/tanvir-rahaman-pranto-006995457',
  availability: '',
  careerInterests: ['Backend Development', 'DevOps Engineering', 'Game Development', 'Software Engineering'],
  currentlyLearning: ['Django (Python backend development)', 'Unity (game development)'],
  goals: '',
  softSkills: ['Communication', 'Teamwork and Collaboration', 'Leadership', 'Problem-Solving'],
  languages: ['Bengali – Native', 'English – Conversational'],
};

export const settings = {
  siteTitle: 'Tanvir Rahaman Pranto | CSE Student',
  metaDescription: 'Portfolio of Tanvir Rahaman Pranto, a Computer Science & Engineering student at United International University in Dhaka, interested in backend development, DevOps and game development.',
  keywords: ['Tanvir Rahaman Pranto', 'Computer Science student', 'United International University', 'Backend Development', 'DevOps', 'Game Development', 'Dhaka'],
  footerText: 'Computer Science & Engineering, United International University.',
  contactEmail: 'tanvirrahamanpranto0@gmail.com',
  githubUsername: 'Tanvir-Rahaman-Pranto',
};

export const skills: Record<string, string[]> = {
  'Programming languages': ['Python', 'C', 'C++', 'JavaScript', 'PHP'],
  'Web technologies': ['HTML5', 'CSS3', 'Laravel'],
  Databases: ['MySQL', 'PostgreSQL'],
  Libraries: ['Pygame'],
  Tools: ['Git', 'GitHub', 'Figma', 'Unity Hub', 'Supabase'],
  'Currently learning': ['Django', 'Unity'],
};

export const projects = [
  {
    slug: 'uiu-lost-and-found',
    title: 'UIU Lost & Found',
    category: 'Academic Project – DBMS Lab',
    teamType: 'Team Project',
    summary: 'A campus lost-and-found web application where students can register, report lost or found items with photos, and contact the poster to arrange a return.',
    technologies: ['PHP', 'MySQL/MariaDB', 'HTML', 'CSS', 'JavaScript', 'Apache/XAMPP'],
    features: [
      'Designed an eight-table relational database schema.',
      'Used foreign keys and cascading deletes.',
      'Documented the database architecture with an ER diagram and SQL dumps.',
      'Implemented session-based authentication with bcrypt password hashing.',
      'Implemented keyword search with type, status and category filters.',
      'Implemented comments and profile management.',
      'Added owner-only resolve and delete actions.',
    ],
  },
  {
    slug: 'uiu-friends',
    title: 'UIU Friends – Loan and Crowdfunding Platform',
    category: 'Academic Project – Web Development Course',
    teamType: 'Team Project',
    summary: 'A full-stack peer-to-peer lending and crowdfunding platform.',
    technologies: ['PHP', 'MySQL', 'JavaScript', 'HTML', 'CSS'],
    features: [
      'Loan requests, lender bids, loan agreements and repayments.',
      'Fundraising campaigns and donations.',
      'PHP JSON API endpoints for authentication, loans, campaigns, users and dashboards.',
      'PDO prepared statements and session-based authentication.',
      'Integrated a 13-table MySQL database with a JavaScript frontend.',
      'User profiles, reviews and trust ratings.',
      'Notifications and dashboards.',
    ],
  },
  {
    slug: 'a-star-escape',
    title: 'A* Escape – The Living Network',
    category: 'Academic Project – AI Lab',
    teamType: 'Group Project',
    summary: 'An adaptive maze-escape game where an enemy uses A* pathfinding to continuously re-plan its route to the player.',
    technologies: ['Python', 'Pygame', 'A* Pathfinding', 'Genetic Algorithms', 'Cellular Automata'],
    features: [
      'Predictive enemy AI that targets the player’s heading.',
      'Enemy speed adapts to level and backtracking.',
      'Procedural maze generation.',
      'Genetic algorithms using crossover and mutation.',
      'Cellular automata for map generation.',
      'Movement heatmaps that adapt the environment.',
      'Team collaboration through Git branches and pull requests.',
      'Resolved merge-related bugs across the codebase.',
    ],
  },
];

export const education = {
  degree: 'BSc in Computer Science and Engineering',
  institution: 'United International University (UIU)',
  major: 'Software Engineering',
  cgpa: '3.36 / 4.00',
  credits: '88',
  period: 'Expected graduation: Late 2027 – January 2028',
};

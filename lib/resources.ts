export type FieldType = 'text' | 'textarea' | 'list' | 'number' | 'boolean' | 'select' | 'date' | 'url' | 'image' | 'email';

export type Field = {
  name: string; label: string; type: FieldType;
  required?: boolean; max?: number; help?: string;
  options?: { value: string; label: string }[];
  optionsFrom?: 'categories' | 'repos';
};

export type Resource = {
  model: 'project' | 'skillCategory' | 'skill' | 'education' | 'experience' | 'certificate' | 'socialLink';
  title: string; singular: string;
  titleField: string; columns: string[];
  groupBy?: string; // ordering is kept within this field
  defaults?: Record<string, unknown>;
  fields: Field[];
};

export const resources: Record<string, Resource> = {
  projects: {
    model: 'project', title: 'Projects', singular: 'project', titleField: 'title',
    columns: ['category', 'featured', 'visible'],
    defaults: { visible: true, status: 'COMPLETED' },
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true },
      { name: 'slug', label: 'URL slug', type: 'text', help: 'Leave empty to generate it from the title.' },
      { name: 'category', label: 'Category', type: 'text', required: true },
      { name: 'teamType', label: 'Type', type: 'text', help: 'For example: Team Project' },
      { name: 'summary', label: 'Description', type: 'textarea', required: true, max: 600 },
      { name: 'features', label: 'Features and contributions', type: 'list', help: 'One per line.' },
      { name: 'caseStudy', label: 'Detailed case study', type: 'textarea', max: 10000, help: 'Blank lines separate paragraphs.' },
      { name: 'technologies', label: 'Technologies', type: 'list', help: 'One per line.' },
      { name: 'imageUrl', label: 'Thumbnail', type: 'image' },
      { name: 'repoFullName', label: 'Linked GitHub repository', type: 'select', optionsFrom: 'repos' },
      { name: 'githubUrl', label: 'GitHub URL', type: 'url', help: 'Overrides the linked repository address.' },
      { name: 'liveUrl', label: 'Live demo URL', type: 'url' },
      { name: 'status', label: 'Status', type: 'select', required: true, options: [
        { value: 'COMPLETED', label: 'Completed' }, { value: 'IN_PROGRESS', label: 'In progress' },
        { value: 'PLANNED', label: 'Planned' }, { value: 'ARCHIVED', label: 'Archived' }] },
      { name: 'featured', label: 'Featured', type: 'boolean' },
      { name: 'visible', label: 'Visible on the website', type: 'boolean' },
    ],
  },
  'skill-categories': {
    model: 'skillCategory', title: 'Skill categories', singular: 'category', titleField: 'name', columns: [],
    fields: [{ name: 'name', label: 'Name', type: 'text', required: true }],
  },
  skills: {
    model: 'skill', title: 'Skills', singular: 'skill', titleField: 'name', columns: ['categoryId', 'icon'], groupBy: 'categoryId',
    fields: [
      { name: 'name', label: 'Name', type: 'text', required: true },
      { name: 'categoryId', label: 'Category', type: 'select', required: true, optionsFrom: 'categories' },
      { name: 'icon', label: 'Icon', type: 'text', max: 8, help: 'Optional: an emoji or a short symbol.' },
    ],
  },
  education: {
    model: 'education', title: 'Education', singular: 'qualification', titleField: 'degree', columns: ['institution'],
    fields: [
      { name: 'degree', label: 'Degree', type: 'text', required: true },
      { name: 'institution', label: 'Institution', type: 'text', required: true },
      { name: 'major', label: 'Major', type: 'text' },
      { name: 'cgpa', label: 'CGPA / result', type: 'text' },
      { name: 'credits', label: 'Completed credits', type: 'text' },
      { name: 'period', label: 'Period or expected graduation', type: 'text' },
      { name: 'description', label: 'Notes', type: 'textarea' },
    ],
  },
  experience: {
    model: 'experience', title: 'Experience', singular: 'entry', titleField: 'title', columns: ['organization', 'type', 'visible'],
    defaults: { visible: true, type: 'Activity' },
    fields: [
      { name: 'title', label: 'Role or activity', type: 'text', required: true },
      { name: 'organization', label: 'Organization', type: 'text', required: true },
      { name: 'type', label: 'Type', type: 'select', required: true, options: ['Internship', 'Work', 'Volunteering', 'Extracurricular', 'Activity'].map((v) => ({ value: v, label: v })) },
      { name: 'period', label: 'Period', type: 'text' },
      { name: 'description', label: 'Description', type: 'textarea' },
      { name: 'visible', label: 'Visible on the website', type: 'boolean' },
    ],
  },
  certificates: {
    model: 'certificate', title: 'Certificates', singular: 'certificate', titleField: 'name', columns: ['issuer', 'issueDate'],
    fields: [
      { name: 'name', label: 'Certificate name', type: 'text', required: true },
      { name: 'issuer', label: 'Issuing organization', type: 'text', required: true },
      { name: 'issueDate', label: 'Issue date', type: 'date' },
      { name: 'credentialUrl', label: 'Credential URL', type: 'url' },
      { name: 'imageUrl', label: 'Certificate image', type: 'image' },
      { name: 'description', label: 'Description', type: 'textarea' },
    ],
  },
  'social-links': {
    model: 'socialLink', title: 'Social links', singular: 'link', titleField: 'label', columns: ['url'],
    fields: [
      { name: 'label', label: 'Label', type: 'text', required: true },
      { name: 'url', label: 'URL', type: 'url', required: true },
    ],
  },
};

export const profileFields: Field[] = [
  { name: 'fullName', label: 'Full name', type: 'text', required: true },
  { name: 'title', label: 'Professional title', type: 'text', required: true },
  { name: 'shortIntro', label: 'Short introduction', type: 'textarea', required: true, max: 500 },
  { name: 'about', label: 'About me', type: 'textarea', required: true, max: 5000, help: 'Blank lines separate paragraphs.' },
  { name: 'imageUrl', label: 'Profile picture', type: 'image' },
  { name: 'email', label: 'Email', type: 'email', required: true },
  { name: 'phones', label: 'Phone numbers', type: 'list', help: 'One per line. Leave empty to hide.' },
  { name: 'location', label: 'Location', type: 'text' },
  { name: 'githubUrl', label: 'GitHub URL', type: 'url' },
  { name: 'linkedinUrl', label: 'LinkedIn URL', type: 'url' },
  { name: 'availability', label: 'Availability status', type: 'text', help: 'Shown as a badge in the hero. Leave empty to hide.' },
  { name: 'careerInterests', label: 'Career interests', type: 'list', help: 'One per line.' },
  { name: 'currentlyLearning', label: 'Currently learning', type: 'list', help: 'One per line.' },
  { name: 'goals', label: 'Professional development goals', type: 'textarea', max: 2000 },
  { name: 'softSkills', label: 'Soft skills', type: 'list', help: 'One per line.' },
  { name: 'languages', label: 'Languages', type: 'list', help: 'One per line.' },
];

export const settingsFields: Field[] = [
  { name: 'siteTitle', label: 'Website title', type: 'text', required: true },
  { name: 'metaDescription', label: 'Meta description', type: 'textarea', required: true, max: 320 },
  { name: 'keywords', label: 'SEO keywords', type: 'list', help: 'One per line.' },
  { name: 'faviconUrl', label: 'Favicon', type: 'image', help: 'Square PNG, JPG or WebP.' },
  { name: 'accentColor', label: 'Theme accent color', type: 'text', required: true, help: 'Hex value such as #34d9e9' },
  { name: 'footerText', label: 'Footer text', type: 'text' },
  { name: 'contactEmail', label: 'Contact email', type: 'email', required: true },
  { name: 'githubUsername', label: 'Public GitHub username', type: 'text', required: true },
];

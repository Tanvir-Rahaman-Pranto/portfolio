import 'dotenv/config';
import { createPrisma } from '../lib/prisma';
import { education, profile, projects, settings, skills } from './seed-data';

const db = createPrisma();

// Creates missing content only, so re-running never overwrites edits made in /admin.
async function main() {
  await db.profile.upsert({ where: { id: 1 }, create: { id: 1, ...profile }, update: {} });
  await db.siteSettings.upsert({ where: { id: 1 }, create: { id: 1, ...settings }, update: {} });
  if ((await db.skillCategory.count()) === 0) {
    for (const [order, [name, items]] of Object.entries(skills).entries()) {
      await db.skillCategory.create({
        data: { name, sortOrder: order, skills: { create: items.map((skill, sortOrder) => ({ name: skill, sortOrder })) } },
      });
    }
  }
  if ((await db.project.count()) === 0) {
    for (const [sortOrder, project] of projects.entries()) await db.project.create({ data: { ...project, sortOrder, featured: true } });
  }
  if ((await db.education.count()) === 0) await db.education.create({ data: education });
  console.log('Seed complete.');
}

main().finally(() => db.$disconnect());

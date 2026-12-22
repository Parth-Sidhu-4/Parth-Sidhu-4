import en from './locales/en.json';
import languages from './data/languages.json';
import projects from './data/projects.json';
import writing from './data/writing.json';
import skills from './data/skills.json';
import socials from './data/socials.json';
export { en, languages, projects, writing, skills, socials };
export type Dictionary = Record<string, string>;
export type Project = (typeof projects)[number];
export type Work = (typeof writing)[number];
const locales = import.meta.glob<Dictionary>('./locales/*.json', { import: 'default' });
export async function loadLocale(code: string): Promise<Dictionary> {
  if (code === 'en') return en;
  const load = locales['./locales/' + code + '.json'];
  if (!load) throw Error('Unknown locale');
  return { ...en, ...(await load()) };
}
import history from './data/history.json';
export const {experience,schools,orgs,logos}=history;
export const study = ['java', 'datastructures', 'deep_learning', 'gans', 'awp', 'cuda'];
export const nav = [
  ['index', 'nav_home'],
  ['projects', 'nav_projects'],
  ['experience', 'experience_heading'],
  ['writing', 'nav_poems_articles'],
  ['contact', 'nav_connect'],
];
export const email = socials.find((x) => x.url.startsWith('mailto:'))!.url.slice(7);
export function textOf(item: Work) {return item.body;}

// Comic titles belong only to the English homepage, never the résumé or nav.
const comicTitles = {
  files: 'Multiverse Lab',
  experience_heading: 'Field Missions',
  education_heading: 'Origin story',
  skills_heading: 'Web of Powers',
  nav_connect: 'Open a Portal',
};
export function sectionTitle(t: Dictionary, locale: string, key: keyof typeof comicTitles) {
  return locale === 'en' ? comicTitles[key] + ' - ' + t[key] : t[key];
}

import { readFileSync as read, existsSync } from 'node:fs';
import assert from 'node:assert/strict';
function json(path) {
  return JSON.parse(read('src/lib/' + path + '.json', 'utf8'));
}
const projects = json('data/projects'),
  writing = json('data/writing'),
  langs = json('data/languages');
const profile = JSON.parse(read('content/profile.json', 'utf8'));
for (const { code } of langs) {
  for (const key of ['lead', 'about_opening', 'about_story', 'about_poet', 'about_closing']) {
    assert.ok(profile[key][code]?.trim(), code + ' missing ' + key);
  }
}
for (const { code } of langs) {
  assert.doesNotMatch(profile.lead[code], /[|｜]/, code + ' still uses a legacy tagline');
  assert.equal(json('locales/' + code).lead, profile.lead[code].trim());
}
const all = [...projects, ...writing];
assert.equal(new Set(all.map((x) => x.id)).size, all.length);
assert.equal(new Set(langs.map((x) => x.code)).size, 30);
const keys = Object.keys(json('locales/en')).filter(
  (key) =>
    ![
      'page_title',
      'hero_tagline',
      'hero_welcome',
      'projects_coming_soon',
    ].includes(key),
);
for (const { code } of langs) {
  const d = json('locales/' + code);
  for (const key of [
    ...keys,
    ...projects.flatMap((p) => [
      'project_' + p.id + '_desc',
      'project_' + p.id + '_title',
    ]),
  ])
    assert.ok(d[key], code + ' missing ' + key);
}
for (const { body:s, type } of writing) {
  assert.ok(s.trim());
  if (type === 'article')
    assert.doesNotMatch(s, /<(?!\/?(?:br|p|em|strong)>)/i);
}
for (const p of projects)
  if (p.url) assert.equal(new URL(p.url).protocol, 'https:');
for (const f of ['cover.webp', 'plates.webp', 'tangerines.jpg'])
  assert.ok(existsSync('static/images/' + f));
console.log(
  'Checked',
  langs.length,
  'languages,',
  projects.length,
  'projects,',
  writing.length,
  'pieces of writing.',
);
for (const {icon} of json('data/socials')) assert(existsSync('static'+icon));

for (const { code } of langs) {
  const ui = JSON.parse(read('content/interface/' + code + '.json', 'utf8'));
  for (const key of ['files', 'experience_heading', 'education_heading', 'skills_heading', 'install', 'ios_install', 'earth', 'enter', 'shimla', 'music_notice', 'privacy', 'language', 'mute', 'unmute', 'play', 'pause']) {
    assert.ok(ui[key]?.trim(), code + ' missing ' + key);
  }
  assert.match(ui.earth, /1218/);
  assert.match(ui.enter, /1218/);
}

# Editing Parth’s Almanac

1. In the repository’s Settings → Pages, select GitHub Actions. Check the Publish Almanac run on the Actions tab.
2. Sign into https://app.pagescms.org/ with GitHub. Authorise only Parth-Sidhu-4/Parth-Sidhu-4 and open main. Keep yourself as the sole repository writer and invite no CMS collaborators. The files and their history are public. Keep private drafts and secrets elsewhere.
3. Choose a collection. For projects, enter a unique permanent ID like flight-radar, category, tools, English title and English description. Paste an HTTPS project link if available. A smaller order appears earlier. Upload a wide image or select a built-in art number from 0 to 10.
4. Add translations using the language selector whenever ready. Empty localized fields fall back to English. Poetry and articles each retain their original language. Use plain text for poems. For articles use paragraphs wrapped in <p> tags, with optional strong, em and br tags without attributes.
5. Keep at least one project, employer, school and song. Keep Email with a mailto link. Update the credits in src/routes/credits/notice.md when changing songs. The profile photo is separate from the composited unmasking artwork.
6. Saving to main commits a new version. Check Actions for build errors. Undo mistakes with a revert of the affected commit. The previous site is on backup/netflix-15ad4de.

For local development use Node 22, npm ci and npm run dev. Run npm run check and npm run build:pages before publishing. Edit content/ directly if preferred. The files generated in src/lib/locales and the generated data files are rebuilt on each run.

## Cover and turntable

The localized cover opens on each page load, including shared links, except the direct privacy link. Enter or Escape opens the site. Internal navigation keeps the cover closed. Opening hours in the Mixtape collection use the visitor’s local clock. The most recent start hour wins, including across midnight. Leave an hour empty to keep a song in the queue without making it an opening track. Choose a six-digit hex colour for each record label.

After entry, the homepage loads YouTube when the player comes into view. Playback starts with sound unless the visitor has muted it. Browser playback restrictions may require pressing Play inside YouTube. Drag the tonearm to seek or focus it and use the arrow keys in five-second steps. Home and End jump to the beginning and end.

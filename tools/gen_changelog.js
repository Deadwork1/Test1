// Builds CHANGELOG.md from patchnotes.js, so the two never disagree (patchnotes.js is the one to edit).
// Usage: node tools/gen_changelog.js [game folder]          writes CHANGELOG.md
//        node tools/gen_changelog.js [game folder] --check  exits 1 if CHANGELOG.md is out of date
const fs = require('fs'), path = require('path'), vm = require('vm');
const args = process.argv.slice(2), check = args.includes('--check');
const dir = path.resolve(args.find(a => a !== '--check') || path.join(__dirname, '..'));
const ctx = {}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(dir, 'patchnotes.js'), 'utf8') + '\nthis.PATCH_NOTES = PATCH_NOTES;', ctx);
let out = '# Changelog\n\nGenerated from [patchnotes.js](patchnotes.js) by `node tools/gen_changelog.js`. Do not edit by hand: add releases to patchnotes.js and run the script.\n';
for (const n of ctx.PATCH_NOTES) {
  out += `\n## ${n.version}${n.title ? ' – ' + n.title : ''}${n.date ? ' (' + n.date + ')' : ''}\n\n`;
  for (const c of n.changes) out += `- ${c}\n`;
}
const file = path.join(dir, 'CHANGELOG.md');
if (check) {
  const cur = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  if (cur !== out) { console.error('CHANGELOG.md is out of date: run node tools/gen_changelog.js'); process.exit(1); }
  console.log('CHANGELOG.md up to date (' + ctx.PATCH_NOTES.length + ' releases)');
} else { fs.writeFileSync(file, out); console.log('wrote CHANGELOG.md (' + ctx.PATCH_NOTES.length + ' releases)'); }

// sites/attic: Attic's product page (attic.kaushik.sh), one static page with its own Pages project.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");

const DIR = path.join(__dirname, "..", "sites", "attic");
const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const refs = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map((m) => m[1]);
const local = refs.filter((r) => !/^https:/.test(r));

test("attic page: every local file it names exists, and every file there is used", () => {
  for (const r of local) assert.ok(fs.existsSync(path.join(DIR, r)), `sites/attic/index.html names ${r}, which is not in sites/attic/`);
  const used = new Set([...local, "index.html", "social.png"]);
  for (const f of fs.readdirSync(DIR, { recursive: true }).filter((f) => fs.statSync(path.join(DIR, f)).isFile() && !f.endsWith(".DS_Store")))
    assert.ok(used.has(f), `sites/attic/${f} would be published but the page never uses it`);
});

test("attic page: the download is the stable link, so a new release needs no edit here", () => {
  assert.ok(refs.includes("https://github.com/kaushikb9/attic/releases/latest/download/Attic.dmg"), "the stable Attic.dmg link is gone from sites/attic/index.html");
});

test("attic page: the privacy claim links to its proof (KB, 2026-12-20: people should be able to verify it themselves)", () => {
  const claim = html.match(/<h2>Photos never leave your Mac<\/h2>[\s\S]*?<\/section>/);
  assert.ok(claim, "the privacy section is gone from sites/attic/index.html");
  for (const href of ["https://github.com/kaushikb9/attic", "https://github.com/kaushikb9/attic#private-and-you-can-check"])
    assert.ok(claim[0].includes(`href="${href}"`), `the privacy section must link ${href}`);
});

test("attic page: the link preview is an absolute URL to a file that ships", () => {
  const img = html.match(/property="og:image" content="https:\/\/attic\.kaushik\.sh\/([^"]+)"/);
  assert.ok(img, "og:image must be an absolute https://attic.kaushik.sh/ URL");
  assert.ok(fs.existsSync(path.join(DIR, img[1])), `og:image ${img[1]} is not in sites/attic/`);
});

test("attic page: nothing loads from another host, and there are no scripts", () => {
  assert.doesNotMatch(html, /<script|src="https?:|url\(/, "sites/attic is plain HTML and CSS: no scripts, no remote files");
});

test("attic copy: events, never trips; photos never leave, not nothing ever does", () => {
  const listing = fs.readFileSync(path.join(__dirname, "..", "content", "projects.md"), "utf8").match(/- name: attic[\s\S]*?(?=\n  - name:)/)[0];
  for (const [where, s] of [["sites/attic/index.html", html], ["content/projects.md (attic)", listing]]) {
    assert.doesNotMatch(s, /\btrips?\b/i, `${where} says "trip"; the app's word is "event"`);
    assert.doesNotMatch(s, /nothing (ever )?leaves/i, `${where}: place names and iCloud originals do go through Apple, so say "photos never leave your Mac"`);
  }
});

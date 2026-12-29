const fs=require("node:fs");
process.chdir(__dirname);
const sources=[
  "src/platform.js",
  "src/fixtures.js",
  "src/access.js",
  "src/state.js",
  "src/navigation.js",
  "src/workspace.js",
  "src/learner.js",
  "src/tracking.js",
  "src/public.js",
  "src/courses.js",
  "src/assignments.js",
  "src/forum.js",
  "src/classroom.js",
  "src/profile.js",
  "src/speakers.js",
  "src/distinctions.js",
  "src/applications.js",
  "src/documents.js",
  "src/verification.js",
  "src/users.js",
  "src/admin.js",
  "src/events.js",
  "src/settings.js",
  "src/actions.js",
  "src/bootstrap.js"
];
const code=sources.map(path=>fs.readFileSync(path,"utf8")).join("\n");
new Function(code);
fs.writeFileSync("aula.js",code);

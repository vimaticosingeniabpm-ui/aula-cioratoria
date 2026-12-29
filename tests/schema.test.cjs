const { DatabaseSync }=require('node:sqlite');
const assert=require('node:assert/strict');
const db=new DatabaseSync(':memory:');
const run=s=>db.exec(s);
run(require('node:fs').readFileSync(__dirname+'/../database/001_initial.sql','utf8'));
run(`INSERT INTO users(id,email,role,name) VALUES(1,'a@example.invalid','admin','A'),(2,'b@example.invalid','student','B');
INSERT INTO applications(id,student) VALUES(1,2);
INSERT INTO courses(id,title,owner,paid) VALUES(1,'Curso',1,1);
INSERT INTO lessons(id,course,position,title) VALUES(1,1,1,'Inicio');
INSERT INTO tasks(id,course,instructions) VALUES(1,1,'Exposición');
INSERT INTO enrollments VALUES(2,1,'active');`);
const check=(kind,reviewer=1)=>run("INSERT INTO checks(student,application,kind,status,reviewer) VALUES(2,1,'"+kind+"','confirmed',"+reviewer+")");
assert.throws(()=>check('identity',2),/admin required/);
assert.throws(()=>check('cv'),/payment required/);
const approve=()=>run("INSERT INTO speakers(application,code) VALUES(1,'A')");
for(const k of ['identity','payment','cv','experience']){
 assert.throws(approve,/four checks/);
 check(k);
}
approve();
const issue=()=>run("INSERT INTO certificates(code,student,course) VALUES('C',2,1)");
for(const stmt of ["INSERT INTO progress(student,course,lesson) VALUES(2,1,1)","INSERT INTO submissions(student,course,task,attempt,passed,reviewer) VALUES(2,1,1,1,1,1)","INSERT INTO checks(student,course,kind,status,reviewer) VALUES(2,1,'payment','confirmed',1)"]){
 assert.throws(issue,/requirements missing/);
 run(stmt);
}
issue();
assert.throws(issue,/UNIQUE/);
assert.deepEqual(db.prepare("PRAGMA foreign_key_check").all(),[]);
db.close();
console.log('OK SQLite');

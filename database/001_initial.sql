-- SQLite. Ejecutar una sola vez en una base vacía del servidor.
PRAGMA foreign_keys=ON;
BEGIN;
CREATE TABLE users(id INTEGER PRIMARY KEY,email TEXT NOT NULL UNIQUE COLLATE NOCASE,role TEXT NOT NULL CHECK(role IN ('admin','student')),name TEXT NOT NULL,provider_id TEXT UNIQUE,active INTEGER NOT NULL DEFAULT 1);
CREATE TABLE profiles(user_id INTEGER PRIMARY KEY REFERENCES users,phone TEXT,photo_key TEXT,bio TEXT,topics TEXT,experience TEXT,visibility TEXT NOT NULL DEFAULT '{}' CHECK(json_valid(visibility)));
CREATE TABLE files(id INTEGER PRIMARY KEY,owner INTEGER NOT NULL REFERENCES users,storage_key TEXT NOT NULL UNIQUE,mime TEXT NOT NULL);
CREATE TABLE courses(id INTEGER PRIMARY KEY,title TEXT NOT NULL,description TEXT,owner INTEGER NOT NULL REFERENCES users,paid INTEGER NOT NULL DEFAULT 0 CHECK(paid IN(0,1)),published INTEGER NOT NULL DEFAULT 0);
CREATE TABLE lessons(id INTEGER PRIMARY KEY,course INTEGER NOT NULL REFERENCES courses,position INTEGER NOT NULL,title TEXT NOT NULL,content TEXT,video_url TEXT,material INTEGER REFERENCES files,UNIQUE(course,position),UNIQUE(course,id));
CREATE TABLE enrollments(student INTEGER REFERENCES users,course INTEGER REFERENCES courses,status TEXT NOT NULL CHECK(status IN('pending','active','denied')),PRIMARY KEY(student,course)) WITHOUT ROWID;
CREATE TABLE progress(student INTEGER,course INTEGER,lesson INTEGER,completed_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,PRIMARY KEY(student,course,lesson),FOREIGN KEY(student,course) REFERENCES enrollments,FOREIGN KEY(course,lesson) REFERENCES lessons(course,id)) WITHOUT ROWID;
CREATE TABLE tasks(id INTEGER PRIMARY KEY,course INTEGER NOT NULL REFERENCES courses,lesson INTEGER,instructions TEXT NOT NULL,rubric TEXT,required INTEGER NOT NULL DEFAULT 1,UNIQUE(course,id),FOREIGN KEY(course,lesson) REFERENCES lessons(course,id));
CREATE TABLE submissions(student INTEGER,course INTEGER,task INTEGER,attempt INTEGER CHECK(attempt>0),response TEXT,attachment INTEGER REFERENCES files,score REAL CHECK(score BETWEEN 0 AND 100),passed INTEGER CHECK(passed IN(0,1)),feedback TEXT,reviewer INTEGER REFERENCES users,PRIMARY KEY(student,course,task,attempt),FOREIGN KEY(course,task) REFERENCES tasks(course,id),FOREIGN KEY(student,course) REFERENCES enrollments) WITHOUT ROWID;
CREATE TABLE applications(id INTEGER PRIMARY KEY,student INTEGER NOT NULL REFERENCES users,created_at TEXT DEFAULT CURRENT_TIMESTAMP,video_url TEXT,interview_at TEXT,decision_note TEXT,closed_at TEXT,UNIQUE(student,id));
CREATE TABLE checks(id INTEGER PRIMARY KEY,student INTEGER NOT NULL REFERENCES users,application INTEGER,course INTEGER,kind TEXT NOT NULL CHECK(kind IN('identity','payment','cv','experience')),file INTEGER REFERENCES files,reference TEXT,status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN('pending','confirmed','changes','rejected')),reviewer INTEGER REFERENCES users,note TEXT,
 FOREIGN KEY(student,application) REFERENCES applications(student,id),FOREIGN KEY(student,course) REFERENCES enrollments,
 CHECK((application IS NOT NULL AND course IS NULL) OR (application IS NULL AND ((kind='payment' AND course IS NOT NULL) OR (kind='identity' AND course IS NULL)))),
 CHECK(status='pending' OR reviewer IS NOT NULL),UNIQUE(application,kind),UNIQUE(student,course,kind));
CREATE UNIQUE INDEX account_id_check ON checks(student) WHERE application IS NULL AND kind='identity';
CREATE INDEX pending_checks ON checks(status,student);
CREATE TRIGGER validate_INSERT BEFORE INSERT ON checks WHEN NEW.status='confirmed' BEGIN
 SELECT CASE WHEN NOT EXISTS(SELECT 1 FROM users WHERE id=NEW.reviewer AND role='admin' AND active=1) THEN RAISE(ABORT,'admin required') END;
 SELECT CASE WHEN NEW.kind IN('cv','experience') AND (SELECT count(*) FROM checks WHERE application=NEW.application AND kind IN('identity','payment') AND status='confirmed')<>2 THEN RAISE(ABORT,'identity and payment required') END;
END;
CREATE TRIGGER validate_UPDATE BEFORE UPDATE ON checks WHEN NEW.status='confirmed' BEGIN
 SELECT CASE WHEN NOT EXISTS(SELECT 1 FROM users WHERE id=NEW.reviewer AND role='admin' AND active=1) THEN RAISE(ABORT,'admin required') END;
 SELECT CASE WHEN NEW.kind IN('cv','experience') AND (SELECT count(*) FROM checks WHERE application=NEW.application AND kind IN('identity','payment') AND status='confirmed')<>2 THEN RAISE(ABORT,'identity and payment required') END;
END;
CREATE TABLE speakers(application INTEGER PRIMARY KEY REFERENCES applications,code TEXT NOT NULL UNIQUE,public INTEGER NOT NULL DEFAULT 0,issued_at TEXT DEFAULT CURRENT_TIMESTAMP,revoked_at TEXT);
CREATE TRIGGER approve BEFORE INSERT ON speakers BEGIN
 SELECT CASE WHEN (SELECT count(*) FROM checks WHERE application=NEW.application AND status='confirmed')<>4 THEN RAISE(ABORT,'four checks required') END;
END;
CREATE TABLE dimensions(id INTEGER PRIMARY KEY,label TEXT NOT NULL UNIQUE);
CREATE TABLE scores(speaker INTEGER REFERENCES speakers,dimension INTEGER REFERENCES dimensions,value INTEGER NOT NULL CHECK(value BETWEEN 0 AND 100),PRIMARY KEY(speaker,dimension)) WITHOUT ROWID;
CREATE TABLE badges(id INTEGER PRIMARY KEY,kind TEXT NOT NULL CHECK(kind IN('skill','award','cover','seal')),title TEXT NOT NULL,description TEXT,image_key TEXT);
CREATE TABLE speaker_badges(speaker INTEGER REFERENCES speakers,badge INTEGER REFERENCES badges,PRIMARY KEY(speaker,badge)) WITHOUT ROWID;
CREATE TABLE certificates(code TEXT PRIMARY KEY NOT NULL,student INTEGER NOT NULL,course INTEGER NOT NULL,issued_at TEXT DEFAULT CURRENT_TIMESTAMP,UNIQUE(student,course),FOREIGN KEY(student,course) REFERENCES enrollments);
CREATE TRIGGER issue BEFORE INSERT ON certificates BEGIN
 SELECT CASE WHEN NOT EXISTS(SELECT 1 FROM enrollments WHERE student=NEW.student AND course=NEW.course AND status='active')
 OR NOT EXISTS(SELECT 1 FROM checks WHERE student=NEW.student AND kind='identity' AND status='confirmed')
 OR ((SELECT paid FROM courses WHERE id=NEW.course)=1 AND NOT EXISTS(SELECT 1 FROM checks WHERE student=NEW.student AND course=NEW.course AND kind='payment' AND status='confirmed'))
 OR NOT EXISTS(SELECT 1 FROM lessons WHERE course=NEW.course)
 OR EXISTS(SELECT 1 FROM lessons l WHERE l.course=NEW.course AND NOT EXISTS(SELECT 1 FROM progress WHERE student=NEW.student AND lesson=l.id))
 OR EXISTS(SELECT 1 FROM tasks t WHERE t.course=NEW.course AND required=1 AND NOT EXISTS(SELECT 1 FROM submissions WHERE student=NEW.student AND task=t.id AND passed=1))
 THEN RAISE(ABORT,'certificate requirements missing') END;
END;
CREATE TABLE topics(id INTEGER PRIMARY KEY,course INTEGER NOT NULL REFERENCES courses,author INTEGER NOT NULL REFERENCES users,title TEXT NOT NULL,body TEXT NOT NULL,pinned INTEGER DEFAULT 0,resolved INTEGER DEFAULT 0,created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE INDEX course_topics ON topics(course,pinned,created_at);
CREATE TABLE replies(id INTEGER PRIMARY KEY,topic INTEGER NOT NULL REFERENCES topics,author INTEGER NOT NULL REFERENCES users,body TEXT NOT NULL,created_at TEXT DEFAULT CURRENT_TIMESTAMP,deleted_at TEXT);
CREATE TABLE events(id INTEGER PRIMARY KEY,title TEXT NOT NULL,starts_at TEXT NOT NULL,duration INTEGER CHECK(duration>0),capacity INTEGER CHECK(capacity>0),location TEXT,cancelled INTEGER DEFAULT 0);
CREATE TABLE attendees(event INTEGER REFERENCES events,student INTEGER REFERENCES users,attended INTEGER DEFAULT 0,PRIMARY KEY(event,student)) WITHOUT ROWID;
CREATE TABLE notices(id INTEGER PRIMARY KEY,recipient INTEGER NOT NULL REFERENCES users,body TEXT NOT NULL,target TEXT,created_at TEXT DEFAULT CURRENT_TIMESTAMP,read_at TEXT);
CREATE INDEX inbox ON notices(recipient,read_at);
CREATE TABLE audit(id INTEGER PRIMARY KEY,actor INTEGER REFERENCES users,action TEXT NOT NULL,target TEXT NOT NULL,created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE outbox(id INTEGER PRIMARY KEY,dedupe_key TEXT NOT NULL UNIQUE,operation TEXT NOT NULL,payload TEXT NOT NULL CHECK(json_valid(payload)),status TEXT NOT NULL DEFAULT 'disabled' CHECK(status IN('disabled','queued','sent','failed')));
PRAGMA user_version=1;
COMMIT;

// Usage: node src/scripts/create-user.js <email> <full-name> <role> <grade|-> [password]
// Creates the account, or updates name/role/grade (and password, if given) when the email already exists.
// If no password is given, a new account gets SEED_PASSWORD (default password123); an existing account keeps its own.
// Example: node src/scripts/create-user.js student.g4@futureminds.demo "Aarav K" student 4
import bcrypt from 'bcryptjs';
import { config } from '../config.js';
import { pool, query } from '../db.js';

const ROLES = ['student', 'teacher', 'parent', 'admin'];
const [email, name, role, gradeArg, password] = process.argv.slice(2);
const grade = !gradeArg || gradeArg === '-' ? null : String(gradeArg);

if (!email || !name || !ROLES.includes(role) || (password && password.length < 8)) {
  console.error('Usage: node src/scripts/create-user.js <email> <full-name> <role: student|teacher|parent|admin> <grade|-> [password (min 8 chars)]');
  process.exit(1);
}
if (role === 'student' && !grade) {
  console.error('Students need a grade, e.g. 3, 4, 5, 6, 7 or 8');
  process.exit(1);
}

const hash = await bcrypt.hash(password || config.seedPassword, 10);
const { rows } = await query(
  `insert into users (email, password_hash, full_name, role, grade)
   values ($1, $2, $3, $4, $5)
   on conflict (lower(email)) do update
     set full_name = excluded.full_name, role = excluded.role, grade = excluded.grade,
         password_hash = case when $6 then excluded.password_hash else users.password_hash end
   returning email, full_name, role, grade, (xmax = 0) as created`,
  [email.trim(), hash, name, role, role === 'student' ? grade : null, Boolean(password)]
);
const u = rows[0];
console.log(`${u.created ? 'Created' : 'Updated'} ${u.role} ${u.email} (${u.full_name})${u.grade ? ` grade ${u.grade}` : ''}`);
await pool.end();

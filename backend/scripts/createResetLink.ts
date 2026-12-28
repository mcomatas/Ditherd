import { db } from '../src/db.ts'
import { parseEmail } from '../src/lib/validation.ts'
import { createResetToken, hashResetToken, RESET_MAX_AGE_MS } from '../src/lib/passwordReset.ts';

async function createResetLink(): Promise<void> {
  if (Bun.argv.length !== 3 || !parseEmail(Bun.argv[2])) {
    console.log("Invalid use. Usage:\nbun run backend/scripts/createResetLink.ts [email]");
    return
  }
  const cleanEmail = parseEmail(Bun.argv[2]);
  const [user] = await db`
    SELECT id, email FROM users WHERE email = ${cleanEmail}
  `;
  if (!user) {
    console.log("User not found. Check email and try again.");
    return;
  }
  await db`
    DELETE FROM password_resets WHERE user_id = ${user.id}
  `
  const resetToken = createResetToken();
  await db`
    INSERT INTO password_resets (token_hash, user_id, expires_at)
    VALUES (${hashResetToken(resetToken)}, ${user.id}, ${new Date(Date.now() + RESET_MAX_AGE_MS)})
  `
  const resetLink = `${Bun.env.FRONTEND_ORIGIN}/reset-password?token=${resetToken}`
  console.log(resetLink);
  return;
}

await createResetLink();
await db.end();

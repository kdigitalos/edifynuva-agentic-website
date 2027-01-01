import dns from 'node:dns';
// Checks for a brochure request. They catch made-up details; only a code sent to the person could prove the phone or mailbox is theirs.
const TYPOS = { 'gmail.con':'gmail.com','gmail.co':'gmail.com','gmai.com':'gmail.com','gmial.com':'gmail.com','gamil.com':'gmail.com','gmal.com':'gmail.com','gmaill.com':'gmail.com','gnail.com':'gmail.com','gmail.in':'gmail.com','yahoo.con':'yahoo.com','yaho.com':'yahoo.com','yahooo.com':'yahoo.com','hotmail.con':'hotmail.com','hotmial.com':'hotmail.com','outlook.con':'outlook.com','outlok.com':'outlook.com' };
const THROWAWAY = new Set(['mailinator.com','guerrillamail.com','sharklasers.com','10minutemail.com','tempmail.com','temp-mail.org','yopmail.com','trashmail.com','getnada.com','maildrop.cc','dispostable.com','fakeinbox.com','throwawaymail.com','example.com','test.com']);

/** True for numbers nobody has: one digit repeated, or digits that simply count up or down. */
export function madeUpPhone(national) {
  return /(\d)\1{6,}/.test(national) || /^(\d)(\d)(?:\1\2){3,}\d?$/.test(national) || '01234567890123456789'.includes(national) || '98765432109876543210'.includes(national);
}

/** Returns a message for the visitor, or '' when the address can receive mail. */
export async function emailProblem(email) {
  if (!/^[a-z0-9](?:[a-z0-9._%+'-]*[a-z0-9_+-])?@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/.test(email) || email.includes('..')) return 'Please enter a valid email address.';
  const [user, domain] = email.split('@');
  if (TYPOS[domain]) return `Did you mean ${user}@${TYPOS[domain]}? Please check your email address.`;
  if (THROWAWAY.has(domain)) return 'Please use an email address you check, not a temporary one.';
  const none = 'This email address does not exist. Please check the part after the @.';
  const gone = (e) => ['ENOTFOUND', 'ENODATA'].includes(e && e.code);
  const look = async () => {
    try {
      const mx = await dns.promises.resolveMx(domain);
      return mx.some((r) => r.exchange && r.exchange !== '.') ? '' : none;
    } catch (e) { if (!gone(e)) return ''; if (e.code === 'ENOTFOUND') return none; }
    // No mail record: mail goes to the domain's own address, if it has one.
    try { await dns.promises.resolve4(domain); return ''; } catch (e) { return gone(e) ? none : ''; }
  };
  // A slow lookup never blocks a real person.
  let timer;
  const late = new Promise((done) => { timer = setTimeout(done, 3000, ''); });
  try { return await Promise.race([look(), late]); } finally { clearTimeout(timer); }
}

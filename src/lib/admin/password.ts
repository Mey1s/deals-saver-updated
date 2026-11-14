const COMMON = ['password', '123456', 'qwerty', 'letmein', 'admin', 'welcome', 'dealsaver', 'iloveyou'];

/** Returns a user-facing problem with the password, or null when it is acceptable. */
export function passwordProblem(password: string, email = ''): string | null {
  if (password.length < 12) return 'Use at least 12 characters';
  if (password.length > 200) return 'Use at most 200 characters';
  const lower = password.toLowerCase();
  if (COMMON.some((word) => lower.includes(word))) return 'Avoid common words like "password" or "admin"';
  const local = email.split('@')[0]?.toLowerCase();
  if (local && local.length >= 4 && lower.includes(local)) return 'Do not include your email address';
  if (new Set(password).size < 6) return 'Use a greater variety of characters';
  return null;
}

/** Terminal prompts shared by the admin CLI scripts. */
import { createInterface } from 'node:readline/promises';

export const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function ask(question: string): Promise<string> {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const answer = await rl.question(question);
  rl.close();
  return answer.trim();
}

/** Read a line without echoing it. */
export function askHidden(question: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const stdin = process.stdin;
    if (!stdin.isTTY) {
      reject(new Error('Run this in an interactive terminal so the password can be typed privately.'));
      return;
    }
    process.stdout.write(question);
    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding('utf8');
    let value = '';
    const onData = (chunk: string) => {
      for (const char of chunk) {
        if (char === '\r' || char === '\n') {
          stdin.setRawMode(false);
          stdin.pause();
          stdin.off('data', onData);
          process.stdout.write('\n');
          resolve(value);
          return;
        }
        if (char === '\u0003') {
          stdin.setRawMode(false);
          process.stdout.write('\n');
          process.exit(130); // Ctrl+C
        }
        if (char === '\u007f' || char === '\b') {
          if (value.length > 0) {
            value = value.slice(0, -1);
            process.stdout.write('\b \b');
          }
        } else if (char >= ' ') {
          value += char;
          process.stdout.write('•');
        }
      }
    };
    stdin.on('data', onData);
  });
}

/** Ask for a new password twice until it passes the strength rules and both entries match. */
export async function askNewPassword(check: (password: string) => string | null): Promise<string> {
  for (;;) {
    const password = await askHidden('New password (12+ characters): ');
    const problem = check(password);
    if (problem) {
      console.log(`  ✕ ${problem}. Try again.`);
      continue;
    }
    if ((await askHidden('Repeat password: ')) !== password) {
      console.log('  ✕ The passwords do not match. Try again.');
      continue;
    }
    return password;
  }
}

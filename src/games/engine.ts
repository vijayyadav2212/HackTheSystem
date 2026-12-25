export type Stage = { brief: string; files: Record<string, string>; answer: string; hint: string; explain: string };
export type Mission = { id: number; title: string; level: string; minutes: number; xp: number; variants: Stage[][] };
const s = (brief: string, answer: string, hint: string, explain: string, files: Record<string, string>): Stage => ({ brief, answer, hint, explain, files });
const pw = (pet: string, year: number) => s('Recover the admin password.', pet.toLowerCase() + year, 'Lowercase pet name followed by the year.', 'Personal facts make weak passwords.', { 'note.txt': `Rule: pet name + founding year, lowercase.\nThe office dog is ${pet}.`, 'about.txt': `Founded in ${year}.` });
const rev = (w: string, n: number) => s('Second lock: derive the code.', [...w].reverse().join('') + [...String(n)].reduce((a, d) => a + +d, 0), 'Reverse the word, then add the digits.', 'Two simple transforms combined.', { 'lock.txt': `Reverse "${w}", then append the digit sum of ${n}.` });
const b64 = (code: string, plain: string) => s('Decode the Base64 transmission.', plain, 'Run: decode <string>', 'Base64 is encoding, not encryption.', { 'signal.b64': code });
const rot = (code: string, plain: string) => s('Break the substitution cipher.', plain, 'Every letter is shifted 13 places. decode handles it.', 'ROT13 is a fixed substitution.', { 'cipher.txt': code });
const seq = (n: string, a: string, h: string) => s('Supply the next number to open the firewall.', a, h, h, { 'firewall.cfg': `SEQUENCE: ${n}, ?` });
const log = (ip: string, user: string) => [
  s('Find the IP address that broke in.', ip, 'Run analyze auth.log and look for a success after failures.', 'Repeated failures then success suggests brute force.', { 'auth.log': `09:01 OK user=mira ip=10.0.0.4\n02:13 FAIL user=${user} ip=${ip}\n02:14 FAIL user=${user} ip=${ip}\n02:15 OK user=${user} ip=${ip}`, 'memo.txt': 'Staff only sign in from 10.0.0.x.' }),
  s('Which account was compromised?', user, 'Check who the intruder signed in as.', 'Logs tie the account to the source address.', { 'auth.log': `02:15 OK user=${user} ip=${ip}` })];
export const missions: Mission[] = [
  { id: 1, title: 'Password Breach', level: 'Easy', minutes: 5, xp: 100, variants: [[pw('Byte', 2041), rev('krow', 4821)], [pw('Pixel', 2037), rev('niar', 7352)]] },
  { id: 2, title: 'Decode Transmission', level: 'Easy', minutes: 6, xp: 150, variants: [[b64('TUVFVCBBVCBNSUROSUdIVA==', 'MEET AT MIDNIGHT'), rot('FUNQBJ CEBGBPBY', 'SHADOW PROTOCOL')], [b64('VEhFIEtFWSBJUyBPUkJJVA==', 'THE KEY IS ORBIT'), rot('TUBFG ABQR', 'GHOST NODE')]] },
  { id: 3, title: 'Firewall Override', level: 'Medium', minutes: 6, xp: 200, variants: [[seq('2, 6, 18, 54', '162', 'Each term triples.'), seq('1, 4, 9, 16, 25', '36', 'Square numbers.')], [seq('3, 5, 9, 17, 33', '65', 'Double, then subtract 1.'), seq('1, 1, 2, 3, 5, 8', '13', 'Add the previous two.')]] },
  { id: 4, title: 'Data Extraction', level: 'Medium', minutes: 8, xp: 250, variants: [log('185.22.9.7', 'jkane'), log('203.0.113.8', 'rvoss')] },
  { id: 5, title: 'Root Access', level: 'Hard', minutes: 10, xp: 400, variants: [[b64('R0hPU1QgTk9ERQ==', 'GHOST NODE'), seq('5, 11, 23, 47', '95', 'Double, then add 1.'), log('198.51.100.6', 'root')[0]], [b64('T1JCSVQ=', 'ORBIT'), seq('100, 81, 64, 49', '36', 'Descending squares.'), log('192.0.2.44', 'sysop')[0]]] },
];
export function decode(text: string): string {
  if (/^[A-Za-z0-9+/]+={0,2}$/.test(text) && text.length % 4 === 0) return atob(text);
  return text.replace(/[a-z]/gi, c => { const b = c <= 'Z' ? 65 : 97; return String.fromCharCode((c.charCodeAt(0) - b + 13) % 26 + b); });
}
export const isCorrect = (stage: Stage, guess: string) => guess.trim().toLowerCase() === stage.answer.toLowerCase();
export function run(stage: Stage, input: string): string {
  const [cmd = '', ...rest] = input.trim().split(/\s+/); const arg = rest.join(' ');
  const file = stage.files[arg];
  switch (cmd.toLowerCase()) {
    case 'help': return 'scan | inspect <file> | analyze <file> | decode <text> | hint | submit <answer> | clear';
    case 'scan': return Object.keys(stage.files).join('\n');
    case 'inspect': return file ?? 'No such file. Run scan.';
    case 'analyze': return file ? file.split('\n').filter(l => /FAIL|OK .*ip=(?!10\.)|SEQUENCE|Rule/.test(l)).join('\n') || 'Nothing suspicious.' : 'Usage: analyze <file>';
    case 'decode': try { return arg ? decode(arg) : 'Usage: decode <text>'; } catch { return 'Could not decode.'; }
    default: return `Unknown command: ${cmd}. Type help.`;
  }
}
export const score = (base: number, hints: number, wrong: number) => Math.max(10, base - hints * 25 - wrong * 15);
export const rank = (xp: number) => ['Script Kid', 'Operator', 'Infiltrator', 'Ghost', 'Architect'][Math.min(4, Math.floor(xp / 250))];

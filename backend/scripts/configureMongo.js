import fs from 'node:fs';
import readline from 'node:readline';

function question(prompt) {
  const rl = readline.createInterface({input:process.stdin, output:process.stdout});
  return new Promise(resolve => rl.question(prompt, answer => {
    rl.close();
    resolve(answer.trim());
  }));
}

function hiddenQuestion(prompt) {
  return new Promise((resolve, reject) => {
    if (!process.stdin.isTTY) return reject(new Error('Run this command in an interactive terminal'));
    process.stdout.write(prompt);
    process.stdin.setEncoding('utf8');
    process.stdin.setRawMode(true);
    process.stdin.resume();
    let value = '';

    function onData(char) {
      if (char === '\r' || char === '\n') {
        process.stdin.setRawMode(false);
        process.stdin.pause();
        process.stdin.removeListener('data', onData);
        process.stdout.write('\n');
        resolve(value);
      } else if (char === '\u0003') {
        process.stdout.write('\n');
        process.exit(130);
      } else if (char === '\u007f' || char === '\b') {
        value = value.slice(0, -1);
        process.stdout.write('\b \b');
      } else {
        value += char;
        process.stdout.write('*');
      }
    }

    process.stdin.on('data', onData);
  });
}

const envPath = new URL('../.env', import.meta.url);
const envPathName = fs.existsSync(envPath) ? envPath : new URL('../.env.example', import.meta.url);
const username = await question('MongoDB Atlas database username: ');
const password = await hiddenQuestion('MongoDB Atlas database password: ');
const cluster = (await question('Atlas cluster host (e.g. aspencask.f29rf.mongodb.net): ')) || 'aspencask.f29rf.mongodb.net';
const database = (await question('Database name [onezup]: ')) || 'onezup';

if (!username || !password || !cluster) throw new Error('Username, password, and cluster host are required');

const uri = `mongodb+srv://${encodeURIComponent(username)}:${encodeURIComponent(password)}@${cluster}/${encodeURIComponent(database)}`;
let env = fs.readFileSync(envPathName, 'utf8');
if (/^MONGODB_URI=.*$/m.test(env)) {
  env = env.replace(/^MONGODB_URI=.*$/m, `MONGODB_URI=${uri}`);
} else {
  env = env.replace(/^(PORT=.*)$/m, `$1\nMONGODB_URI=${uri}`);
}
fs.writeFileSync(envPathName, env, {mode:0o600});
console.log('MongoDB connection URI saved to backend/.env');

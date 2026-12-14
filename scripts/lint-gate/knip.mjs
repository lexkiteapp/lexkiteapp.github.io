// Điểm vào của knip = script được GỌI thật (workflow, package.json, suite.txt, *.sh) + functions/; phần còn lại phải được import, nếu không là file/export thừa.
import fs from 'node:fs';
const sources = ['package.json', 'scripts/test/suite.txt', ...fs.readdirSync('.github/workflows').map(f => '.github/workflows/' + f), ...fs.readdirSync('scripts', { recursive: true }).filter(f => /\.(sh|json|py)$/.test(f)).map(f => 'scripts/' + f), ...fs.readdirSync('infra').filter(f => f.endsWith('.json')).map(f => 'infra/' + f)];
const called = new Set(sources.flatMap(f => fs.readFileSync(f, 'utf8').match(/scripts\/[\w./-]+\.(?:mjs|cjs|js)/g) || []).filter(f => fs.existsSync(f)));
export default {
  entry: [...called, 'scripts/test/**/*.{js,mjs,cjs}', 'functions/**/*.{js,mjs}'],
  project: ['scripts/**/*.{js,mjs,cjs}', 'functions/**/*.{js,mjs}'],
  ignoreDependencies: ['.*'],
  ignoreBinaries: ['.*'],
};

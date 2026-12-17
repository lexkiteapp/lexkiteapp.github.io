// Stryker + test chạy lõi trong vm sandbox (srs-property, core-day…): sandbox không có `process` → mã đã cài đột biến không đọc được
// __STRYKER_ACTIVE_MUTANT__ và mọi đột biến "sống" (0 % giả, lượt thử 17/12). Nạp bằng NODE_OPTIONS=--import trong workflow mutation-srs.yml.
import vm from 'node:vm';
const o = vm.createContext;
vm.createContext = (c, ...a) => {
  if (c && typeof c === 'object' && !c.process) c.process = { env: { __STRYKER_ACTIVE_MUTANT__: process.env.__STRYKER_ACTIVE_MUTANT__ } };
  return o.call(vm, c, ...a);
};

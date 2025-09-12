import type { Line } from '../../interfaces/Line.js';

export function tablescan(table: Set<Line>, key: string): Line | undefined {
  let time = new Date().getTime();
  console.log(time);
  for (const item of table) {
    if (item.name === key) {
      time = new Date().getTime() - time;
      console.log(`tablescan found key "${key}" in ${time} ms`);
      return item;
    }
  }
  return undefined;
}


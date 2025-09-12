import getData from './functions/getData.js';
import type { Line } from './interfaces/Line.js';
import type { Page } from './interfaces/Page.js';
import { setPages } from './functions/setPages.js';
import { buckets } from './entities/buckets.js';
import { count_colisons } from './functions/counters/addColision.js';
import { count_overflows } from './functions/counters/addOverflow.js';

const data = getData();
export const table = new Set<Line>();


const lines = data.split('\n');
lines.forEach((line: string, n: any) => {
  table.add({ name: line.trim() });
})
// console.log(table);
console.log(Array.from(table)[table.size - 1]);


export const nr = table.size;

export const fr = 10
export const nb = nr / fr;
export const pages: Page[] = [];
// setPages(1000);
console.log("nr:", nr);
console.log("fr:", fr);
console.log("nb:", nb);
setPages(fr);
console.log("pages:", pages);
console.log("total de pages:", pages.length);
console.log("total de linhas:", table.size);
console.log("linhas por página:", pages[30013]);
console.log("buckets:", Object.keys(buckets).length);
console.log("colisões:", count_colisons );
console.log("taxa de colisão:", count_colisons / nr);
console.log("transbordos:", count_overflows);
console.log("taxa de transbordo:", count_overflows / nr);

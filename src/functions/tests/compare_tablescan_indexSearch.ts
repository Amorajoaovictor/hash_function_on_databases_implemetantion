import { tablescan } from '../searchs/tablescan.js';
import { indexSearch } from '../searchs/indexSearch.js';
import type { Line } from '../../interfaces/Line.js';

function compare_tablescan_indexSearch(table: Set<Line>, name: string): Line | undefined {
  let time = new Date().getTime();
  console.log(time);
  const result = tablescan(table, name);
  time = new Date().getTime() - time;
  const tablescanTime = time;

  time = new Date().getTime();
  console.log(time);
  const indexResult = indexSearch(name);
  time = new Date().getTime() - time;
  const indexSearchTime = time;

  console.log(`tablescan took ${tablescanTime} ms`);
  console.log(`indexSearch took ${indexSearchTime} ms`);

  return result;
}

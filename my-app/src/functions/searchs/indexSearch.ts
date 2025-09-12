import { hashf } from '../hashf.js';
import { buckets } from '../../entities/buckets.js';
import { Page } from '@/src/interfaces/Page.js';


export function indexSearch(name: string, pages: Page[], nb: number) {
  let time = new Date().getTime();
  console.log(time);
  const hash = hashf(name);
  const bucket = buckets[hash];
  if (!bucket) {
    return undefined;
  }
  if (bucket.pages) {
    for (const page of bucket.pages) {
      if (page.content.name === name) {
        time = new Date().getTime() - time;
        console.log(`indexSearch found key "${name}" in ${time} ms`);
        return page.content;
      }
    }
  }
  // Verifica overflow
  let overflowBucket = bucket.getOverflow();
  while (overflowBucket) {
    if (overflowBucket.pages) {
      for (const page of overflowBucket.pages) {
        if (page.content.name === name) {
          time = new Date().getTime() - time;
          console.log(`indexSearch found key "${name}" in ${time} ms`);
          return page.content;
        }
      }
    }
    overflowBucket = overflowBucket.getOverflow();
  }
  return undefined;

}

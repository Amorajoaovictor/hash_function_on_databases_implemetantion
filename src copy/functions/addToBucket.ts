import { Bucket } from '../entities/Bucket.js';
import { buckets } from '../entities/buckets.js';

export function addToBucket(hash: number, name: string, page: number) {
  let bucket = buckets[hash];
  if (!bucket) {
    bucket = buckets[hash] = new Bucket(hash, 5);
  }
  bucket.addPage({ content: { name }, key:page });
  console.log(`Added "${name}" to bucket ${hash}`);
}


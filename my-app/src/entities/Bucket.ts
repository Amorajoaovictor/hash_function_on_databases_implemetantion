import { addColision } from '../functions/counters/addColision.js';
import { addOverflowCount } from '../functions/counters/addOverflow.js';
import { hashf } from '../functions/hashf.js';
import type { key_value } from '../types/key_value.js';

export class Bucket {
  id: number;
  pages: key_value[];
  maxSize: number;
  overflow?: Bucket;

  constructor(id: number, maxSize: number) {
    this.id = id;
    this.pages = [];
    this.maxSize = maxSize;
  }

  addPage(page: key_value) {
    // A colisão deve ser tratada na classe TabelaHash que usa o Bucket, não aqui.
    // Removido o `addColision()` do bucket.

    // ✅ Caso 1: O bucket atual tem espaço
    if (this.getSize() < this.getMaxSize()) {
      this.pages.push(page);
    } 
    // ✅ Caso 2: O bucket atual está cheio
    else {
      addOverflowCount(); // Conta o overflow assim que ele acontece

      // Percorre a cadeia de buckets de overflow para encontrar um lugar
      let currentOverflowBucket = this.overflow;

      // Se não houver bucket de overflow, cria um
      if (!currentOverflowBucket) {
        this.overflow = new Bucket(this.id, this.maxSize);
        this.overflow.pages.push(page);
      } 
      // Se já houver, percorre a cadeia até o final
      else {
        while (currentOverflowBucket.getOverflow()) {
          currentOverflowBucket = currentOverflowBucket.getOverflow() as Bucket;
        }
        
        // Adiciona a página ao último bucket da cadeia
        currentOverflowBucket.pages.push(page);
      }
    }
  }

  getSize() {
    return this.pages ? this.pages.length : 0;
  }
  getMaxSize() {
    return this.maxSize;
  }
  getOverflow() {
    return this.overflow;
  }
}
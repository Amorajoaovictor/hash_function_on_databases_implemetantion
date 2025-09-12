import { table, pages } from '../index.js';
import type { Page } from '../interfaces/Page.js';
import { hashf } from './hashf.js';
import { addToBucket } from './addToBucket.js';
import { Line } from '../interfaces/Line.js';

export function setPages(table: Line[], limitPerPage: number, pages: Page[], nb: number) {
  // Limpa o array de páginas.
  pages.length = 0;

  // 1. Calcula o número total de páginas e pré-aloque o array 'pages'.
  // Isso evita a alocação de memória dinâmica e operações de push dentro do loop.
  const totalPages = Math.ceil(table.size / limitPerPage);
  pages.length = totalPages;

  // 2. Preenche as páginas e os buckets em um único loop eficiente.
  const tableArray = Array.from(table);
  for (let i = 0; i < tableArray.length; i++) {
    const element = tableArray[i];
    const pageIndex = Math.floor(i / limitPerPage);
    
    // Se a página ainda não foi criada, a criamos agora no índice correto.
    // Isso só acontece uma vez por página.
    if (!pages[pageIndex]) {
        pages[pageIndex] = {
            id: pageIndex,
            lines: [],
        };
    }
    
    // Adiciona o elemento à página correspondente.
    if (element !== undefined) {
      pages[pageIndex].lines.push(element);
      
      // Adiciona o elemento ao bucket.
      const hash = hashf(element.name);
      addToBucket(hash, element.name, pageIndex);
    }
  }
}

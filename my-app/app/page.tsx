'use client';

import { useState } from 'react';

// ---------------------------
// Interfaces e Tipos
// ---------------------------
interface Line {
  lineNumber: number;
  text: string;
}

interface Page {
  lines: Line[];
}

interface Bucket {
  page: Page;
  overflows: Page[];
}

type KeyValue = {
  key: string;
  value: string;
};

// ---------------------------
// Variáveis globais
// ---------------------------
let buckets: Bucket[] = [];
let colisions: number = 0;
let overflows: number = 0;

// ---------------------------
// Getters e Setters
// ---------------------------
export const setBuckets = (newBuckets: Bucket[]) => {
  buckets = newBuckets;
};

export const getBuckets = () => {
  return buckets;
};

export const setColisions = (newColisions: number) => {
  colisions = newColisions;
};

export const getColisions = () => {
  return colisions;
};

export const setOverflows = (newOverflows: number) => {
  overflows = newOverflows;
};

export const getOverflows = () => {
  return overflows;
};

// ---------------------------
// Funções auxiliares
// ---------------------------

// Normaliza palavra para evitar problemas de maiúsculas e caracteres estranhos
const normalizeWord = (word: string): string => {
  return word.trim().toLowerCase().normalize("NFC");
};

// Função de hash (um pouco melhor que só a soma ASCII)
const hashf = (key: string, tableSize: number): number => {
  let hash = 0;
  for (let i = 0; i < key.length; i++) {
    hash = (hash * 31 + key.charCodeAt(i)) >>> 0; // multiplicação por 31 ajuda a dispersar
  }
  return hash % tableSize;
};

const addColision = () => {
  colisions++;
};

const addOverflow = () => {
  overflows++;
};

// Adiciona elemento ao bucket (com controle de overflow)
const addToBucket = (key: string, value: string, bucketIndex: number, pageSize: number): void => {
  let currentBucket = buckets[bucketIndex];

  if (!currentBucket) {
    currentBucket = { page: { lines: [] }, overflows: [] };
    buckets[bucketIndex] = currentBucket;
  }

  // Se a página principal do bucket tem espaço
  if (currentBucket.page.lines.length < pageSize) {
    currentBucket.page.lines.push({ lineNumber: parseInt(key), text: value });
    return;
  }

  // Se a página principal está cheia, verifica as páginas de overflow
  const lastOverflowPage = currentBucket.overflows[currentBucket.overflows.length - 1];
  if (lastOverflowPage && lastOverflowPage.lines.length < pageSize) {
    addColision();
    lastOverflowPage.lines.push({ lineNumber: parseInt(key), text: value });
    return;
  }

  // Se não há páginas de overflow ou a última está cheia, cria uma nova
  addColision();
  addOverflow();
  const newOverflowPage: Page = { lines: [{ lineNumber: parseInt(key), text: value }] };
  currentBucket.overflows.push(newOverflowPage);
};

// Cria a tabela hash (buckets)
const setPages = async (pageSize: number, data: KeyValue[]): Promise<Bucket[]> => {
  const tableSize = Math.ceil(data.length / pageSize);
  const newBuckets: Bucket[] = new Array(tableSize).fill(null).map(() => ({ page: { lines: [] }, overflows: [] }));
  setBuckets(newBuckets);

  for (const line of data) {
    const key = line.key;
    const value = normalizeWord(line.value);
    const bucketIndex = hashf(value, tableSize);

    // Debug: mostra onde a palavra foi parar
    console.log(`Palavra "${value}" (linha ${key}) caiu no bucket ${bucketIndex}`);

    addToBucket(key, value, bucketIndex, pageSize);
  }

  return getBuckets();
};

// Lê o arquivo de dados
const getData = async (): Promise<KeyValue[]> => {
  const response = await fetch('/words.txt');
  const text = await response.text();

  const lines: KeyValue[] = text.split('\n').map((word, index) => ({
    key: (index + 1).toString(),
    value: normalizeWord(word),
  }));

  return lines;
};

// Busca indexada
const indexSearch = (term: string): { foundLine: Line | null; comparisons: number } => {
  let comparisons = 0;
  const allBuckets = getBuckets();
  const tableSize = allBuckets.length;
  const bucketIndex = hashf(term, tableSize);

  const bucket = allBuckets[bucketIndex];
  if (!bucket) {
    return { foundLine: null, comparisons: 1 };
  }

  // Busca na página principal
  for (const line of bucket.page.lines) {
    comparisons++;
    if (line.text === term) {
      return { foundLine: line, comparisons };
    }
  }

  // Busca nas páginas de overflow
  for (const overflowPage of bucket.overflows) {
    for (const line of overflowPage.lines) {
      comparisons++;
      if (line.text === term) {
        return { foundLine: line, comparisons };
      }
    }
  }

  return { foundLine: null, comparisons };
};

// Busca sequencial (table scan)
const tablescan = async (term: string): Promise<{ foundLine: Line | null; comparisons: number }> => {
  let comparisons = 0;
  const data = await getData();

  for (const line of data) {
    comparisons++;
    if (line.value === term) {
      return { foundLine: { lineNumber: parseInt(line.key), text: line.value }, comparisons };
    }
  }

  return { foundLine: null, comparisons };
};

// ---------------------------
// Componente React
// ---------------------------
const App = () => {
  const [pageSize, setPageSize] = useState<number>(3);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [isSearching, setIsSearching] = useState<boolean>(false);
  const [dataReady, setDataReady] = useState<boolean>(false);

  const [foundIndex, setFoundIndex] = useState<Line | null>(null);
  const [foundTable, setFoundTable] = useState<Line | null>(null);

  const [indexTime, setIndexTime] = useState<number>(0);
  const [tableTime, setTableTime] = useState<number>(0);

  const [indexComparisons, setIndexComparisons] = useState<number>(0);
  const [tableComparisons, setTableComparisons] = useState<number>(0);

  const [totalCollisions, setTotalCollisions] = useState<number>(0);
  const [totalOverflows, setTotalOverflows] = useState<number>(0);

  const handleProcessData = async () => {
    setIsProcessing(true);
    setDataReady(false);

    setColisions(0);
    setOverflows(0);
    setBuckets([]);

    try {
      const data = await getData();
      if (!data) throw new Error("Não foi possível carregar os dados.");

      const newBuckets = await setPages(pageSize, data);
      setBuckets(newBuckets);

      setTotalCollisions(getColisions());
      setTotalOverflows(getOverflows());

      setDataReady(true);
      console.log('Buckets criados:', getBuckets());
    } catch (error) {
      console.error("Erro ao processar dados:", error);
      alert("Erro ao processar dados. Verifique o console.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSearch = async () => {
    if (!dataReady || !searchTerm) return;
    setIsSearching(true);
    setFoundIndex(null);
    setFoundTable(null);
    setIndexTime(0);
    setTableTime(0);
    setIndexComparisons(0);
    setTableComparisons(0);

    // Normaliza termo de busca
    const normalizedTerm = normalizeWord(searchTerm);

    // Index Search
    const startIdx = performance.now();
    const { foundLine: foundIdx, comparisons: compIdx } = indexSearch(normalizedTerm);
    const endIdx = performance.now();
    setFoundIndex(foundIdx);
    setIndexTime(endIdx - startIdx);
    setIndexComparisons(compIdx);

    // Table Scan
    const startTbl = performance.now();
    const { foundLine: foundTbl, comparisons: compTbl } = await tablescan(normalizedTerm);
    const endTbl = performance.now();
    setFoundTable(foundTbl);
    setTableTime(endTbl - startTbl);
    setTableComparisons(compTbl);

    setIsSearching(false);
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8 font-sans">
      <div className="max-w-4xl mx-auto bg-white shadow-xl rounded-lg p-6">
        <h1 className="text-3xl font-bold text-center text-black mb-6">Índice HASH Estático</h1>
        <p className="text-center text-gray-600 mb-8">
          Ferramenta para demonstrar a eficiência da busca indexada versus a busca sequencial.
        </p>

        {/* Configuração */}
        <div className="mb-8 p-4 bg-gray-50 rounded-lg">
          <h2 className="text-xl font-semibold mb-4 text-black">Configuração e Processamento</h2>
          <div className="flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-4">
            <div className="w-full sm:w-1/2">
              <label htmlFor="pageSize" className="block text-sm font-medium text-black mb-1">Tamanho da Página</label>
              <input
                id="pageSize"
                type="number"
                value={pageSize}
                onChange={(e) => setPageSize(Number(e.target.value))}
                className="w-full px-3 py-2 border border-gray-500 rounded-md shadow-sm text-black bg-white"
                min="1"
              />
            </div>
            <div className="w-full sm:w-1/2 flex justify-center sm:justify-end">
              <button
                onClick={handleProcessData}
                disabled={isProcessing}
                className="px-6 py-2 bg-blue-600 text-white font-medium rounded-md shadow-md hover:bg-blue-700 disabled:bg-blue-400 transition-colors"
              >
                {isProcessing ? 'Processando...' : 'Processar Dados'}
              </button>
            </div>
          </div>
        </div>

        {/* Busca */}
        {dataReady && (
          <div className="mb-8 p-4 bg-gray-50 rounded-lg">
            <h2 className="text-xl font-semibold mb-4 text-black">Realizar Busca</h2>
            <div className="flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-4">
              <div className="w-full sm:w-1/2">
                <label htmlFor="searchTerm" className="block text-sm font-medium text-black mb-1">Palavra-chave</label>
                <input
                  id="searchTerm"
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="text-black w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm"
                  placeholder="Ex: 'lorem'"
                />
              </div>
              <div className="w-full sm:w-1/2 flex justify-center sm:justify-end">
                <button
                  onClick={handleSearch}
                  disabled={!dataReady || isSearching || !searchTerm}
                  className="px-6 py-2 bg-purple-600 text-white font-medium rounded-md shadow-md hover:bg-purple-700 disabled:bg-purple-400 transition-colors"
                >
                  {isSearching ? 'Buscando...' : 'Buscar'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Resultados */}
        {dataReady && (
          <div className="bg-gray-50 p-4 rounded-lg">
            <h2 className="text-xl font-semibold mb-4 text-black">Resultados</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Estatísticas globais */}
              <div className="p-4 bg-yellow-100 rounded-md shadow-sm">
                <h3 className="text-lg font-medium text-yellow-800 mb-2">Estatísticas Globais</h3>
                <p className="text-black"><b>% de Colisões:</b> {100*totalCollisions/466547}</p>
                <p className="text-black"><b>% de Overflows:</b> {100*totalOverflows/466547}</p>
                
              </div>

              {/* Busca com índice */}
              <div className="p-4 bg-blue-100 rounded-md shadow-sm">
                <h3 className="text-lg font-medium text-blue-800 mb-2">Busca com Índice HASH</h3>
                <p className="text-black mb-1"><b>Tempo:</b> {indexTime.toFixed(2)} ms</p>
                <p className="text-black mb-1"><b>Comparações:</b> {indexComparisons}</p>
                {foundIndex ? (
                  <p className="mt-2 text-blue-700 font-semibold">
                    Linha encontrada: {foundIndex.lineNumber} (Texto: {foundIndex.text})
                  </p>
                ) : (
                  <p className="mt-2 text-red-700 font-semibold">Palavra não encontrada.</p>
                )}
              </div>

              {/* Busca sequencial */}
              <div className="p-4 bg-red-100 rounded-md shadow-sm col-span-1 sm:col-span-2">
                <h3 className="text-lg font-medium text-red-800 mb-2">Busca Sequencial</h3>
                <p className="text-black mb-1"><b>Tempo:</b> {tableTime.toFixed(2)} ms</p>
                <p className="text-black mb-1"><b>Comparações:</b> {tableComparisons}</p>
                {foundTable ? (
                  <p className="mt-2 text-red-700 font-semibold">
                    Linha encontrada: {foundTable.lineNumber} (Texto: {foundTable.text})
                  </p>
                ) : (
                  <p className="mt-2 text-red-700 font-semibold">Palavra não encontrada.</p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default App;

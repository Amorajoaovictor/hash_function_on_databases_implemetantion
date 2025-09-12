import * as fs from 'fs';

const getData = () => (fs.readFileSync('assets/words.txt', 'utf-8'));

export default getData;


// Yerel geliştirme sunucusu: node araclar/sunucu.mjs 5173
import { sunucu } from '../test/ortak.mjs';
const port = +process.argv[2] || 5173; sunucu(port); console.log(`http://localhost:${port}`);

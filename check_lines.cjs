const fs = require('fs');
const content = fs.readFileSync('C:/Users/moli/Desktop/Trae/chongzhen-game/src/components/EventDisplay.tsx', 'utf8');
const lines = content.split('\n');
for (let i = 373; i < 378 && i < lines.length; i++) {
  console.log(`${i+1}: ${lines[i]}`);
}
console.log('---');
console.log('Total lines:', lines.length);
const matches = content.match(/^export default/gm);
console.log('export default 出现次数:', matches ? matches.length : 0);
const matches2 = content.match(/export default memo/g);
console.log('export default memo 出现次数:', matches2 ? matches2.length : 0);

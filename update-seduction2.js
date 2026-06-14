const fs = require('fs');

// 读取事件11.md 文件
let event11Content = fs.readFileSync('C:\\Users\\moli\\Desktop\\Trae\\事件11.md', 'utf8');

// 移除 Markdown 转义字符
// 将 \## 转换为 ##，将 \*\* 转换为 ** 等
event11Content = event11Content.replace(/\\#/g, '#');
event11Content = event11Content.replace(/\\\*/g, '*');
event11Content = event11Content.replace(/\\-/g, '-');

// 构建完整的 seduction.ts 文件内容
const fullContent = `import { GameEvent } from '../../../types/event'

// ==========================================
// 灰色选择事件：荒淫线 - 主动诱惑篇
// 各种阶层的女人主动勾引、投怀送抱
// ==========================================

export const seductionDebaucheryEvents: GameEvent[] = [
${event11Content}
]
`;

// 写入文件
fs.writeFileSync('C:\\Users\\moli\\Desktop\\Trae\\chongzhen-game\\src\\data\\events\\gray\\debauchery\\seduction.ts', fullContent, 'utf8');
console.log('File updated successfully!');

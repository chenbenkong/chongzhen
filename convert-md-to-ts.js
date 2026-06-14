const fs = require('fs');

// 读取 Markdown 文件
const mdContent = fs.readFileSync('C:\\Users\\moli\\Desktop\\Trae\\事件11.md', 'utf8');

// 解析 Markdown 内容
const lines = mdContent.split('\n');

let eventData = {
  id: '',
  title: '',
  speaker: { title: '', name: '' },
  quote: '',
  background: '',
  situation: '',
  conditions: {
    year: { min: 1638, max: 1638 },
    month: { min: 5, max: 7 },
    attributes: { 权势: { min: 70 }, 文韬: { min: 60 } },
    hidden: { 欲望值: { min: 30 } }
  },
  choices: []
};

let currentChoice = null;
let currentSection = null;
let echoContent = [];

for (let i = 0; i < lines.length; i++) {
  const line = lines[i].trim();
  
  // 解析标题
  if (line.startsWith('## ')) {
    const match = line.match(/## 事件\d+：(.+)/);
    if (match) {
      eventData.title = match[1];
    }
  }
  
  // 解析事件ID
  else if (line.startsWith('**事件ID：**')) {
    eventData.id = line.replace('**事件ID：**', '').trim();
  }
  
  // 解析人物介绍
  else if (line.startsWith('**') && line.includes('**（') && line.includes('）')) {
    const match = line.match(/\*\*(.+?)\*\*（(.+?)）/);
    if (match) {
      eventData.speaker.name = match[1];
      eventData.speaker.title = match[2];
    }
  }
  
  // 解析人物背景
  else if (line.startsWith('年方') || line.startsWith('年约')) {
    eventData.background = line;
  }
  
  // 解析事件背景
  else if (currentSection === 'situation' && line && !line.startsWith('#') && !line.startsWith('**')) {
    eventData.situation = line;
    currentSection = null;
  }
  else if (line === '### 事件背景') {
    currentSection = 'situation';
  }
  
  // 解析选项
  else if (line.startsWith('### 选项')) {
    // 保存之前的选项
    if (currentChoice) {
      currentChoice.result.echo = echoContent.join('\n');
      eventData.choices.push(currentChoice);
    }
    
    currentChoice = {
      id: `c${line.match(/选项(\d+)/)?.[1] || eventData.choices.length + 1}`,
      text: '',
      description: '',
      effects: {
        attributes: {},
        gameState: {},
        hidden: {}
      },
      result: {
        title: '',
        tags: [],
        echo: ''
      }
    };
    echoContent = [];
    currentSection = 'choice';
  }
  
  // 解析选项文本
  else if (line.startsWith('**选项文本：**') && currentChoice) {
    currentChoice.text = line.replace('**选项文本：**', '').trim().replace(/^"|"$/g, '');
  }
  
  // 解析描述
  else if (line.startsWith('**描述：**') && currentChoice) {
    currentChoice.description = line.replace('**描述：**', '').trim();
  }
  
  // 解析效果
  else if (line.startsWith('**效果：**') && currentChoice) {
    const effectsStr = line.replace('**效果：**', '').trim();
    // 解析体质
    const体质Match = effectsStr.match(/体质([+-]\d+)/);
    if (体质Match) currentChoice.effects.attributes.体质 = parseInt(体质Match[1]);
    // 解析权势
    const权势Match = effectsStr.match(/权势([+-]\d+)/);
    if (权势Match) currentChoice.effects.attributes.权势 = parseInt(权势Match[1]);
    // 解析清议
    const清议Match = effectsStr.match(/清议([+-]\d+)/);
    if (清议Match) currentChoice.effects.gameState.清议 = parseInt(清议Match[1]);
    // 解析民望
    const民望Match = effectsStr.match(/民望([+-]\d+)/);
    if (民望Match) currentChoice.effects.gameState.民望 = parseInt(民望Match[1]);
    // 解析欲望值
    const欲望Match = effectsStr.match(/欲望([+-]\d+)/);
    if (欲望Match) currentChoice.effects.hidden.欲望值 = parseInt(欲望Match[1]);
    // 解析道德值
    const道德Match = effectsStr.match(/道德([+-]\d+)/);
    if (道德Match) currentChoice.effects.hidden.道德值 = parseInt(道德Match[1]);
    // 解析圣眷
    const圣眷Match = effectsStr.match(/圣眷([+-]\d+)/);
    if (圣眷Match) currentChoice.effects.gameState.圣眷 = parseInt(圣眷Match[1]);
    // 解析野心值
    const野心Match = effectsStr.match(/野心([+-]\d+)/);
    if (野心Match) currentChoice.effects.hidden.野心值 = parseInt(野心Match[1]);
  }
  
  // 解析回音标题
  else if (line === '**回音：**') {
    currentSection = 'echo';
  }
  
  // 收集回音内容
  else if (currentSection === 'echo' && line && !line.startsWith('---')) {
    echoContent.push(line);
  }
  
  // 解析分隔符，结束当前选项
  else if (line === '---' && currentChoice) {
    currentChoice.result.echo = echoContent.join('\n');
    eventData.choices.push(currentChoice);
    currentChoice = null;
    currentSection = null;
    echoContent = [];
  }
}

// 保存最后一个选项
if (currentChoice) {
  currentChoice.result.echo = echoContent.join('\n');
  eventData.choices.push(currentChoice);
}

// 生成 TypeScript 代码
function generateTags(choice) {
  const tags = [];
  if (choice.effects.attributes.体质) tags.push(`'体质${choice.effects.attributes.体质 > 0 ? '+' : ''}${choice.effects.attributes.体质}'`);
  if (choice.effects.attributes.权势) tags.push(`'权势${choice.effects.attributes.权势 > 0 ? '+' : ''}${choice.effects.attributes.权势}'`);
  if (choice.effects.gameState.清议) tags.push(`'清议${choice.effects.gameState.清议 > 0 ? '+' : ''}${choice.effects.gameState.清议}'`);
  if (choice.effects.gameState.民望) tags.push(`'民望${choice.effects.gameState.民望 > 0 ? '+' : ''}${choice.effects.gameState.民望}'`);
  if (choice.effects.gameState.圣眷) tags.push(`'圣眷${choice.effects.gameState.圣眷 > 0 ? '+' : ''}${choice.effects.gameState.圣眷}'`);
  if (choice.effects.hidden.欲望值) tags.push(`'欲望${choice.effects.hidden.欲望值 > 0 ? '+' : ''}${choice.effects.hidden.欲望值}'`);
  if (choice.effects.hidden.道德值) tags.push(`'道德${choice.effects.hidden.道德值 > 0 ? '+' : ''}${choice.effects.hidden.道德值}'`);
  if (choice.effects.hidden.野心值) tags.push(`'野心${choice.effects.hidden.野心值 > 0 ? '+' : ''}${choice.effects.hidden.野心值}'`);
  return tags.join(', ');
}

function generateEffects(choice) {
  const parts = [];
  if (Object.keys(choice.effects.attributes).length > 0) {
    parts.push(`attributes: { ${Object.entries(choice.effects.attributes).map(([k, v]) => `${k}: ${v}`).join(', ')} }`);
  }
  if (Object.keys(choice.effects.gameState).length > 0) {
    parts.push(`gameState: { ${Object.entries(choice.effects.gameState).map(([k, v]) => `${k}: ${v}`).join(', ')} }`);
  }
  if (Object.keys(choice.effects.hidden).length > 0) {
    parts.push(`hidden: { ${Object.entries(choice.effects.hidden).map(([k, v]) => `${k}: ${v}`).join(', ')} }`);
  }
  return parts.join(',\n          ');
}

const tsContent = `import { GameEvent } from '../../../types/event'

// ==========================================
// 灰色选择事件：荒淫线 - 主动诱惑篇
// 各种阶层的女人主动勾引、投怀送抱
// ==========================================

export const seductionDebaucheryEvents: GameEvent[] = [
  // ----------------------------------------
  // 事件1：公堂桌下 - 你要求的刺激场景
  // ----------------------------------------
  {
    id: '${eventData.id}',
    title: '${eventData.title}',
    description: '',
    narrative: {
      speaker: {
        title: '${eventData.speaker.title}',
        name: '${eventData.speaker.name}'
      },
      quote: '大人...奴家在桌下等您...',
      background: '${eventData.background}',
      situation: '${eventData.situation}'
    },
    conditions: {
      year: { min: 1638, max: 1638 },
      month: { min: 5, max: 7 },
      attributes: {
        权势: { min: 70 },
        文韬: { min: 60 }
      },
      hidden: {
        欲望值: { min: 30 }
      }
    },
    choices: [
${eventData.choices.map((choice, index) => `      {
        id: '${choice.id}',
        text: '${choice.text}',
        description: '${choice.description}',
        effects: {
          ${generateEffects(choice)}
        },
        result: {
          title: '${choice.text.match(/【(.+?)】/)?.[1] || '结果'}',
          tags: [${generateTags(choice)}],
          echo: \`${choice.result.echo}\`
        }
      }${index < eventData.choices.length - 1 ? ',' : ''}`).join('\n')}
    ],
    type: 'gray'
  }
]
`;

// 写入文件
fs.writeFileSync('C:\\Users\\moli\\Desktop\\Trae\\chongzhen-game\\src\\data\\events\\gray\\debauchery\\seduction.ts', tsContent, 'utf8');
console.log('Conversion completed successfully!');
console.log(`Generated ${eventData.choices.length} choices`);

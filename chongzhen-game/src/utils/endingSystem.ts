// 结局处理工具：人物志生成、成就联动、反事实预览

import { Character, GameStateValues, LifeRecord } from '../types/game'
import { GameEvent } from '../types/event'
import { unlockAchievement } from '../types/achievement'

/** 阿拉伯数字 → 汉字数字（用于年龄/序号等小整数） */
function toChineseNum(n: number): string {
  if (n === 0) return '〇'
  if (n < 0) return '负' + toChineseNum(-n)
  const d = ['〇', '一', '二', '三', '四', '五', '六', '七', '八', '九']
  if (n < 10) return d[n]
  if (n < 20) return n === 10 ? '十' : '十' + d[n - 10]
  if (n < 100) {
    const t = Math.floor(n / 10), o = n % 10
    return d[t] + '十' + (o ? d[o] : '')
  }
  if (n < 1000) {
    const h = Math.floor(n / 100), r = n % 100
    return d[h] + '百' + (r ? toChineseNum(r) : '')
  }
  return String(n)
}

/** 西历年 → 明代年号纪年。元年用"元"不用"一" */
function toMingEraYear(year: number): string {
  if (year >= 1628) return '崇祯' + (year === 1628 ? '元' : toChineseNum(year - 1627)) + '年'
  if (year >= 1621) return '天启' + (year === 1621 ? '元' : toChineseNum(year - 1620)) + '年'
  if (year === 1620) return '泰昌元年'
  if (year >= 1573) return '万历' + (year === 1573 ? '元' : toChineseNum(year - 1572)) + '年'
  return toChineseNum(year) + '年'
}

/** 结局类型归类：决定 endingType 给成就系统 */
export function classifyEnding(event: GameEvent): 'legendary' | 'good' | 'bad' | 'tragic' | 'normal' | 'special' {
  const id = event.id
  if (id.includes('martyr') || id.includes('city_fall') || id.includes('died_battlefield') || id.includes('southern_ming') || id.includes('jiashen')) {
    return 'tragic'
  }
  if (id.includes('debauch') || id.includes('pimp') || id.includes('bandit') || id.includes('traitor') || id.includes('clan_exterminate') || id.includes('zhaoyu') || id.includes('usurper')) {
    return 'bad'
  }
  if (id.includes('zhongxing') || id.includes('famous_minister') || id.includes('border_general') || id.includes('pure_stream') || id.includes('duty_death')) {
    return 'legendary'
  }
  if (id.includes('honorable_retirement') || id.includes('family_man') || id.includes('medical_saint') || id.includes('recluse_scholar') || id.includes('hermit')) {
    return 'good'
  }
  return 'normal'
}

/** 明史列传风格人物志生成 */
export function generateBiography(
  character: Character,
  gameState: GameStateValues,
  endingEvent: GameEvent,
  lifeRecords: LifeRecord[]
): string {
  const age = Math.floor(character.age)
  const startYear = 1628
  const endYear = gameState.currentYear

  // 提取关键人生事件（按 type 字段筛选：死亡/升迁/贬官/婚配这类决定性事件）
  const keyRecords = lifeRecords
    .filter(r => r.type === 'event' || r.type === 'death')
    .slice(0, 8)

  const emperorsFavor = gameState.圣眷 ?? 50
  // 评价关键词
  const moral = character.hidden?.道德值 ?? 50
  const ambi = character.hidden?.野心值 ?? 30
  // 清议 + 民望 综合评价
  const reputation = gameState.清议 ?? 50
  const popularity = gameState.民望 ?? 50
  const combinedReputation = Math.max(reputation, popularity)  // 取两者较高值

  // 评价语
  let evaluation = ''
  if (moral >= 80) evaluation = '清慎忠直，朝野称贤'
  else if (moral >= 60) evaluation = '操守可称，无忝所生'
  else if (moral >= 40) evaluation = '中人之资，毁誉参半'
  else if (moral >= 20) evaluation = '声名狼藉，颇受物议'
  else evaluation = '卑污苟贱，千夫所指'

  // 官职评价
  let rankComment = ''
  if (emperorsFavor >= 80) rankComment = '宠遇优渥，屡承天语'
  else if (emperorsFavor >= 60) rankComment = '简在帝心，累迁不次'
  else if (emperorsFavor >= 40) rankComment = '循分供职，未有大过'
  else if (emperorsFavor >= 20) rankComment = '失宠于朝，动辄得咎'
  else rankComment = '帝心厌弃，危若朝露'

  // 志向
  let ambitionComment = ''
  if (ambi >= 80) ambitionComment = '雄心勃勃，常怀异志'
  else if (ambi >= 60) ambitionComment = '志存高远，锐意进取'
  else if (ambi >= 40) ambitionComment = '安于本职，无意攀援'
  else ambitionComment = '恬淡自守，与世无争'

  // 清议
  let reputationComment = ''
  if (combinedReputation >= 80) reputationComment = '清流推重，士林仰慕'
  else if (combinedReputation >= 60) reputationComment = '有清望，为人称道'
  else if (combinedReputation >= 40) reputationComment = '名望平平，鲜有褒贬'
  else if (combinedReputation >= 20) reputationComment = '物议沸腾，多见指斥'
  else reputationComment = '清议不齿，士林侧目'

  // 取显示名：玩家有真名则用真名，无名 / 仍是默认"我"则用"某"
  const displayName = (character.name && character.name !== '我' && character.name.trim())
    ? character.name.trim()
    : '某'

  // 拼装人物志（仿《明史》列传体）
  // 死亡结局判定：ID 含以下关键字的视为人物已死；其余是罢官/归隐/流亡/篡位等活人结局
  const isDeathEnding = /martyr|zhaoyu|died_battlefield|southern_ming|jiashen|duty_death|city_fall|clan_exterminate|death_illness|bankrupt|emperor_hate|eunuch|scholar_ostracism|gentry_rebellion|popular_uproar|moral_degeneracy|debauchery|burning_death|died_fighting|whole_family|traitor|massacre|frame_loyal/.test(endingEvent.id)
  const originShortMap: Record<string, string> = {
    '寒门': '寒门子也',
    '缙绅': '缙绅家也',
    '没落世家': '没落世家也',
    '诗文清望': '诗礼家也'
  }
  const originShort = originShortMap[character.origin] || '出身未详'

  // 计算入仕年（用于"XX年授知县"句式）
  const chongzhenEntry = toMingEraYear(startYear)

  // 末尾卒/罢句（仿海瑞传"十五年，卒官" / "十五年，卒，年七十有二"格式）
  const endYearText = toMingEraYear(endYear)
  // 卒年句：死亡用"卒"配卒于...+年龄（海瑞传范例），非死亡用"罢"或"致仕"
  // 年龄数字用汉字（不出现阿拉伯）
  const cnAge = toChineseNum(age)
  const closeLine = isDeathEnding
    ? `${endYearText}，卒，年${cnAge}。`
    : `${endYearText}，罢归，年${cnAge}。`

  // 关键事迹改用编号列项（仿史馆传略原有排版）
  const keyEventsText = keyRecords.length > 0
    ? keyRecords.map((r, i) => `    ${toChineseNum(i + 1)}、${r.year}年${toChineseNum(r.month)}月 — ${r.title}：${r.description.slice(0, 50)}${r.description.length > 50 ? '……' : ''}`).join('\n')
    : '    （无显著事件）'

  return `【明史列传·${displayName}传】

    ${displayName}，字${character.courtesyName || '未详'}，${character.hometown || '籍贯未详'}人。${originShort}。举${character.degree}，${chongzhenEntry}授知县。

    ${closeLine}

    ${rankComment}。${ambitionComment}。${reputationComment}。

    关键事迹：
${keyEventsText}

    史臣曰：${evaluation}。

    【结局：${endingEvent.title}】

    ${endingEvent.description}
`
}

/** 触发结局时调用：解锁成就 + 分类结局类型 */
export function triggerEndingAchievements(endingEvent: GameEvent): { newlyUnlocked: string[] } {
  const endingType = classifyEnding(endingEvent)
  const newUnlocks: string[] = []

  // 解锁该具体结局的成就（id + _done 后缀）
  const specificId = `${endingEvent.id}_done`
  if (unlockAchievement(specificId)) {
    newUnlocks.push(specificId)
  }

  // 解锁分类成就
  const categoryMap: Record<string, string> = {
    legendary: 'legendary_ending',
    good: 'good_ending',
    bad: 'bad_ending',
    tragic: 'tragic_ending',
    normal: 'normal_ending'
  }
  const categoryId = categoryMap[endingType]
  if (categoryId && unlockAchievement(categoryId)) {
    newUnlocks.push(categoryId)
  }

  // completed_game（任何结局都触发）
  if (unlockAchievement('completed_game')) {
    newUnlocks.push('completed_game')
  }

  return { newlyUnlocked: newUnlocks }
}

/** 反事实预览：从 c2/c3 选项提取 "若……则……" 描述 */
export interface CounterfactualPreview {
  text: string
  endingId: string
  endingTitle: string
}

export function extractCounterfactuals(event: GameEvent): CounterfactualPreview[] {
  if (!event.choices) return []
  // 选择 c2/c3 提取反事实——这些是玩家**没选**的选项
  return event.choices
    .filter(c => c.id === 'c2' || c.id === 'c3')
    .map(c => {
      // 还原 endingTitle：去掉方括号，提取纯文本
      const cleanTitle = c.text.replace(/【|】/g, '').trim()
      return {
        text: c.description || c.text,
        endingId: c.id,
        endingTitle: `若当年${cleanTitle}，则……`
      }
    })
}

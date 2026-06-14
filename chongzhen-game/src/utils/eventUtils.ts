import { Character, GameStateValues } from '../types/game'
import { GameEvent, EventConditions } from '../types/event'
import { ATTR_MAP, STATE_MAP } from './constants'

export interface EventCheckContext {
  character: Character
  gameState: GameStateValues
}

/**
 * 检查单个事件的条件是否满足 — 共享实现
 * 替代 GameScreen 中重复 3 次的条件检查逻辑
 */
export function checkEventConditions(
  event: GameEvent,
  ctx: EventCheckContext
): boolean {
  const cond = event.conditions || {}
  const { character, gameState } = ctx

  if (cond.year) {
    if (cond.year.min && gameState.currentYear < cond.year.min) return false
    if (cond.year.max && gameState.currentYear > cond.year.max) return false
  }

  if (cond.month) {
    if (cond.month.min && gameState.currentMonth < cond.month.min) return false
    if (cond.month.max && gameState.currentMonth > cond.month.max) return false
  }

  if (cond.attributes) {
    for (const [key, range] of Object.entries(cond.attributes)) {
      const mappedKey = ATTR_MAP[key] || key
      const attrKey = mappedKey as keyof typeof character.attributes
      if (range.min !== undefined && (character.attributes[attrKey] || 0) < range.min) return false
      if (range.max !== undefined && (character.attributes[attrKey] || 0) > range.max) return false
    }
  }

  if (cond.hidden) {
    for (const [key, range] of Object.entries(cond.hidden)) {
      const hiddenKey = key as keyof typeof character.hidden
      if (range.min !== undefined && character.hidden[hiddenKey] < range.min) return false
      if (range.max !== undefined && character.hidden[hiddenKey] > range.max) return false
    }
  }

  if (cond.gameState) {
    for (const [key, range] of Object.entries(cond.gameState)) {
      const mappedKey = STATE_MAP[key] || key
      const stateKey = mappedKey as keyof GameStateValues
      if (stateKey === 'currentYear' || stateKey === 'currentMonth' || stateKey === 'turn') continue
      if (range.min !== undefined && (gameState[stateKey] as number) < range.min) return false
      if (range.max !== undefined && (gameState[stateKey] as number) > range.max) return false
    }
  }

  if (cond.flags) {
    if (cond.flags.has?.some(f => !character.flags.includes(f))) return false
    if (cond.flags.notHas?.some(f => character.flags.includes(f))) return false
  }

  return true
}

/**
 * 从事件列表中筛选出所有满足条件的事件
 */
export function filterAvailableEvents(
  events: GameEvent[],
  ctx: EventCheckContext
): GameEvent[] {
  return events.filter(event => checkEventConditions(event, ctx))
}

/**
 * 检查叙事结局条件 — 共享实现
 */
export function checkNarrativeEndingConditions(
  conditions: EventConditions | undefined,
  character: Character,
  gameState: GameStateValues
): boolean {
  if (!character?.attributes || !gameState || !conditions) return false
  const attrs = character.attributes
  const hidden = character.hidden
  const flags = character.flags
  const year = gameState.currentYear
  const gs = {
    圣眷: gameState.圣眷, 中官: gameState.中官, 清议: gameState.清议,
    士绅: gameState.士绅, 民望: gameState.民望, 国势: gameState.国势
  }

  if (conditions.year) {
    const y = conditions.year as { min?: number; max?: number }
    if (y.min !== undefined && year < y.min) return false
    if (y.max !== undefined && year > y.max) return false
  }
  if (conditions.attributes) {
    for (const [key, range] of Object.entries(conditions.attributes)) {
      const val = attrs[key as keyof typeof attrs]
      if (val === undefined) return false
      if (typeof range === 'number') { if (val !== range) return false }
      else { if (range.min !== undefined && val < range.min) return false; if (range.max !== undefined && val > range.max) return false }
    }
  }
  if (conditions.hidden) {
    for (const [key, range] of Object.entries(conditions.hidden)) {
      const val = hidden[key as keyof typeof hidden]
      if (val === undefined) return false
      if (typeof range === 'number') { if (val !== range) return false }
      else { if (range.min !== undefined && val < range.min) return false; if (range.max !== undefined && val > range.max) return false }
    }
  }
  if (conditions.gameState) {
    for (const [key, range] of Object.entries(conditions.gameState)) {
      const val = gs[key as keyof typeof gs]
      if (val === undefined) return false
      if (typeof range === 'number') { if (val !== range) return false }
      else { if (range.min !== undefined && val < range.min) return false; if (range.max !== undefined && val > range.max) return false }
    }
  }
  if (conditions.flags) {
    if (conditions.flags.has) {
      for (const f of conditions.flags.has) { if (!flags.includes(f)) return false }
    }
    if (conditions.flags.any) {
      if (!conditions.flags.any.some(f => flags.includes(f))) return false
    }
    if (conditions.flags.none) {
      for (const f of conditions.flags.none) { if (flags.includes(f)) return false }
    }
    if (conditions.flags.all) {
      for (const f of conditions.flags.all) { if (!flags.includes(f)) return false }
    }
    if (conditions.flags.some) {
      if (!conditions.flags.some.some(f => flags.includes(f))) return false
    }
  }
  return true
}

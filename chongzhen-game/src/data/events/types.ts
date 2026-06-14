import { GameEvent } from '../../types/event'

// 事件集合类型
export interface EventCollection {
  historical: GameEvent[]
  transition: GameEvent[]
  ending: GameEvent[]
  gray: GameEvent[]
}

// 按年份分组的事件
export interface YearEvents {
  [year: number]: GameEvent[]
}

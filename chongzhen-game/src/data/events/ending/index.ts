// 结局事件索引
// 图鉴展示用：包含所有结局数据（不论是否已注册到 BoundaryEventManager）
// 实际触发由 boundaryEvents.ts 内的批量注册逻辑负责
// 
// 重要：mainEndings 已通过 boundaryEvents.ts 的 wrapBatchAsBoundaryEvents 注册到 BoundaryEventManager
//       triggerableEndingEvents 包含的是硬编码的 11 个边界事件（不含 narrative endings）
//       因此这里只需要导出 unique 的事件，不重复添加

import { triggerableEndingEvents } from '../../boundaryEvents'
import { debaucheryEndingEvents } from './debauchery'
import { allEndingEvents as mainEndings } from './endings'
import { extraCategoryEndings } from './endings_extra'

// 用于图鉴展示的所有结局（去重后）
// triggerableEndingEvents 是 11 个硬触发边界事件（不含 narrative endings）
// mainEndings/extraCategoryEndings/debaucheryEndingEvents 是通过 wrapBatchAsBoundaryEvents 注册的 narrative endings
export const allEndingEvents = [
  ...triggerableEndingEvents,
  ...mainEndings,
  ...extraCategoryEndings,
  ...debaucheryEndingEvents
]

// 保留原始导出，方便其他模块按需引用
export { triggerableEndingEvents, debaucheryEndingEvents, mainEndings, extraCategoryEndings }

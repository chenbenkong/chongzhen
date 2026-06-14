import { GameEvent } from '../../../../types/event'
import { subordinateDebaucheryEvents } from './subordinate'
import { merchantDebaucheryEvents } from './merchant'
import { commonerDebaucheryEvents } from './commoner'
import { colleagueDebaucheryEvents } from './colleague'
import { debaucheryEndingEvents } from './endings'
import { seductionDebaucheryEvents } from './seduction'
import { publicDebaucheryEvents } from './public'
import { trapDebaucheryEvents } from './trap'
import { spyDebaucheryEvents } from './spy'
import { gratitudeDebaucheryEvents } from './gratitude'
import { powersexDebaucheryEvents } from './powersex'
import { temptationDebaucheryEvents } from './temptation'

// 所有荒淫线事件
export const allDebaucheryEvents: GameEvent[] = [
  ...subordinateDebaucheryEvents,
  ...merchantDebaucheryEvents,
  ...commonerDebaucheryEvents,
  ...colleagueDebaucheryEvents,
  ...seductionDebaucheryEvents,
  ...publicDebaucheryEvents,
  ...trapDebaucheryEvents,
  ...spyDebaucheryEvents,
  ...gratitudeDebaucheryEvents,
  ...powersexDebaucheryEvents,
  ...temptationDebaucheryEvents,
  ...debaucheryEndingEvents
]

// 按类型导出
export {
  subordinateDebaucheryEvents,
  merchantDebaucheryEvents,
  commonerDebaucheryEvents,
  colleagueDebaucheryEvents,
  seductionDebaucheryEvents,
  publicDebaucheryEvents,
  trapDebaucheryEvents,
  spyDebaucheryEvents,
  gratitudeDebaucheryEvents,
  powersexDebaucheryEvents,
  temptationDebaucheryEvents,
  debaucheryEndingEvents
}

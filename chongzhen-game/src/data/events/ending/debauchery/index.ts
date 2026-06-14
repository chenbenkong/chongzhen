import { GameEvent } from "../../../../types/event"

export const debaucheryEndingEvents: GameEvent[] = [
  {
    id: 'ending_debauchery_001',
    title: '精尽人亡',
    description: '',
    type: 'ending',
    narrative: {
      speaker: { title: '大夫', name: '张神医' },
      quote: '大人，您这是...肾水枯竭，精气耗尽啊！',
      background: '你常年沉迷酒色，身体早已透支。',
      situation: '大夫诊脉后，面色凝重地告诉你：已经无药可医了。'
    },
    conditions: {
      year: { min: 1628, max: 1644 },
      month: { min: 1, max: 12 },
      attributes: { 体质: { max: 10 } },
      hidden: { 欲望值: { min: 80 } }
    },
    choices: [{
      id: 'c1',
      text: '【悔恨】',
      description: '在悔恨中死去',
      effects: { attributes: { 体质: -10 }, hidden: { 道德值: -10 } },
      result: {
        title: '精尽人亡',
        tags: ['游戏结束'],
        echo: '你躺在病床上......【游戏结束】'
      }
    }],
    endingConfig: { category: 'gray', tier: 'dark' }
  },
]

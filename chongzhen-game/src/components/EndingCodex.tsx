// 结局图鉴组件：显示游戏中所有结局
// 真实可触发的结局已在 BoundaryEventManager 注册，触发条件由 GameEvent.conditions 编译

import { useEffect, useState } from 'react'
import { GameEvent } from '../types/event'
import { allEndingEvents } from '../data/events/ending'
import { getUnlockedAchievements } from '../types/achievement'
import './EndingCodex.css'

interface EndingCodexProps {
  isOpen: boolean
  onClose: () => void
}

// 8 大类（来自 EndingConfig.category）
type CategoryKey = 'personal_fate' | 'ming_fate' | 'official' | 'martyr' | 'villain' | 'hermit' | 'gray' | 'special'

const CATEGORY_META: Record<CategoryKey, { label: string; sub: string; icon: string }> = {
  personal_fate: { label: '个人命运', sub: '一己之身', icon: '🪶' },
  ming_fate: { label: '大明国运', sub: '天下兴亡', icon: '⚔️' },
  official: { label: '官员系', sub: '宦海沉浮', icon: '📜' },
  martyr: { label: '殉国系', sub: '碧血丹心', icon: '🩸' },
  villain: { label: '反派系', sub: '千秋骂名', icon: '💀' },
  hermit: { label: '隐世系', sub: '山高水长', icon: '🏔' },
  gray: { label: '灰色线', sub: '亦正亦邪', icon: '🌑' },
  special: { label: '特殊', sub: '奇遇殊途', icon: '✨' }
}
// 8 个 tier → 颜色基调
const TIER_TONE: Record<string, string> = {
  legendary: 'tone-legendary',
  saintly: 'tone-saintly',
  bittersweet: 'tone-bittersweet',
  tragic: 'tone-tragic',
  dark: 'tone-dark',
  controversial: 'tone-controversial',
  mysterious: 'tone-mysterious',
  redemptive: 'tone-redemptive'
}

const TIER_LABEL: Record<string, string> = {
  legendary: '传奇',
  saintly: '圣贤',
  bittersweet: '苦乐',
  tragic: '悲剧',
  dark: '黑暗',
  controversial: '争议',
  mysterious: '神秘',
  redemptive: '救赎'
}

export default function EndingCodex({ isOpen, onClose }: EndingCodexProps) {
  const [endings] = useState<GameEvent[]>(allEndingEvents)
  const [activeCategory, setActiveCategory] = useState<CategoryKey>('personal_fate')
  const [unlockedIds, setUnlockedIds] = useState<Set<string>>(new Set())
  const [unlockTimes, setUnlockTimes] = useState<Record<string, string>>({})
  const [detail, setDetail] = useState<GameEvent | null>(null)

  useEffect(() => {
    if (isOpen) {
      const achs = getUnlockedAchievements()
      const ids = new Set<string>()
      const times: Record<string, string> = {}
      achs.forEach(a => {
        // 结局成就 ID 形如 "ending_xxx_done"，还原成 ending ID
        // 严格匹配：必须以 "_done" 结尾
        if (a.id.startsWith('ending_') && a.id.endsWith('_done')) {
          const baseId = a.id.replace(/_done$/, '')
          ids.add(baseId)
          if (a.unlockTime) times[baseId] = a.unlockTime
        }
      })
      setUnlockedIds(ids)
      setUnlockTimes(times)
    }
  }, [isOpen])

  if (!isOpen) return null

  // 按 category 分组
  const byCategory = endings.reduce((acc, e) => {
    const cat = (e.endingConfig?.category || 'special') as CategoryKey
    if (!acc[cat]) acc[cat] = []
    acc[cat].push(e)
    return acc
  }, {} as Record<CategoryKey, GameEvent[]>)

  // 当前类别下按 tier 分组
  const currentList = byCategory[activeCategory] || []
  const byTier = currentList.reduce((acc, e) => {
    const tier = e.endingConfig?.tier || 'mysterious'
    if (!acc[tier]) acc[tier] = []
    acc[tier].push(e)
    return acc
  }, {} as Record<string, GameEvent[]>)

  // 统计
  const totalCount = endings.length
  const unlockedCount = endings.filter(e => unlockedIds.has(e.id)).length
  const progressPercent = Math.round((unlockedCount / totalCount) * 100)

  const formatTime = (iso?: string) => {
    if (!iso) return ''
    const d = new Date(iso)
    return `${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')}`
  }

  return (
    <div className="ending-codex-overlay" onClick={onClose}>
      <div className="ending-codex-modal" onClick={(e) => e.stopPropagation()}>
        {/* 顶栏 */}
        <div className="codex-topbar">
          <div className="codex-title-area">
            <div className="codex-title">📖 结 局 图 鉴</div>
            <div className="codex-subtitle">史 馆 藏 本</div>
          </div>
          <div className="codex-progress">
            <div className="codex-progress-numbers">
              <span className="codex-progress-cur">{unlockedCount}</span>
              <span className="codex-progress-sep">/</span>
              <span className="codex-progress-total">{totalCount}</span>
            </div>
            <div className="codex-progress-bar">
              <div className="codex-progress-fill" style={{ width: `${progressPercent}%` }} />
            </div>
            <div className="codex-progress-label">已达成 {progressPercent}%</div>
          </div>
          <button className="codex-close-btn" onClick={onClose}>×</button>
        </div>

        {/* 类别 tab */}
        <div className="codex-tabs">
          {(Object.keys(CATEGORY_META) as CategoryKey[]).map((cat) => {
            const meta = CATEGORY_META[cat]
            const list = byCategory[cat] || []
            const unlockedInCat = list.filter(e => unlockedIds.has(e.id)).length
            return (
              <button
                key={cat}
                className={`codex-tab ${activeCategory === cat ? 'active' : ''}`}
                onClick={() => setActiveCategory(cat)}
              >
                <span className="codex-tab-icon">{meta.icon}</span>
                <span className="codex-tab-label">{meta.label}</span>
                <span className="codex-tab-count">{unlockedInCat}/{list.length}</span>
              </button>
            )
          })}
        </div>

        {/* 当前类别内容 */}
        <div className="codex-content">
          <div className="codex-cat-header">
            <span className="codex-cat-icon">{CATEGORY_META[activeCategory].icon}</span>
            <span className="codex-cat-label">{CATEGORY_META[activeCategory].label}</span>
            <span className="codex-cat-sub">· {CATEGORY_META[activeCategory].sub}</span>
          </div>

          {Object.entries(byTier).map(([tier, list]) => (
            <div key={tier} className="codex-tier-block">
              <div className="codex-tier-header">
                <span className={`codex-tier-tag ${TIER_TONE[tier]}`}>{TIER_LABEL[tier] || tier}</span>
                <span className="codex-tier-count">
                  {list.filter(e => unlockedIds.has(e.id)).length} / {list.length}
                </span>
              </div>
              <div className="codex-card-grid">
                {list.map(e => {
                  const unlocked = unlockedIds.has(e.id)
                  // 解锁后只显示标题；未解锁时也展示标题但附加一行小字提示
                  const displayName = e.title
                  const displaySub = unlocked
                    ? (e.narrative?.situation || e.description || '')
                    : (e.description || e.narrative?.situation || '未达成 · 条件未知')
                  return (
                    <div
                      key={e.id}
                      className={`codex-card ${unlocked ? 'unlocked' : 'locked'} ${TIER_TONE[tier]}`}
                      title={unlocked ? `${e.title} · 双击查看详情` : `${e.title}（未达成）· 双击查看详情`}
                      onDoubleClick={() => setDetail(e)}
                    >
                      <div className="codex-card-name">
                        {displayName}
                      </div>
                      {displaySub && (
                        <div className="codex-card-sub">{displaySub}</div>
                      )}
                      <div className="codex-card-id">{e.id}</div>
                      {unlocked && unlockTimes[e.id] && (
                        <div className="codex-card-time">{formatTime(unlockTimes[e.id])}</div>
                      )}
                      {!unlocked && (
                        <div className="codex-card-seal">未 解 锁</div>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          ))}

          {currentList.length === 0 && (
            <div className="codex-empty">此类别暂无结局</div>
          )}
        </div>

        {/* 底栏 */}
        <div className="codex-footer">
          <div className="codex-footer-hint">已达成高亮显示 · 灰色卡片代表尚未达成 · 双击卡片查看详情</div>
          <button className="codex-footer-close" onClick={onClose}>关 闭</button>
        </div>
      </div>

      {/* 详情弹窗 */}
      {detail && (
        <div
          className="codex-detail-overlay"
          onClick={(e) => {
            e.stopPropagation()
            setDetail(null)
          }}
        >
          <div
            className={`codex-detail-modal ${unlockedIds.has(detail.id) ? '' : 'locked'} ${TIER_TONE[detail.endingConfig?.tier || 'mysterious']}`}
            onClick={(e) => e.stopPropagation()}
          >
            <button className="codex-detail-close" onClick={() => setDetail(null)} aria-label="关闭">×</button>
            <div className="codex-detail-header">
              <div className="codex-detail-tier-tag">
                {TIER_LABEL[detail.endingConfig?.tier || ''] || '奇遇'}
              </div>
              <h3 className="codex-detail-title">{detail.title}</h3>
              <div className="codex-detail-meta">
                <span>ID: {detail.id}</span>
                {unlockedIds.has(detail.id) ? (
                  <span className="codex-detail-unlocked">✓ 已达成</span>
                ) : (
                  <span className="codex-detail-locked">未达成</span>
                )}
                {unlockedIds.has(detail.id) && unlockTimes[detail.id] && (
                  <span>· {formatTime(unlockTimes[detail.id])}</span>
                )}
              </div>
            </div>

            <div className="codex-detail-body">
              {detail.narrative?.quote && (
                <blockquote className="codex-detail-quote">
                  「{detail.narrative.quote}」
                  {detail.narrative.speaker && (
                    <cite>—— {detail.narrative.speaker.title}·{detail.narrative.speaker.name}</cite>
                  )}
                </blockquote>
              )}

              {detail.narrative?.background && (
                <div className="codex-detail-section">
                  <h4>前 事</h4>
                  <p>{detail.narrative.background}</p>
                </div>
              )}

              {detail.narrative?.situation && (
                <div className="codex-detail-section">
                  <h4>当 下</h4>
                  <p>{detail.narrative.situation}</p>
                </div>
              )}

              {detail.choices?.[0]?.result?.echo && (
                <div className="codex-detail-section">
                  <h4>结 局 演 绎</h4>
                  <pre className="codex-detail-echo">{detail.choices[0].result.echo}</pre>
                </div>
              )}

              {!unlockedIds.has(detail.id) && (
                <div className="codex-detail-hint">
                  💡 达成该结局后可解锁时间戳与详细演绎。
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

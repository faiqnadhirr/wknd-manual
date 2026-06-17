'use client'

import { useState } from 'react'
import type { WeekendPlan } from '@/lib/types'

const ACTIVITY_PRESETS = [
  'Breakfast',
  'Coffee & reading',
  'Lunch',
  'Coffee hopping',
  'Dinner',
  'Cocktail bar',
]

const ACTIVITY_COLORS: Record<string, string> = {
  'Breakfast': '#EF9F27',
  'Brunch': '#EF9F27',
  'Coffee': '#1D9E75',
  'Lunch': '#378ADD',
  'Dinner': '#7F77DD',
  'Cocktail': '#D4537E',
  'Bar': '#D4537E',
  'Work': '#D85A30',
  'Dessert': '#D85A30',
}

function getColor(label: string): string {
  for (const [key, val] of Object.entries(ACTIVITY_COLORS)) {
    if (label.toLowerCase().includes(key.toLowerCase())) return val
  }
  const palette = ['#EF9F27', '#1D9E75', '#378ADD', '#7F77DD', '#D4537E', '#D85A30']
  return palette[label.length % palette.length]!
}

function buildRouteUrl(plan: WeekendPlan): string {
  const venues = plan.blocks.map(b => b.venue)
  if (venues.length === 0) return '#'
  const waypoints = venues.map(v => encodeURIComponent(v.address || v.name))
  const origin = waypoints[0]!
  const dest = waypoints[waypoints.length - 1]!
  const mid = waypoints.slice(1, -1).join('|')
  return `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${dest}${mid ? `&waypoints=${mid}` : ''}`
}

export default function Home() {
  const [day, setDay] = useState<'Saturday' | 'Sunday'>('Saturday')
  const [activities, setActivities] = useState<string[]>(ACTIVITY_PRESETS)
  const [customInput, setCustomInput] = useState('')
  const [adding, setAdding] = useState(false)
  const [loading, setLoading] = useState(false)
  const [plan, setPlan] = useState<WeekendPlan | null>(null)
  const [error, setError] = useState<string | null>(null)

  const removeActivity = (i: number) => {
    setActivities(prev => prev.filter((_, idx) => idx !== i))
  }

  const addActivity = () => {
    if (!customInput.trim()) return
    setActivities(prev => [...prev, customInput.trim()])
    setCustomInput('')
    setAdding(false)
  }

  const moveUp = (i: number) => {
    if (i === 0) return
    setActivities(prev => {
      const next = [...prev]
      ;[next[i - 1], next[i]] = [next[i]!, next[i - 1]!]
      return next
    })
  }

  const moveDown = (i: number) => {
    setActivities(prev => {
      if (i === prev.length - 1) return prev
      const next = [...prev]
      ;[next[i], next[i + 1]] = [next[i + 1]!, next[i]!]
      return next
    })
  }

  const handlePlan = async () => {
    if (activities.length === 0) return
    setLoading(true)
    setError(null)
    setPlan(null)

    const inputText = `${day}\n${activities.map(a => `- ${a}`).join('\n')}`

    try {
      const res = await fetch('/api/plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input: inputText }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Failed')
      setPlan(data as WeekendPlan)
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#F7F6F2]">
      <header className="border-b border-black/[0.08] bg-white px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div>
            <span className="text-sm font-medium tracking-widest text-gray-400 uppercase">Manual</span>
            <span className="text-sm font-medium tracking-widest uppercase"> Weekend</span>
          </div>
          <span className="text-xs text-gray-400">Jakarta</span>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-[320px_1fr] gap-6 items-start">

          <div className="bg-white rounded-xl border border-black/[0.08] p-5 flex flex-col gap-5">
            <div>
              <p className="text-[11px] uppercase tracking-widest text-gray-400 mb-2">Day</p>
              <div className="flex gap-2">
                {(['Saturday', 'Sunday'] as const).map(d => (
                  <button
                    key={d}
                    onClick={() => setDay(d)}
                    className={`px-4 py-1.5 rounded-full text-sm border transition-all ${
                      day === d
                        ? 'bg-gray-900 text-white border-transparent'
                        : 'border-black/[0.1] text-gray-500 hover:border-black/20'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-[11px] uppercase tracking-widest text-gray-400 mb-2">Activities</p>
              <div className="flex flex-col gap-1.5">
                {activities.map((act, i) => (
                  <div key={i} className="flex items-center justify-between px-3 py-2 rounded-lg border border-black/[0.08] bg-white group">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: getColor(act) }} />
                      <span className="text-sm text-gray-800">{act}</span>
                    </div>
                    <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => moveUp(i)} className="w-5 h-5 flex items-center justify-center text-gray-400 hover:text-gray-700 text-xs">↑</button>
                      <button onClick={() => moveDown(i)} className="w-5 h-5 flex items-center justify-center text-gray-400 hover:text-gray-700 text-xs">↓</button>
                      <button onClick={() => removeActivity(i)} className="w-5 h-5 flex items-center justify-center text-gray-400 hover:text-red-500 text-base leading-none">×</button>
                    </div>
                  </div>
                ))}

                {adding ? (
                  <div className="flex gap-2">
                    <input
                      autoFocus
                      value={customInput}
                      onChange={e => setCustomInput(e.target.value)}
                      onKeyDown={e => {
                        if (e.key === 'Enter') addActivity()
                        if (e.key === 'Escape') { setAdding(false); setCustomInput('') }
                      }}
                      placeholder="e.g. dessert cafe"
                      className="flex-1 px-3 py-2 text-sm border border-black/[0.1] rounded-lg outline-none focus:border-gray-400 bg-white"
                    />
                    <button onClick={addActivity} className="px-3 py-2 text-sm bg-gray-900 text-white rounded-lg">Add</button>
                  </div>
                ) : (
                  <button
                    onClick={() => setAdding(true)}
                    className="px-3 py-2 text-sm text-gray-400 border border-dashed border-black/[0.15] rounded-lg hover:border-black/30 hover:text-gray-600 transition-all text-center"
                  >
                    + add activity
                  </button>
                )}
              </div>
            </div>

            <button
              onClick={handlePlan}
              disabled={loading || activities.length === 0}
              className="w-full py-2.5 bg-gray-900 text-white text-sm font-medium rounded-lg hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? 'Planning...' : `Plan my ${day} →`}
            </button>
          </div>

          <div>
            {!plan && !loading && !error && (
              <div className="flex flex-col items-center justify-center py-24 text-center">
                <p className="text-2xl font-light text-gray-300 mb-1">Your weekend,</p>
                <p className="text-2xl font-light text-gray-300">curated.</p>
                <p className="text-sm text-gray-400 mt-4">Pick your activities and hit plan.</p>
              </div>
            )}

            {loading && (
              <div className="flex flex-col items-center justify-center py-24 text-center">
                <div className="w-5 h-5 border-2 border-gray-300 border-t-gray-800 rounded-full animate-spin mb-4" />
                <p className="text-sm text-gray-500">Finding the right spots...</p>
              </div>
            )}

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-700">{error}</div>
            )}

            {plan && (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-base font-medium">{plan.day} itinerary</h2>
                    <p className="text-xs text-gray-400 mt-0.5">{plan.totalVenues} stops · ~{plan.totalDistanceKm}km total</p>
                  </div>
                  {plan.blocks.length > 0 && (
                    <a
                      href={buildRouteUrl(plan)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs px-3 py-1.5 border border-black/[0.1] rounded-full text-gray-500 hover:text-gray-800 hover:border-black/20 transition-colors"
                    >
                      Full route ↗
                    </a>
                  )}
                </div>

                <div className="flex flex-col">
                  {plan.blocks.map((item, i) => (
                    <div key={i}>
                      {item.travelFromPrevious && (
                        <div className="flex items-center gap-3 pl-14 py-1.5">
                          <div className="flex-1 h-px bg-black/[0.06]" />
                          <a
                            href={item.travelFromPrevious.mapsDirectionsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[11px] text-gray-400 hover:text-gray-600 whitespace-nowrap transition-colors"
                          >
                            ~{item.travelFromPrevious.distanceKm}km · ~{item.travelFromPrevious.estimatedMinutes} min ↗
                          </a>
                          <div className="flex-1 h-px bg-black/[0.06]" />
                        </div>
                      )}

                      <div className="flex gap-3">
                        <div className="w-11 flex-shrink-0 pt-3.5 text-right">
                          <span className="text-xs text-gray-400 tabular-nums">{item.scheduledTime}</span>
                        </div>
                        <div className="flex-1 bg-white rounded-xl border border-black/[0.08] p-3.5 mb-1">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1 min-w-0">
                              <p className="text-[10px] uppercase tracking-widest text-gray-400 mb-0.5">{item.block.label}</p>
                              <p className="text-sm font-medium text-gray-900 leading-tight">{item.venue.name}</p>
                              {item.venue.area.length > 0 && (
                                <p className="text-xs text-gray-400 mt-0.5">{item.venue.area.join(' · ')}</p>
                              )}
                            </div>
                            <a
                              href={item.mapsUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex-shrink-0 text-[11px] text-blue-500 hover:text-blue-700 mt-1"
                            >
                              Maps ↗
                            </a>
                          </div>
                          {item.reasoning && (
                            <div className="flex flex-wrap gap-1 mt-2.5">
                              {item.reasoning.split(', ').map((r, ri) => (
                                <span key={ri} className="text-[11px] px-2 py-0.5 rounded-full bg-gray-50 border border-black/[0.06] text-gray-500">
                                  {r}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      <footer className="border-t border-black/[0.06] mt-16 py-6 px-6">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <p className="text-xs text-gray-400">
            Venues from{' '}
            <a href="https://manual.co.id/directory/" target="_blank" rel="noopener noreferrer" className="hover:text-gray-600 underline underline-offset-2">
              Manual Directory
            </a>
          </p>
          <p className="text-xs text-gray-400">Jakarta · {new Date().getFullYear()}</p>
        </div>
      </footer>
    </div>
  )
}

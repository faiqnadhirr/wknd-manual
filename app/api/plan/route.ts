import { NextRequest, NextResponse } from 'next/server'
import { parseInput } from '@/lib/parser'
import { buildPlan } from '@/lib/recommender'
import { getVenues } from '@/lib/venues'
import type { History } from '@/lib/types'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json() as {
      input: string
      history?: History
    }

    if (!body.input || typeof body.input !== 'string') {
      return NextResponse.json({ error: 'Missing input' }, { status: 400 })
    }

    const venues = getVenues()
    const history: History = body.history ?? { entries: [] }
    const { day, blocks } = parseInput(body.input)

    if (blocks.length === 0) {
      return NextResponse.json({ error: 'No activities found in input' }, { status: 400 })
    }

    const plan = buildPlan(day, blocks, venues, history)
    return NextResponse.json(plan)
  } catch (err) {
    console.error(err)
    return NextResponse.json(
      { error: (err as Error).message ?? 'Internal error' },
      { status: 500 }
    )
  }
}

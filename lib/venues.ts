import type { Venue } from './types'
import venuesData from '../data/venues.json'

export function getVenues(): Venue[] {
  return venuesData as Venue[]
}

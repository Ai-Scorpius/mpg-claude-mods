import type { Style } from '../gauge'
import { apollo } from './apollo'
import { constellation } from './constellation'
import { lunar } from './lunar'
import { orbital } from './orbital'

export const STYLES: readonly Style[] = [orbital, apollo, constellation, lunar]

/** The style of this id or name, in any case; undefined where there is none. */
export function findStyle(name: unknown): Style | undefined {
  const wanted = String(name).trim().toLowerCase()

  return STYLES.find(style => style.id === wanted)
}

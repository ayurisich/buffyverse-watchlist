import { describe, it, expect } from 'vitest'
import episodes from './episodes.json'

const FILM = 'Buffy the Vampire Slayer (1992 film)'
const BUFFY = 'Buffy the Vampire Slayer'
const ANGEL = 'Angel'

const count = (list, series, season) =>
  list.filter((e) => e.series === series && e.episode.startsWith(`S${season}E`)).length

describe('episodes.json', () => {
  it('has 255 entries with gapless num from 1 and the film first', () => {
    expect(episodes).toHaveLength(255)
    expect(episodes.map((e) => e.num)).toEqual(Array.from({ length: 255 }, (_, i) => i + 1))
    expect(episodes[0].series).toBe(FILM)
    expect(episodes[0].episode).toBe('Film')
  })

  it('has exactly the expected fields, all non-empty', () => {
    for (const e of episodes) {
      expect(Object.keys(e).sort()).toEqual(['airDate', 'episode', 'name', 'num', 'series'])
      expect(Number.isInteger(e.num)).toBe(true)
      expect(e.name).toBeTruthy()
      expect(e.airDate).toMatch(/^[A-Z][a-z]+ \d{1,2}, \d{4}$/)
    }
  })

  it('has the right series and per-season counts', () => {
    expect(episodes.filter((e) => e.series === FILM)).toHaveLength(1)
    expect(episodes.filter((e) => e.series === BUFFY)).toHaveLength(144)
    expect(episodes.filter((e) => e.series === ANGEL)).toHaveLength(110)
    expect(count(episodes, BUFFY, 1)).toBe(12)
    for (let s = 2; s <= 7; s++) expect(count(episodes, BUFFY, s)).toBe(22)
    for (let s = 1; s <= 5; s++) expect(count(episodes, ANGEL, s)).toBe(22)
  })

  it('follows the block structure and season order within each show', () => {
    const block = (from, to) => episodes.filter((e) => e.num >= from && e.num <= to)
    const blocks = [
      [2, 57, [[BUFFY, 1, 12], [BUFFY, 2, 22], [BUFFY, 3, 22]]],
      [58, 101, [[BUFFY, 4, 22], [ANGEL, 1, 22]]],
      [102, 145, [[BUFFY, 5, 22], [ANGEL, 2, 22]]],
      [146, 189, [[BUFFY, 6, 22], [ANGEL, 3, 22]]],
      [190, 233, [[BUFFY, 7, 22], [ANGEL, 4, 22]]],
      [234, 255, [[ANGEL, 5, 22]]],
    ]
    for (const [from, to, parts] of blocks) {
      const b = block(from, to)
      for (const [series, season, n] of parts) expect(count(b, series, season)).toBe(n)
    }
    for (const series of [BUFFY, ANGEL]) {
      const keys = episodes
        .filter((e) => e.series === series)
        .map((e) => e.episode.slice(1).split('E').map(Number))
      for (let i = 1; i < keys.length; i++) {
        const [ps, pe] = keys[i - 1]
        const [s, n] = keys[i]
        expect(s > ps || (s === ps && n === pe + 1) || (s === ps + 1 && n === 1)).toBe(true)
      }
    }
  })
})

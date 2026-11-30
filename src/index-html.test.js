import { readFileSync } from 'node:fs'
import { describe, it, expect } from 'vitest'

const html = readFileSync('index.html', 'utf8')

describe('index.html head', () => {
  it('declares color-scheme', () => {
    expect(html).toContain('<meta name="color-scheme" content="dark light"')
  })
  it('has a description', () => {
    expect(html).toMatch(/<meta name="description" content="[^"]+"/)
  })
  it('links the svg favicon via the base url', () => {
    expect(html).toContain(
      '<link rel="icon" type="image/svg+xml" href="%BASE_URL%favicon.svg"',
    )
  })
})

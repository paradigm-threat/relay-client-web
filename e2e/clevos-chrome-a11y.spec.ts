/**
 * Computed-style regression: clevos chrome headers must stay opaque
 * so desktop text (e.g. "CleverTree OS") cannot bleed through.
 */
import { test, expect } from '@playwright/test'

function alphaFromCssColor(color: string): number {
  if (!color || color === 'transparent') return 0
  const m = String(color).match(
    /rgba?\(\s*[\d.]+\s*,\s*[\d.]+\s*,\s*[\d.]+(?:\s*,\s*([\d.]+))?\s*\)/,
  )
  if (!m) return 1
  return m[1] === undefined ? 1 : Number(m[1])
}

test.describe('clevos chrome a11y (opaque headers)', () => {
  test('status / titlebar / app bar / taskbar are opaque', async ({ page }) => {
    await page.goto('/tests/fixtures/chrome-a11y.html')

    const report = await page.evaluate(() => {
      const ids = ['status', 'titlebar', 'appbar', 'taskbar'] as const
      const out: Record<
        string,
        { backgroundColor: string; opacity: string; backdropFilter: string }
      > = {}
      for (const id of ids) {
        const el = document.getElementById(id)
        if (!el) throw new Error(`missing #${id}`)
        const cs = getComputedStyle(el)
        out[id] = {
          backgroundColor: cs.backgroundColor,
          opacity: cs.opacity,
          backdropFilter: cs.backdropFilter || (cs as CSSStyleDeclaration & { webkitBackdropFilter?: string }).webkitBackdropFilter || 'none',
        }
      }
      out.cvRaised = {
        backgroundColor: getComputedStyle(document.documentElement)
          .getPropertyValue('--cv-surface-raised')
          .trim(),
        opacity: '1',
        backdropFilter: 'none',
      }
      return out
    })

    expect(report.cvRaised.backgroundColor, '--cv-surface-raised must resolve').toBeTruthy()

    for (const id of ['status', 'titlebar', 'appbar', 'taskbar']) {
      const row = report[id]
      expect(
        alphaFromCssColor(row.backgroundColor),
        `${id} background alpha (${row.backgroundColor})`,
      ).toBeGreaterThanOrEqual(0.99)
      expect(Number(row.opacity), `${id} opacity`).toBeGreaterThanOrEqual(0.99)
      expect(String(row.backdropFilter).toLowerCase(), `${id} backdrop-filter`).toMatch(
        /^(none)?$/,
      )
    }
  })
})

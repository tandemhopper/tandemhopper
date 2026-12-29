const {chromium} = require('playwright')
const host = process.env.CALENDAR_BASE_URL || 'http://127.0.0.1:3000'

async function main() {
  const browser = await chromium.launch({args: ['--no-sandbox']})
  const context = await browser.newContext()
  const page = await context.newPage()
  const errors = []
  const detailRequests = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('request', request => {if (request.url().includes('/api/calendar-match?')) detailRequests.push(request.url())})

  try {
    const response = await page.goto(host + '/kalender', {waitUntil: 'domcontentloaded', timeout: 60000})
    if (response.status() !== 200) throw new Error('Calendar returned ' + response.status())
    const card = page.locator('.calendar-match').filter({has: page.locator('a[href*="?spiel="]')}).first()
    await page.locator('.calendar-explorer').waitFor({timeout: 30000})
    let viewName = 'KOMMENDE SPIELE'
    if (!await card.count()) {
      viewName = 'SPIELARCHIV'
      await page.getByRole('button', {name: viewName}).click()
    }
    await card.waitFor({timeout: 30000})
    await page.waitForTimeout(1500)
    const before = detailRequests.length
    const heading = await card.locator('h3').innerText()
    const href = await card.locator('a[href*="?spiel="]').getAttribute('href')
    const matchId = new URL(href, host).searchParams.get('spiel')
    if (before !== 0 || !matchId) throw new Error('Details fetched before opening or missing match ID')

    await card.locator('button.portal-save').click()
    await page.getByRole('button', {name: /MERKLISTE/}).click()
    await page.getByRole('heading', {name: heading, exact: true}).waitFor()
    const saved = await page.evaluate(id => JSON.parse(localStorage.getItem('th-saved-matches') || '[]').includes(id), matchId)
    if (!saved) throw new Error('Saved match not persisted')

    await page.getByRole('heading', {name: heading, exact: true}).locator('xpath=ancestor::article').locator('a[href*="?spiel="]').click()
    const dialog = page.getByRole('dialog')
    await dialog.waitFor()
    await dialog.getByText('WARUM INTERESSANT?').waitFor({timeout: 30000})
    if (detailRequests.length !== 1) throw new Error('Expected exactly one detail request')
    await dialog.getByRole('button', {name: 'Details schließen'}).click()

    await page.getByRole('button', {name: viewName}).click()
    const query = heading.split(' – ')[0]
    await page.locator('input[type="search"]').fill(query)
    if (!await page.getByRole('heading', {name: heading, exact: true}).count()) throw new Error('Search result missing')
    await page.locator('input[type="search"]').fill('')

    await page.goto(host + '/kalender?spiel=' + encodeURIComponent(matchId), {waitUntil: 'domcontentloaded'})
    const directDialog = page.getByRole('dialog')
    await directDialog.getByText('WARUM INTERESSANT?').waitFor({timeout: 30000})
    if (!(await directDialog.innerText()).includes(heading)) throw new Error('Direct link opened wrong match')
    await directDialog.getByRole('button', {name: 'Details schließen'}).click()
    if (viewName === 'SPIELARCHIV') await page.getByRole('button', {name: viewName}).click()

    await page.route('**/api/calendar-match?*', route => route.fulfill({status: 503, body: 'unavailable'}))
    const first = page.locator('.calendar-match a[href*="?spiel="]').first()
    await first.click()
    await page.getByRole('alert').getByText(/konnten gerade nicht geladen/).waitFor()
    await page.unroute('**/api/calendar-match?*')
    await page.getByRole('button', {name: 'Erneut versuchen'}).click()
    await page.getByRole('dialog').getByText('WARUM INTERESSANT?').waitFor({timeout: 30000})

    if (errors.length) throw new Error('Browser errors: ' + errors.join('; '))
    console.log(JSON.stringify({ok:true, checks:['no initial detail request','saved matches','open detail','search','direct match link','failure and retry'], detailRequests:detailRequests.length}))
  } finally {
    await browser.close()
  }
}
main().catch(error => {console.error(error.message); process.exitCode = 1})

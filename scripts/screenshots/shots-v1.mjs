// Shots for what ui/v1 added (#509 redesign and later): automations, teams,
// the media library, the week calendar, file imports and the new store tools.
// Same shape as shots.mjs.
const img = (n) => `http://localhost:4300/demo/${n}`

// Library files live on R2 in the app; the seed's paths end in demo-<file>,
// which this swaps for the local demo image so the browser can load it.
const localMedia = {
  patch: (json) =>
    JSON.parse(JSON.stringify(json), (k, v) => (typeof v === 'string' && /demo-[\w-]+\.png$/.test(v) ? img(v.match(/demo-([\w-]+\.png)$/)[1]) : v)),
}

// The post picker lists posts live from Meta, which the demo channels can't
// reach; this fills it with demo posts, two of them already picked.
const igPosts = {
  patch: (json) => {
    const d = json.data
    const ig = d.channels.find((c) => c.platform === 'instagram')
    const day = (n) => new Date(Date.now() - n * 86400e3).toISOString()
    const pick = { post_id: 1, id: 4, name: 'Price in DMs', link_url: null }
    const post = (i, file, caption, n, picked) => ({
      id: 'demo-ig-' + i, caption, image_url: img(file), permalink: null, media_type: 'IMAGE',
      published_at: day(n), comments_count: 3 + i * 4, from_oscohub: true, product_id: null,
      suggested_product: null, automation: picked ? { ...pick, post_id: i } : null,
    })
    return { ...json, data: { ...d, channel_id: ig?.id ?? d.channel_id, error: null, next: null, posts: [
      post(1, 'post-new-roast.png', 'Our new Ethiopia roast is here.', 2, true),
      post(2, 'post-weekend.png', 'Weekend hours: open till 6.', 4, true),
      post(3, 'product-colombia.png', 'Colombia Huila, back in stock.', 6, false),
      post(4, 'post-brew-guide.png', 'Brew guide: pour-over in 4 steps.', 9, false),
    ] } }
  },
}

const storeUuid = async () => (await import('node:fs')).readFileSync(new URL('./.store-uuid', import.meta.url), 'utf8').trim()
const STORE = await storeUuid()

export const v1 = [
  // ---- Automations ----------------------------------------------------
  { name: 'automations-list', path: 'automations' },
  {
    name: 'automations-gallery',
    path: 'automations',
    run: async (page, h) => {
      await page.getByRole('button', { name: 'New automation' }).first().click()
      await h.wait(900)
      return h.dialog()
    },
  },
  {
    name: 'automations-comment-editor',
    path: 'automations',
    stubs: { 'comment-automation-posts*': igPosts },
    run: async (page, h) => {
      await page.getByText('Price in DMs', { exact: true }).first().click()
      await h.wait(2500)
    },
  },
  {
    name: 'automations-repost-editor',
    path: 'automations',
    run: async (page, h) => {
      await page.getByText('Club news to Facebook and Instagram', { exact: true }).first().click()
      await h.wait(1500)
    },
  },

  // ---- Teams ----------------------------------------------------------
  { name: 'team-members', path: 'settings/team' },
  {
    name: 'team-invite',
    path: 'settings/team',
    run: async (page, h) => {
      await page.getByRole('button', { name: 'Invite', exact: true }).first().click()
      await h.wait(700)
      return h.dialog()
    },
  },
  { name: 'team-reviews', path: 'settings/team/reviews' },
  { name: 'team-tasks', path: 'settings/team/tasks' },

  // ---- Media library --------------------------------------------------
  { name: 'library-media', path: 'library/media', stubs: { 'library/assets*': localMedia } },

  // ---- Scheduling -----------------------------------------------------
  {
    name: 'schedule-week',
    path: 'scheduling',
    run: async (page, h) => {
      await page.getByRole('tab', { name: 'Week' }).or(page.getByRole('button', { name: 'Week', exact: true })).first().click()
      await h.wait(1200)
    },
  },
  {
    name: 'post-import',
    path: 'scheduling',
    run: async (page, h) => {
      await page.getByRole('button', { name: 'Import from a file' }).first().click()
      await h.wait(800)
      return h.dialog()
    },
  },

  // ---- Stores ---------------------------------------------------------
  {
    name: 'store-connect-shopify',
    path: '?connect=stores',
    run: async (page, h) => {
      await page.locator('[role=dialog] button:has-text("Shopify")').first().click()
      await h.wait(800)
      return h.dialog()
    },
  },
  {
    name: 'store-selection',
    path: `stores/${STORE}?tab=products`,
    run: async (page, h) => {
      for (const n of ['Colombia Huila', 'Ethiopia Yirgacheffe', 'Kenya AA']) {
        await page.getByRole('button', { name: `Select ${n}` }).first().click()
        await h.wait(250)
      }
      await h.wait(600)
    },
  },
  {
    name: 'store-import',
    path: `stores/${STORE}?tab=products`,
    run: async (page, h) => {
      await page.getByRole('button', { name: 'Import from a file' }).first().click()
      await h.wait(800)
      return h.dialog()
    },
  },
]

// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { NextRequest } from 'next/server'
const auth = vi.hoisted(() => ({ getUser: vi.fn(), create: vi.fn() }))
vi.mock('@supabase/ssr', () => ({ createServerClient: auth.create }))
import { updateSession } from '@/lib/supabase/middleware'
import sitemap from '@/app/sitemap'
import robots from '@/app/robots'
import { publicPageMetadata, privatePageMetadata, websiteStructuredData } from '@/lib/seo'

beforeEach(() => {
  vi.clearAllMocks()
  auth.create.mockReturnValue({ auth: { getUser: auth.getUser } })
  auth.getUser.mockResolvedValue({ data: { user: null } })
})

describe('search discovery and privacy', () => {
  it('serves crawl files without calling the authentication service', async () => {
    for (const path of ['/robots.txt', '/sitemap.xml']) {
      const response = await updateSession(new NextRequest(`https://iruvar.lk${path}`))
      expect(response.status).toBe(200)
      expect(response.headers.get('location')).toBeNull()
    }
    expect(auth.create).not.toHaveBeenCalled()
  })

  it('continues protecting member pages from unauthenticated visitors', async () => {
    const response = await updateSession(new NextRequest('https://iruvar.lk/member/search/PRIVATE'))
    expect(response.headers.get('location')).toBe('https://iruvar.lk/login')
  })

  it('advertises only canonical public pages in its sitemap', () => {
    const urls = sitemap().map(entry => entry.url)
    expect(new Set(urls).size).toBe(urls.length)
    expect(urls).toContain('https://iruvar.lk/')
    expect(urls).toContain('https://iruvar.lk/register')
    expect(urls.every(url => new URL(url).origin === 'https://iruvar.lk')).toBe(true)
    expect(urls.some(url => /\/(member|admin|onboarding|login|verify-email)/.test(url))).toBe(false)
    expect(robots().sitemap).toBe('https://iruvar.lk/sitemap.xml')
    expect(privatePageMetadata.robots).toEqual({ index: false, follow: false })
  })

  it('gives each public page its own canonical and social URL', () => {
    const metadata = publicPageMetadata('/contact', 'Contact Iruvar', 'Get registration help.')
    expect(metadata.alternates?.canonical).toBe('https://iruvar.lk/contact')
    expect(metadata.openGraph).toMatchObject({ url: 'https://iruvar.lk/contact', title: 'Contact Iruvar | Iruvar' })
    expect(metadata.robots).toEqual({ index: true, follow: true })
    expect(websiteStructuredData['@graph'][1].publisher).toEqual({ '@id': 'https://iruvar.lk/#organization' })
  })
})

import Link from 'next/link'
import Image from 'next/image'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'

function extractPlainText(value: string): string {
  if (!value) return ''
  try {
    const doc = JSON.parse(value)
    if (doc?.type === 'doc' && Array.isArray(doc.content)) {
      const parts: string[] = []
      const walk = (nodes: any[]) => {
        for (const node of nodes) {
          if (node.type === 'text' && node.text) parts.push(node.text)
          if (Array.isArray(node.content)) walk(node.content)
        }
      }
      walk(doc.content)
      return parts.join(' ')
    }
  } catch {
    // not JSON — return as-is
  }
  return value
}

const PAGE_SIZE = 24

async function getPortfolios(category: string | null, page: number) {
  const where = { isVisible: true, ...(category ? { category } : {}) }
  try {
    const [portfolios, total, categories] = await Promise.all([
      prisma.portfolio.findMany({
        where,
        orderBy: { orderIndex: 'desc' },
        skip: (page - 1) * PAGE_SIZE,
        take: PAGE_SIZE,
      }),
      prisma.portfolio.count({ where }),
      prisma.portfolio.groupBy({
        by: ['category'],
        where: { isVisible: true, category: { not: null } },
        _count: true,
        orderBy: { _count: { category: 'desc' } },
      }),
    ])
    return { portfolios, total, categories: categories.map(c => c.category as string) }
  } catch {
    return { portfolios: [], total: 0, categories: [] }
  }
}

function worksHref(category: string | null, page = 1) {
  const params = new URLSearchParams()
  if (category) params.set('category', category)
  if (page > 1) params.set('page', String(page))
  const qs = params.toString()
  return qs ? `/works?${qs}` : '/works'
}

export const metadata = {
  title: 'Works — Hyperfantasy',
  description: 'Selected projects showcasing our expertise in design and development.',
}

export default async function WorksPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; page?: string }>
}) {
  const sp = await searchParams
  const category = sp.category || null
  const page = Math.max(1, parseInt(sp.page ?? '1', 10) || 1)
  const { portfolios, total, categories } = await getPortfolios(category, page)
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))
  if (page > totalPages) redirect(worksHref(category, totalPages))

  return (
    <div className="min-h-screen bg-white dark:bg-black text-slate-900 dark:text-white transition-colors">
      {/* Header */}
      <div className="border-b border-slate-200 dark:border-white/10">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-16">
          <h1 className="text-5xl md:text-6xl font-bold mb-4">Our Work</h1>
          <p className="text-xl text-slate-600 dark:text-white/60">
            Selected projects showcasing our expertise in design and development
          </p>
        </div>
      </div>

      {/* Portfolio Grid */}
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-16">
        {/* Category filter */}
        {categories.length > 1 && (
          <nav aria-label="Filter by category" className="mb-10 -mx-6 px-6 overflow-x-auto">
            <div className="flex gap-2 w-max">
              {[null, ...categories].map(cat => {
                const active = cat === category
                return (
                  <Link
                    key={cat ?? 'all'}
                    href={worksHref(cat)}
                    aria-current={active ? 'page' : undefined}
                    className={`text-sm px-4 py-2 rounded-full border transition whitespace-nowrap ${
                      active
                        ? 'bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-black dark:border-white'
                        : 'border-slate-200 text-slate-600 hover:border-slate-400 dark:border-white/15 dark:text-white/60 dark:hover:border-white/40'
                    }`}
                  >
                    {cat ?? 'All'}
                  </Link>
                )
              })}
            </div>
          </nav>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {portfolios.map((portfolio: any) => (
            <Link
              key={portfolio.id}
              href={`/works/${portfolio.id}`}
              className="group block"
              aria-label={portfolio.title}
            >
              <div className="overflow-hidden rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 transition hover:border-slate-300 dark:hover:border-white/20">
                {/* Image */}
                <div className="aspect-[16/10] overflow-hidden bg-slate-100 dark:bg-white/5">
                  {portfolio.imageUrl ? (
                    <Image
                      src={portfolio.imageUrl}
                      alt=""
                      width={600}
                      height={400}
                      className="object-cover w-full h-full transition group-hover:scale-105"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <span className="text-slate-300 dark:text-white/20 text-sm">No image</span>
                    </div>
                  )}
                </div>
                
                {/* Content */}
                <div className="p-6">
                  {/* Category */}
                  {portfolio.category && (
                    <span className="text-xs text-slate-500 dark:text-white/40 uppercase tracking-wider">
                      {portfolio.category}
                    </span>
                  )}
                  
                  {/* Title */}
                  <h2 className="mt-2 text-xl font-semibold group-hover:text-slate-600 dark:group-hover:text-white/60 transition">
                    {portfolio.title}
                  </h2>
                  
                  {/* Description */}
                  <p className="mt-2 text-sm text-slate-600 dark:text-white/60 line-clamp-2">
                    {extractPlainText(portfolio.description)}
                  </p>
                  
                  {/* Tags */}
                  {portfolio.tags && portfolio.tags.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {portfolio.tags.map((tag: string) => (
                        <span 
                          key={tag}
                          className="text-xs px-2 py-1 bg-slate-200 dark:bg-white/10 rounded"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <nav aria-label="Pagination" className="mt-16 flex items-center justify-between gap-4 text-sm">
            {page > 1 ? (
              <Link href={worksHref(category, page - 1)} rel="prev" className="px-4 py-2 rounded-lg border border-slate-200 dark:border-white/15 hover:border-slate-400 dark:hover:border-white/40 transition">
                ← Previous
              </Link>
            ) : <span />}
            <span className="text-slate-500 dark:text-white/40 tabular-nums">
              Page {page} of {totalPages}
            </span>
            {page < totalPages ? (
              <Link href={worksHref(category, page + 1)} rel="next" className="px-4 py-2 rounded-lg border border-slate-200 dark:border-white/15 hover:border-slate-400 dark:hover:border-white/40 transition">
                Next →
              </Link>
            ) : <span />}
          </nav>
        )}

        {/* Empty state */}
        {portfolios.length === 0 && (
          <div className="text-center py-16">
            <p className="text-slate-500 dark:text-white/40">No portfolios available yet.</p>
          </div>
        )}
      </div>
    </div>
  )
}
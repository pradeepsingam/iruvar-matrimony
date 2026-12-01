import { PublicHeader } from "@/components/public/header"
import { PublicFooter } from "@/components/public/footer"
import { getPublishedSuccessStoriesAction } from "@/actions/admin/success-stories"
import { PublicSuccessStoryCard } from "@/components/public/success-story-card"
import Link from "next/link"
import { Sparkles, Heart } from "lucide-react"

export const metadata = {
  title: "Success Stories | Iruvar Matrimony",
  description: "Read real stories of love, family harmony, and cultural connection from couples who found their life partner on Iruvar.",
}

export default async function SuccessStoriesPage() {
  const { data: stories = [] } = await getPublishedSuccessStoriesAction()

  return (
    <div className="min-h-screen bg-[var(--color-background)]">
      <PublicHeader />
      
      <main className="pt-36 pb-24 px-6 lg:px-12 max-w-5xl mx-auto space-y-12">
        {/* Header Section */}
        <div className="text-center space-y-4 max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-50 text-[var(--color-primary)] text-xs font-semibold uppercase tracking-wider border border-red-100">
            <Sparkles className="w-3.5 h-3.5 text-[var(--color-secondary-gold)]" />
            Celebrations of Love & Heritage
          </div>
          <h1 className="text-4xl lg:text-5xl font-serif font-extrabold text-[var(--color-primary)]">
            Iruvar Success Stories
          </h1>
          <p className="text-base lg:text-lg text-[var(--color-muted-text)] leading-relaxed">
            Every union begins with a trusted conversation. Read the authentic journeys of couples who found mutual respect, family blessings, and lifelong companionship with us.
          </p>
        </div>

        {/* Stories Grid */}
        {stories.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
            {stories.map((story) => (
              <PublicSuccessStoryCard key={story.id} story={story} />
            ))}
          </div>
        ) : (
          <div className="bg-[var(--color-surface)] p-12 border border-[var(--color-border)] rounded-2xl text-center space-y-4 max-w-md mx-auto">
            <Heart className="w-12 h-12 text-[var(--color-secondary-gold)] mx-auto opacity-70" />
            <h3 className="text-xl font-serif font-bold text-[var(--color-primary-text)]">
              Stories in the Making
            </h3>
            <p className="text-sm text-[var(--color-muted-text)]">
              New couples are connecting daily on Iruvar. Check back soon as our newest celebrations of union are published.
            </p>
          </div>
        )}

        {/* Call to action section */}
        <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl p-8 md:p-12 text-center space-y-6 shadow-xs max-w-3xl mx-auto">
          <div className="w-12 h-12 bg-red-50 text-[var(--color-primary)] rounded-full flex items-center justify-center mx-auto">
            <Sparkles className="w-6 h-6 text-[var(--color-secondary-gold)]" />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl md:text-3xl font-serif font-bold text-[var(--color-primary)]">
              Are you ready to write your own story?
            </h2>
            <p className="text-sm md:text-base text-[var(--color-muted-text)] max-w-lg mx-auto">
              Join thousands of verified members who value cultural roots, genuine compatibility, and family trust.
            </p>
          </div>
          <div>
            <Link
              href="/register"
              className="inline-flex items-center justify-center h-11 px-8 rounded-full bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-dark)] text-sm font-semibold shadow-sm transition-colors"
            >
              Start Your Journey Today &rarr;
            </Link>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  )
}

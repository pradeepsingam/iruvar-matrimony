import { publicPageMetadata } from "@/lib/seo";

import { T } from "@/components/i18n/language-provider";
import { PublicHeader } from "@/components/public/header"
import { PublicFooter } from "@/components/public/footer"
import { getPublishedSuccessStoriesAction } from "@/actions/admin/success-stories"
import { PublicSuccessStoryCard } from "@/components/public/success-story-card"
import Link from "next/link"
import { Sparkles, Heart } from "lucide-react"



export const metadata = publicPageMetadata("/success-stories", "Success Stories", "Read published stories shared by Iruvar couples and learn about our Sri Lankan Tamil matrimony community.");

export default async function SuccessStoriesPage() {
  const { data: stories = [] } = await getPublishedSuccessStoriesAction()

  return (
    <div className="min-h-screen bg-[var(--color-background)]">
      <PublicHeader />
      
      <main className="pt-36 pb-24 px-6 lg:px-12 max-w-5xl mx-auto space-y-12">
        {/* Header Section */}
        <div className="text-center space-y-4 max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-50 text-[var(--color-primary)] text-xs font-semibold uppercase tracking-wider border border-red-100">
            <Sparkles className="w-3.5 h-3.5 text-[var(--color-secondary-gold)]" /><T>{"Celebrations of Love & Heritage"}</T></div>
          <h1 className="text-4xl lg:text-5xl font-serif font-extrabold text-[var(--color-primary)]"><T>{"Iruvar Success Stories"}</T></h1>
          <p className="text-base lg:text-lg text-[var(--color-muted-text)] leading-relaxed"><T>{"Read stories shared by couples who met through Iruvar. We publish each story with the couple’s permission."}</T></p>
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
            <h3 className="text-xl font-serif font-bold text-[var(--color-primary-text)]"><T>{"Stories in the Making"}</T></h3>
            <p className="text-sm text-[var(--color-muted-text)]"><T>{"There are no published success stories yet. Stories shared with the couples’ permission will appear here."}</T></p>
          </div>
        )}

        {/* Call to action section */}
        <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl p-8 md:p-12 text-center space-y-6 shadow-xs max-w-3xl mx-auto">
          <div className="w-12 h-12 bg-red-50 text-[var(--color-primary)] rounded-full flex items-center justify-center mx-auto">
            <Sparkles className="w-6 h-6 text-[var(--color-secondary-gold)]" />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl md:text-3xl font-serif font-bold text-[var(--color-primary)]"><T>{"Are you ready to write your own story?"}</T></h2>
            <p className="text-sm md:text-base text-[var(--color-muted-text)] max-w-lg mx-auto"><T>{"Create a profile to meet Sri Lankan Tamils seeking a life partner in Sri Lanka and overseas."}</T></p>
          </div>
          <div>
            <Link
              href="/register"
              className="inline-flex items-center justify-center h-11 px-8 rounded-full bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-dark)] text-sm font-semibold shadow-sm transition-colors"
            ><T>{"Start Your Journey Today →"}</T></Link>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  )
}

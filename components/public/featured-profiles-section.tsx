"use client";

import { T, useTranslation } from "@/components/i18n/language-provider";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import type { HomepageMemberProfile } from "@/actions/homepage-profiles";
import { FeaturedMemberCard } from "@/components/public/featured-member-card";
import styles from "./featured-profiles.module.css";

export function FeaturedProfilesSection({
  initialProfiles,
  pageSize = 4,
}: {
  initialProfiles: HomepageMemberProfile[];
  pageSize?: number;
}) {
  const { t } = useTranslation();
  const [currentPage, setCurrentPage] = useState(1);
  const profiles = initialProfiles || [];
  const totalPages = Math.max(1, Math.ceil(profiles.length / pageSize));
  const validPage = Math.min(Math.max(1, currentPage), totalPages);
  const startIndex = (validPage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, profiles.length);
  const currentProfiles = profiles.slice(startIndex, endIndex);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    document.getElementById("featured-profiles-heading")?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
      block: "start",
    });
  };
  if (profiles.length === 0) return null;

  return (
    <section
      className={styles.section}
      aria-labelledby="featured-profiles-heading"
    >
      <div className={styles.inner}>
        <div data-reveal className={styles.heading}>
          <div>
            <h2 id="featured-profiles-heading"><T>{"Featured profiles"}</T></h2>
          </div>
          <p><T>{"Register to view full profiles and express interest."}</T></p>
        </div>
        <div className={styles.grid}>
          {currentProfiles.map((profile) => (
            <FeaturedMemberCard key={profile.id} profile={profile} />
          ))}
        </div>
        {totalPages > 1 && (
          <div className={styles.pagination}>
            <p aria-live="polite">{t("Showing {start}–{end} of {total} featured members", { start: startIndex + 1, end: endIndex, total: profiles.length })}</p>
            <nav aria-label={t("Featured profiles pagination")}>
              <button
                type="button"
                aria-label={t("Previous page")}
                disabled={validPage <= 1}
                onClick={() => handlePageChange(validPage - 1)}
              >
                <ChevronLeft size={17} />
              </button>
              {Array.from({ length: totalPages }, (_, index) => (
                <button
                  type="button"
                  key={index}
                  aria-label={t("Page {number}", { number: index + 1 })}
                  aria-current={index + 1 === validPage ? "page" : undefined}
                  onClick={() => handlePageChange(index + 1)}
                >
                  {index + 1}
                </button>
              ))}
              <button
                type="button"
                aria-label={t("Next page")}
                disabled={validPage >= totalPages}
                onClick={() => handlePageChange(validPage + 1)}
              >
                <ChevronRight size={17} />
              </button>
            </nav>
          </div>
        )}
        <div className={styles.invitation}>
          <p><T>{"Full profiles are available to registered members."}</T></p>
          <Link href="/register"><T>{"Create a profile "}</T><ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}

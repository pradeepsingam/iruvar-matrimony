"use client";

import { T, useTranslation } from "@/components/i18n/language-provider";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Briefcase, Info, MapPin, ShieldCheck } from "lucide-react";
import { isDemoProfile } from "@/lib/demo-profiles";
import type { HomepageMemberProfile } from "@/actions/homepage-profiles";
import styles from "./featured-profiles.module.css";

export function FeaturedMemberCard({
  profile,
}: {
  profile: HomepageMemberProfile;
}) {
  const { t } = useTranslation();
  const [imageFailed, setImageFailed] = useState(false);
  const demo = isDemoProfile(profile.public_id);
  const displayName = profile.first_name
    ? `${profile.first_name}${profile.last_name && !demo ? ` ${profile.last_name.charAt(0)}.` : ""}`
    : profile.public_id;
  const totalInches = profile.height_cm
    ? Math.round(profile.height_cm / 2.54)
    : null;
  const height = totalInches
    ? `${profile.height_cm} cm (${Math.floor(totalInches / 12)}′ ${totalInches % 12}″)`
    : null;
  const details = [profile.age ? t("{age} years", { age: profile.age }) : null, height]
    .filter(Boolean)
    .join(" · ");
  return (
    <article className={styles.card}>
      <div className={styles.photo}>
        {profile.photo_url && !imageFailed ? (
          <img
            src={profile.photo_url}
            alt={displayName}
            onError={() => setImageFailed(true)}
            loading="lazy"
          />
        ) : (
          <div
            className={styles.monogram}
            aria-label={t("Photo not available for {name}", { name: displayName })}
          >
            {profile.first_name?.charAt(0) || "I"}
          </div>
        )}
      </div>
      <div className={styles.cardBody}>
        <div className={styles.metadata}>
          <span>
            {demo ? (
              <>
                <Info size={13} aria-hidden="true" /><T>{" Demo profile"}</T>
              </>
            ) : (
              <>
                <ShieldCheck size={13} aria-hidden="true" /><T>{" Verified"}</T>
              </>
            )}
          </span>
          <span>{profile.public_id}</span>
        </div>
        <h3>{displayName}</h3>
        {details && <p className={styles.details}>{details}</p>}
        <div className={styles.profileDetails}>
          {profile.location && (
            <p>
              <MapPin size={14} aria-hidden="true" />
              <span>{profile.location}</span>
            </p>
          )}
          {profile.occupation && (
            <p>
              <Briefcase size={14} aria-hidden="true" />
              <span>{profile.occupation}</span>
            </p>
          )}
          {(profile.religion || profile.community) && (
            <p>
              {[profile.religion, profile.community]
                .filter(Boolean)
                .join(" · ")}
            </p>
          )}
          {profile.bio && <p className={styles.bio}>{profile.bio}</p>}
        </div>
        <Link
          href={`/register?redirect=/member/search/${profile.public_id}`}
          className={styles.profileLink}
        ><T>{"View profile & connect "}</T><ArrowRight size={15} aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}

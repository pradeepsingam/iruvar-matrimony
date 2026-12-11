import { publicPageMetadata, SITE_DESCRIPTION, websiteStructuredData } from "@/lib/seo";

import { T } from "@/components/i18n/language-provider";
import Link from "next/link";
import { ArrowDown, ArrowUpRight, Globe2, LockKeyhole, Plus, ShieldCheck } from "lucide-react";
import { createAdminClient } from "@/lib/supabase/admin";
import { getSiteSettings } from "@/lib/settings";
import { getHomepageFeaturedProfiles } from "@/actions/homepage-profiles";
import { FeaturedProfilesSection } from "@/components/public/featured-profiles-section";
import { PublicMobileMenu } from "@/components/public/mobile-menu";
import { HeroAuthForm } from "@/components/forms/hero-auth-form";
import styles from "./home.module.css";
import { LanguageSwitch } from "@/components/i18n/language-switch";
import { HomeMotion, MotionToggle } from "@/components/public/home-motion";
import { BrassLamp, Kolam, Toranam } from "@/components/public/wedding-ornaments";

const navigation = [
  { href: "/about", label: "About" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/success-stories", label: "Success stories" },
  { href: "/contact", label: "Contact" },
];
const steps = [
  {
    number: "1",
    title: "Complete your profile",
    description:
      "Verify your email, then add your personal details, family background, photos, and partner preferences.",
  },
  {
    number: "2",
    title: "Submit your documents",
    description:
      "Our team reviews your identity documents and profile before it becomes visible to other members.",
  },
  {
    number: "3",
    title: "Browse and express interest",
    description:
      "Browse member profiles and express interest. Our team helps arrange contact when you’re ready to proceed.",
  },
];
const questions = [
  {
    question: "Who is Iruvar for?",
    answer:
      "Sri Lankan Tamils seeking a life partner, in Sri Lanka or overseas.",
  },
  {
    question: "Can I create a profile for a family member?",
    answer:
      "Yes. Select your relationship when you register. Complete the profile with the person’s knowledge and consent.",
  },
  {
    question: "How are profiles verified?",
    answer:
      "Members submit identity documents for manual review. The team checks these alongside the profile before approving it.",
  },
  {
    question: "Will other members see my contact details?",
    answer:
      "Your phone number, email, and address are hidden from other members. Contact is arranged through our team after an interest is expressed.",
  },
];

export const metadata = publicPageMetadata("/", "Sri Lankan Tamil Matrimony", SITE_DESCRIPTION);

export default async function HomePage() {
  const isConnected = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
    process.env.SUPABASE_SERVICE_ROLE_KEY,
  );
  const [settings, featuredProfiles] = await Promise.all([
    getSiteSettings(),
    getHomepageFeaturedProfiles(),
  ]);
  const supabase = isConnected ? createAdminClient() : null;
  const counts = supabase
    ? await Promise.all([
        supabase
          .from("profiles")
          .select("id", { count: "exact", head: true })
          .eq("verification_status", "verified")
          .eq("account_status", "active"),
        supabase.from("interests").select("id", { count: "exact", head: true }),
      ])
    : [];
  const activeMembers = counts[0]?.count ?? 0;
  const interestsExchanged = counts[1]?.count ?? 0;

  return (
    <HomeMotion className={styles.home}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteStructuredData).replace(/</g, "\\u003c") }}
      />
      <a href="#main-content" className={styles.skipLink}><T>{"Skip to content"}</T></a>
      <header className={styles.header}>
        {settings.announcement_enabled && settings.announcement_text && (
          <div role="status" className={styles.announcement}>
            {settings.announcement_text}
          </div>
        )}
        <div className={styles.headerInner}>
          <Link href="/" aria-label="Iruvar home" className={styles.logo}>
            <img
              src="/iruvar-logo-horizontal.png"
              width="450"
              height="150"
              alt="Iruvar"
            />
          </Link>
          <nav aria-label="Main navigation" className={styles.navigation}>
            {navigation.map((link) => (
              <Link key={link.href} href={link.href}>
                <T>{link.label}</T>
              </Link>
            ))}
          </nav>
          <div className={styles.headerActions}>
            <LanguageSwitch />
            <a href="/login" className={styles.login}><T>{"Member login"}</T></a>
            <a href="#begin" className={styles.headerCta}><T>{"Register"}</T></a>
            <PublicMobileMenu className="lg:hidden" links={navigation} />
          </div>
        </div>
      </header>
      <main id="main-content" tabIndex={-1}>
        <div className={styles.heroBackdrop}>
        <section className={styles.hero} aria-labelledby="hero-title">
          <Kolam className={styles.heroKolam} />
          <div className={styles.heroCopy}>
            <p data-entrance className={styles.heroLocation}><span aria-hidden="true" /><T>{"Sri Lanka & overseas"}</T></p>
            <h1 data-entrance id="hero-title"><T>{"Tamil matrimony"}</T>{" "}<br /><T>{"for Sri Lankans."}</T></h1>
            <p data-entrance className={styles.heroDescription}><T>{"Meet Sri Lankan Tamils in Sri Lanka and overseas. Create a profile, tell us what you’re looking for, and browse members after verification."}</T></p>
            <div data-entrance className={styles.heroActions}>
              <a href="#begin" className={styles.primaryButton}><T>{"Create a profile"}</T><ArrowUpRight size={18} aria-hidden="true" /></a>
              <a href="#how-it-works" className={styles.textLink}><T>{"How it works"}</T><ArrowDown size={16} aria-hidden="true" /></a>
            </div>
            {(activeMembers > 0 || interestsExchanged > 0) && (
              <div className={styles.liveCounts}>
                {activeMembers > 0 && (
                  <p>
                    {activeMembers.toLocaleString("en-US")}<T>{" verified active members"}</T></p>
                )}
                {interestsExchanged > 0 && (
                  <p>
                    {interestsExchanged.toLocaleString("en-US")}<T>{" interests exchanged"}</T></p>
                )}
              </div>
            )}
          </div>
          <div data-entrance className={styles.portrait}>
            <Toranam className={styles.portraitToranam} />
            <div className={styles.photoFrame}>
              <img
                src="/mainImage.webp"
                alt="A couple in traditional Tamil wedding attire"
                width="1140"
                height="1400"
                fetchPriority="high"
                className={styles.couple}
              />
            </div>
            <BrassLamp className={styles.lampLeft} />
            <BrassLamp className={styles.lampRight} />
            <div className={styles.portraitFooter}>
              <p className={styles.photoCaption}><span aria-hidden="true">இருவர்</span><T>{"Two people. One life together."}</T></p>
              <MotionToggle className={styles.motionToggle} />
            </div>
          </div>
        </section>
        </div>
        <div className={styles.reassurance}>
          <ul>
            <li><ShieldCheck size={23} strokeWidth={1.5} aria-hidden="true" /><T>{"Profiles reviewed by our team"}</T></li>
            <li><LockKeyhole size={23} strokeWidth={1.5} aria-hidden="true" /><T>{"Your contact details stay private"}</T></li>
            <li><Globe2 size={23} strokeWidth={1.5} aria-hidden="true" /><T>{"For Sri Lankan Tamils worldwide"}</T></li>
          </ul>
        </div>
        <FeaturedProfilesSection
          initialProfiles={featuredProfiles}
          pageSize={4}
        />
        <section
          id="begin"
          className={`${styles.section} ${styles.registration}`}
          aria-labelledby="begin-title"
        >
          <div data-reveal className={styles.registrationCopy}>
            <Kolam className={styles.registrationKolam} />
            <h2 id="begin-title"><T>{"Register with Iruvar"}</T></h2>
            <p><T>{"You can register for yourself or help a family member set up a profile. You’ll complete the profile after verifying your email."}</T></p>
            <p className={styles.registrationHelp}><T>{"Need help? "}</T><Link href="/contact"><T>{"Contact us"}</T></Link>.
            </p>
          </div>
          <div className={styles.registrationForm}>
            {!isConnected && (
              <p role="status" className={styles.setupNotice}><T>{"Registration and member login are not available yet."}</T></p>
            )}
            {!settings.registrations_open && (
              <p role="status" className={styles.setupNotice}>
                {settings.registrations_closed_message}
              </p>
            )}
            <HeroAuthForm
              defaultTab={settings.registrations_open ? "register" : "login"}
              idPrefix="homepage"
              disabled={!isConnected}
              registrationsOpen={settings.registrations_open}
            />
            <p className={styles.formLegal}><T>{"By registering, you agree to our"}</T>{" "}
              <Link href="/terms"><T>{"Terms of Service"}</T></Link><T>{" and"}</T>{" "}
              <Link href="/privacy"><T>{"Privacy Policy"}</T></Link>.
            </p>
          </div>
        </section>
        <section
          id="how-it-works"
          className={`${styles.section} ${styles.journey}`}
          aria-labelledby="journey-title"
        >
          <div data-reveal className={styles.journeyHeading}>
            <h2 id="journey-title"><T>{"How it works"}</T></h2>
            <Kolam className={styles.journeyKolam} />
          </div>
          <ol className={styles.steps}>
            {steps.map((step) => (
              <li data-reveal key={step.number}>
                <span className={styles.stepNumber}>0{step.number}</span>
                <div>
                  <h3><T>{step.title}</T></h3>
                  <p><T>{step.description}</T></p>
                </div>
              </li>
            ))}
          </ol>
        </section>
        <section
          className={`${styles.section} ${styles.faq}`}
          aria-labelledby="faq-title"
        >
          <div data-reveal>
            <h2 id="faq-title"><T>{"Questions"}</T></h2>
            <Link href="/contact" className={styles.textLink}><T>{"Contact us"}</T></Link>
          </div>
          <div className={styles.questions}>
            {questions.map((item) => (
              <details key={item.question}>
                <summary>
                  <T>{item.question}</T>
                  <Plus size={18} aria-hidden="true" />
                </summary>
                <p><T>{item.answer}</T></p>
              </details>
            ))}
          </div>
        </section>
      </main>
      <footer className={styles.footer}>
        <div className={styles.footerMain}>
          <Link
            href="/"
            aria-label="Iruvar home"
            className={styles.footerBrand}
          >
            <img
              src="/iruvar-logo-horizontal.png"
              width="450"
              height="150"
              alt="Iruvar"
            />
          </Link>
          <div className={styles.footerLinks}>
            <div>
              <h2>Iruvar</h2>
              <Link href="/about"><T>{"About us"}</T></Link>
              <Link href="/success-stories"><T>{"Success stories"}</T></Link>
              <a href="#how-it-works"><T>{"How it works"}</T></a>
              <Link href="/register"><T>{"Create a profile"}</T></Link>
            </div>
            <div>
              <h2><T>{"Help"}</T></h2>
              <Link href="/contact"><T>{"Contact us"}</T></Link>
              <a href="/login"><T>{"Member login"}</T></a>
              <Link href="/privacy"><T>{"Privacy policy"}</T></Link>
              <Link href="/terms"><T>{"Terms of service"}</T></Link>
            </div>
          </div>
        </div>
        <div className={styles.footerBottom}>
          <p>© {new Date().getFullYear()}<T>{" Iruvar. All rights reserved."}</T></p>
          <p><T>{"Developed by"}</T>{" "}
            <a
              href="https://www.assistia.lk"
              target="_blank"
              rel="noopener noreferrer"
            >
              Assistia
            </a>
          </p>
        </div>
      </footer>
    </HomeMotion>
  );
}

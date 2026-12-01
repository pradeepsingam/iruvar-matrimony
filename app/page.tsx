import Link from "next/link";
import { Plus } from "lucide-react";
import { createAdminClient } from "@/lib/supabase/admin";
import { getSiteSettings } from "@/lib/settings";
import { getHomepageFeaturedProfiles } from "@/actions/homepage-profiles";
import { FeaturedProfilesSection } from "@/components/public/featured-profiles-section";
import { PublicMobileMenu } from "@/components/public/mobile-menu";
import { HeroAuthForm } from "@/components/forms/hero-auth-form";
import styles from "./home.module.css";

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
    <div className={styles.home}>
      <a href="#main-content" className={styles.skipLink}>
        Skip to content
      </a>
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
                {link.label}
              </Link>
            ))}
          </nav>
          <div className={styles.headerActions}>
            <Link href="/login" className={styles.login}>
              Member login
            </Link>
            <a href="#begin" className={styles.headerCta}>
              Register
            </a>
            <PublicMobileMenu className="lg:hidden" links={navigation} />
          </div>
        </div>
      </header>
      <main id="main-content" tabIndex={-1}>
        <section className={styles.hero} aria-labelledby="hero-title">
          <div className={styles.heroCopy}>
            <h1 id="hero-title">
              Tamil matrimony
              <br />
              for Sri Lankans.
            </h1>
            <p className={styles.heroDescription}>
              Meet Sri Lankan Tamils in Sri Lanka and overseas. Create a
              profile, tell us what you’re looking for, and browse members after
              verification.
            </p>
            <div className={styles.heroActions}>
              <a href="#begin" className={styles.primaryButton}>
                Register
              </a>
              <a href="#how-it-works" className={styles.textLink}>
                How it works
              </a>
            </div>
            {(activeMembers > 0 || interestsExchanged > 0) && (
              <div className={styles.liveCounts}>
                {activeMembers > 0 && (
                  <p>
                    {activeMembers.toLocaleString("en-US")} verified active
                    members
                  </p>
                )}
                {interestsExchanged > 0 && (
                  <p>
                    {interestsExchanged.toLocaleString("en-US")} interests
                    exchanged
                  </p>
                )}
              </div>
            )}
          </div>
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
        </section>
        <FeaturedProfilesSection
          initialProfiles={featuredProfiles}
          pageSize={4}
        />
        <section
          id="begin"
          className={`${styles.section} ${styles.registration}`}
          aria-labelledby="begin-title"
        >
          <div className={styles.registrationCopy}>
            <h2 id="begin-title">Register with Iruvar</h2>
            <p>
              You can register for yourself or help a family member set up a
              profile. You’ll complete the profile after verifying your email.
            </p>
            <p className={styles.registrationHelp}>
              Need help? <Link href="/contact">Contact us</Link>.
            </p>
          </div>
          <div className={styles.registrationForm}>
            {!isConnected && (
              <p role="status" className={styles.setupNotice}>
                Registration and member login are not available yet.
              </p>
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
            <p className={styles.formLegal}>
              By registering, you agree to our{" "}
              <Link href="/terms">Terms of Service</Link> and{" "}
              <Link href="/privacy">Privacy Policy</Link>.
            </p>
          </div>
        </section>
        <section
          id="how-it-works"
          className={`${styles.section} ${styles.journey}`}
          aria-labelledby="journey-title"
        >
          <h2 id="journey-title">How it works</h2>
          <ol className={styles.steps}>
            {steps.map((step) => (
              <li key={step.number}>
                <span className={styles.stepNumber}>{step.number}.</span>
                <div>
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
        <section
          className={`${styles.section} ${styles.faq}`}
          aria-labelledby="faq-title"
        >
          <div>
            <h2 id="faq-title">Questions</h2>
            <Link href="/contact" className={styles.textLink}>
              Contact us
            </Link>
          </div>
          <div className={styles.questions}>
            {questions.map((item) => (
              <details key={item.question}>
                <summary>
                  {item.question}
                  <Plus size={18} aria-hidden="true" />
                </summary>
                <p>{item.answer}</p>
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
              <Link href="/about">About us</Link>
              <Link href="/success-stories">Success stories</Link>
              <a href="#how-it-works">How it works</a>
              <Link href="/register">Create a profile</Link>
            </div>
            <div>
              <h2>Help</h2>
              <Link href="/contact">Contact us</Link>
              <Link href="/login">Member login</Link>
              <Link href="/privacy">Privacy policy</Link>
              <Link href="/terms">Terms of service</Link>
            </div>
          </div>
        </div>
        <div className={styles.footerBottom}>
          <p>© {new Date().getFullYear()} Iruvar. All rights reserved.</p>
          <p>
            Developed by{" "}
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
    </div>
  );
}

"use client";

import { T, useTranslation } from "@/components/i18n/language-provider";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { registerAction, loginAction } from "@/actions/auth";
import styles from "./hero-auth-form.module.css";

interface HeroAuthFormProps {
  defaultTab?: "register" | "login";
  idPrefix?: string;
  disabled?: boolean;
  registrationsOpen?: boolean;
}

export function HeroAuthForm({
  defaultTab = "login",
  idPrefix = "hero",
  disabled = false,
  registrationsOpen = true,
}: HeroAuthFormProps = {}) {
  const { t } = useTranslation();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"register" | "login">(defaultTab);

  // Register state
  const [profileFor, setProfileFor] = useState<string>("Self");
  const [gender, setGender] = useState<string>("Male");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [showRegPassword, setShowRegPassword] = useState(false);

  // Login state
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  // Feedback & Loading
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Auto-sync gender based on relation selection
  const handleProfileForChange = (value: string) => {
    setProfileFor(value);
    if (value === "Son" || value === "Brother") {
      setGender("Male");
    } else if (value === "Daughter" || value === "Sister") {
      setGender("Female");
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (disabled || !registrationsOpen) return;
    setError(null);

    if (regPassword.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    setIsLoading(true);

    try {
      const formData = new FormData();
      formData.append("email", regEmail.trim());
      formData.append("password", regPassword);
      formData.append("profile_created_for", profileFor);
      formData.append("gender", gender);

      const result = await registerAction(formData);

      if (result.error) {
        setError(result.error);
        setIsLoading(false);
      } else {
        const url = new URL("/verify-email", window.location.origin);
        url.searchParams.set("email", regEmail.trim());
        router.push(url.toString());
      }
    } catch (err: any) {
      setError(
        err?.message || "An unexpected error occurred. Please try again.",
      );
      setIsLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (disabled) return;
    setError(null);
    setIsLoading(true);

    try {
      const formData = new FormData();
      formData.append("email", loginEmail.trim());
      formData.append("password", loginPassword);

      const result = await loginAction(formData);

      if (result.error) {
        setError(result.error);
        setIsLoading(false);
      } else {
        window.location.href = result.isAdmin
          ? "/admin/dashboard"
          : "/onboarding";
      }
    } catch (err: any) {
      setError(
        err?.message || "Failed to sign in. Please verify your credentials.",
      );
      setIsLoading(false);
    }
  };

  return (
    <div className={styles.panel}>
      <div className={styles.switcher} aria-label={t("Account access")}>
        <button
          type="button"
          aria-pressed={activeTab === "register"}
          disabled={!registrationsOpen || isLoading}
          onClick={() => {
            setActiveTab("register");
            setError(null);
          }}
        ><T>{"Create a profile"}</T></button>
        <button
          type="button"
          aria-pressed={activeTab === "login"}
          disabled={isLoading}
          onClick={() => {
            setActiveTab("login");
            setError(null);
          }}
        ><T>{"Member login"}</T></button>
      </div>
      {error && (
        <div role="alert" className={styles.error}>
          <AlertCircle size={17} aria-hidden="true" />
          <p>{t(error)}</p>
        </div>
      )}
      <form
        onSubmit={activeTab === "register" ? handleRegister : handleLogin}
        aria-busy={isLoading}
      >
        <div className={styles.formHeading}>
          <h3>
            {activeTab === "register" ? t("Create your account") : t("Sign in")}
          </h3>
          <p>
            {activeTab === "register"
              ? t("Registration is free.")
              : t("Use your registered email address.")}
          </p>
        </div>
        <fieldset
          disabled={
            disabled ||
            isLoading ||
            (activeTab === "register" && !registrationsOpen)
          }
          className={styles.fields}
        >
          <legend className="sr-only">
            {activeTab === "register"
              ? t("Registration details")
              : t("Login details")}
          </legend>
          {activeTab === "register" && (
            <div className={styles.profileRow}>
              <div className={styles.field}>
                <label htmlFor={`${idPrefix}-profile-for`}><T>{"This profile is for"}</T></label>
                <select
                  id={`${idPrefix}-profile-for`}
                  name="profile_created_for"
                  value={profileFor}
                  onChange={(e) => handleProfileForChange(e.target.value)}
                >
                  <option value="Self"><T>{"Myself"}</T></option>
                  <option value="Son"><T>{"My son"}</T></option>
                  <option value="Daughter"><T>{"My daughter"}</T></option>
                  <option value="Brother"><T>{"My brother"}</T></option>
                  <option value="Sister"><T>{"My sister"}</T></option>
                  <option value="Relative"><T>{"Relative / friend"}</T></option>
                </select>
              </div>
              <fieldset className={styles.gender}>
                <legend><T>{"Gender"}</T></legend>
                <div>
                  {["Male", "Female"].map((option) => (
                    <button
                      key={option}
                      type="button"
                      aria-pressed={gender === option}
                      onClick={() => setGender(option)}
                    >
                      {t(option)}
                    </button>
                  ))}
                </div>
              </fieldset>
            </div>
          )}
          <div className={styles.field}>
            <label htmlFor={`${idPrefix}-${activeTab}-email`}><T>{"Email address"}</T></label>
            <div className={styles.inputWrap}>
              <Mail size={17} aria-hidden="true" />
              <input
                id={`${idPrefix}-${activeTab}-email`}
                name="email"
                type="email"
                autoComplete="email"
                required
                value={activeTab === "register" ? regEmail : loginEmail}
                onChange={(e) =>
                  activeTab === "register"
                    ? setRegEmail(e.target.value)
                    : setLoginEmail(e.target.value)
                }
                placeholder="you@example.com"
              />
            </div>
          </div>
          <div className={styles.field}>
            <div className={styles.passwordLabel}>
              <label htmlFor={`${idPrefix}-${activeTab}-password`}>
                {activeTab === "register" ? t("Create a password") : t("Password")}
              </label>
              {activeTab === "login" && (
                <Link href="/forgot-password"><T>{"Forgot password?"}</T></Link>
              )}
            </div>
            <div className={styles.inputWrap}>
              <Lock size={17} aria-hidden="true" />
              <input
                id={`${idPrefix}-${activeTab}-password`}
                name="password"
                type={
                  (
                    activeTab === "register"
                      ? showRegPassword
                      : showLoginPassword
                  )
                    ? "text"
                    : "password"
                }
                autoComplete={
                  activeTab === "register" ? "new-password" : "current-password"
                }
                required
                minLength={activeTab === "register" ? 8 : undefined}
                value={activeTab === "register" ? regPassword : loginPassword}
                onChange={(e) =>
                  activeTab === "register"
                    ? setRegPassword(e.target.value)
                    : setLoginPassword(e.target.value)
                }
                placeholder={
                  activeTab === "register"
                    ? t("At least 8 characters")
                    : t("Your password")
                }
                className={styles.passwordInput}
              />
              <button
                type="button"
                aria-label={t((activeTab === "register" ? showRegPassword : showLoginPassword) ? "Hide password" : "Show password")}
                aria-pressed={
                  activeTab === "register" ? showRegPassword : showLoginPassword
                }
                onClick={() =>
                  activeTab === "register"
                    ? setShowRegPassword(!showRegPassword)
                    : setShowLoginPassword(!showLoginPassword)
                }
                className={styles.eye}
              >
                {(
                  activeTab === "register" ? showRegPassword : showLoginPassword
                ) ? (
                  <EyeOff size={17} />
                ) : (
                  <Eye size={17} />
                )}
              </button>
            </div>
          </div>
          <button type="submit" className={styles.submit}>
            {isLoading ? (
              <>
                <Loader2
                  size={17}
                  className={styles.spinner}
                  aria-hidden="true"
                />
                {activeTab === "register"
                  ? t("Creating your account…")
                  : t("Signing in…")}
              </>
            ) : (
              <>
                {activeTab === "register" ? t("Create account") : t("Sign in")}
                <ArrowRight size={17} aria-hidden="true" />
              </>
            )}
          </button>
        </fieldset>
      </form>
    </div>
  );
}

import Link from "next/link";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-[var(--color-border)] bg-[var(--color-surface)] py-4 px-8 flex justify-center sm:justify-start">
        <Link href="/">
          <img src="/iruvar-logo-horizontal.png" alt="Iruvar" className="w-48 h-auto object-contain" />
        </Link>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="border-t border-[var(--color-border)] py-6 flex flex-col items-center justify-center gap-2 text-sm text-[var(--color-muted-text)]">
        <img src="/iruvar-logo-horizontal.png" alt="Iruvar" className="w-48 h-auto object-contain" />
        <p>© {new Date().getFullYear()} Iruvar. All rights reserved.</p>
      </footer>
    </div>
  );
}

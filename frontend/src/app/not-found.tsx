import Link from "next/link";

export default function NotFound() {
  return (
    <main className="min-h-screen bg-warm-white dark:bg-[#1a1816] flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <p className="font-display text-[10rem] leading-none text-terracotta">
          404
        </p>
        <h1 className="font-display text-3xl text-charcoal dark:text-[#e8e4de] mt-4">
          This page has left the queue
        </h1>
        <p className="font-ui text-charcoal-light dark:text-[#b0a99f] mt-3 leading-relaxed">
          The page you are looking for does not exist or may have been moved.
        </p>
        <Link
          href="/"
          className="inline-block mt-8 px-8 py-3 bg-charcoal text-warm-white font-ui font-medium text-sm rounded-[var(--radius-sm)] hover:bg-terracotta transition-colors duration-200"
        >
          Back to home
        </Link>
      </div>
    </main>
  );
}

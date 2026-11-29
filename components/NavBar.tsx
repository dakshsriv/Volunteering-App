import Link from "next/link";

export default function NavBar() {
  return (
    <nav className="border-b border-sky-100 bg-white/80 px-4 py-4 backdrop-blur sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-3 sm:flex-row sm:justify-between">
        <Link href="/" className="text-lg font-semibold tracking-tight text-slate-900">
          40hours
        </Link>
        <ul className="flex w-full items-center justify-between gap-1 rounded-full border border-sky-100 bg-sky-50/80 p-1 sm:w-auto sm:justify-start sm:gap-2">
          <li>
            <Link
              href="/"
              className="block rounded-full px-3 py-2 text-sm sm:px-4 font-medium text-slate-700 transition hover:bg-white hover:text-sky-700"
            >
              Home
            </Link>
          </li>
          <li>
            <Link
              href="/opportunities"
              className="block rounded-full px-3 py-2 text-sm sm:px-4 font-medium text-slate-700 transition hover:bg-white hover:text-sky-700"
            >
              Opportunities
            </Link>
          </li>
          <li>
            <Link
              href="/preferences"
              className="block rounded-full px-3 py-2 text-sm sm:px-4 font-medium text-slate-700 transition hover:bg-white hover:text-sky-700"
            >
              Preferences
            </Link>
          </li>
        </ul>
      </div>
    </nav>
  );
}
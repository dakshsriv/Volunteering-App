import type { Metadata } from "next";
import { TeamDevicePanel } from "@/components/TeamDevicePanel";

export const metadata: Metadata = {
  title: "Team devices | 40hours",
  robots: { index: false, follow: false },
};

export default function TeamPage() {
  return (
    <div className="flex flex-1 justify-center px-4 py-10 sm:px-6 lg:px-8">
      <main className="w-full max-w-3xl space-y-8">
        <header>
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-sky-600">
            Team only
          </p>
          <h1 className="mt-2 text-3xl font-semibold text-slate-900">
            Leave this browser out of apply stats
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-7 text-slate-600">
            Do this once in every browser you use, on every device.
          </p>
        </header>

        <TeamDevicePanel />
      </main>
    </div>
  );
}

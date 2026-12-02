import { FiAlertTriangle } from "react-icons/fi";

interface ExternalLinkNoticeProps {
  compact?: boolean;
}

export function ExternalLinkNotice({ compact = false }: ExternalLinkNoticeProps) {
  if (compact) {
    return (
      <p
        role="note"
        className="mt-3 flex items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-semibold leading-5 text-amber-900"
      >
        <FiAlertTriangle className="mt-0.5 shrink-0" aria-hidden="true" />
        <span>
          Opens an external site, not run by the HDSB. Be cautious about any
          personal information you enter.
        </span>
      </p>
    );
  }

  return (
    <div
      role="note"
      className="flex items-start gap-3 rounded-2xl border border-l-4 border-amber-300 border-l-amber-500 bg-amber-50 p-4 text-amber-900"
    >
      <FiAlertTriangle className="mt-0.5 shrink-0 text-xl" aria-hidden="true" />
      <div className="space-y-1">
        <p className="font-semibold">You&apos;re about to leave 40hours</p>
        <p className="text-sm leading-6">
          Apply opens an external website that is not run by the HDSB. Be
          cautious about any personal information you enter.
        </p>
      </div>
    </div>
  );
}

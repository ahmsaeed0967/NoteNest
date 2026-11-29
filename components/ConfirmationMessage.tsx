
interface ConfirmationMessageProps {
  message: string;
}

export default function ConfirmationMessage({
  message,
}: ConfirmationMessageProps) {

  return (
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
    >
      {message && (
        <div className="flex items-center gap-3 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-700">

          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-5 w-5 shrink-0"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="10" />
            <path d="m9 12 2 2 4-4" />
          </svg>

          <span>{message}</span>
        </div>
      )}
    </div>
  );
}
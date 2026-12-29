'use client';

export default function ErrorPage({ retry }: { retry: () => void }) {
  return (
    <div className="flex flex-col items-center gap-y-6 px-4 pt-24 text-center">
      <h1 className="font-heading text-3xl font-medium">Something went wrong.</h1>
      <button
        onClick={() => retry()}
        className="rounded-control bg-button hover:bg-button-hover text-on-button font-semibold transition-colors cursor-pointer px-6 py-2 text-sm"
      >
        Try again
      </button>
    </div>
  )
}

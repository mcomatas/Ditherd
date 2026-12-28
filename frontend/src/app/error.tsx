'use client';

export default function ErrorPage({ retry }: { retry: () => void }) {
  return (
    <div className="flex flex-col items-center gap-y-6 pt-10 text-center">
      <h1 className="font-bold text-3xl">Something went wrong.</h1>
      <button
        onClick={() => retry()}
        className="bg-primary hover:bg-primary-dark rounded-lg px-4 py-2 cursor-pointer transition-all"
      >
        Try again
      </button>
    </div>
  )
}

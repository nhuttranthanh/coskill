"use client";

export interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorPage({ reset }: ErrorPageProps) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4">
      <h1 className="text-xl font-semibold">Đã có lỗi xảy ra</h1>
      <button type="button" onClick={reset} className="rounded-md border px-4 py-2">
        Thử lại
      </button>
    </main>
  );
}

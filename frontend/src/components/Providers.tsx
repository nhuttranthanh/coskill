"use client";

import { MutationCache, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { toast } from "sonner";
import { getApiErrorMessage } from "@/lib/api/getApiErrorMessage";

export interface ProvidersProps {
  children: ReactNode;
}

function createQueryClient() {
  return new QueryClient({
    // Lỗi khi ghi dữ liệu hiện toast; lỗi khi đọc do từng màn hình tự hiển thị.
    mutationCache: new MutationCache({
      onError: (error) => toast.error(getApiErrorMessage(error)),
    }),
    defaultOptions: {
      queries: { staleTime: 30_000, retry: 1 },
    },
  });
}

export function Providers({ children }: ProvidersProps) {
  const [queryClient] = useState(createQueryClient);

  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}

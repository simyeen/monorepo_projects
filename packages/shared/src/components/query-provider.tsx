"use client";

import { type QueryClientConfig, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { type ReactNode, useState } from "react";

import { createQueryClient } from "../api/query";

type Props = {
  children: ReactNode;
  config?: QueryClientConfig;
  showDevtools?: boolean;
};

/** React 앱의 클라이언트 경계에서 QueryClient를 한 번만 만들고 Provider로 주입한다. */
export function QueryProvider({ children, config, showDevtools }: Props) {
  const [client] = useState(() => createQueryClient(config));
  const enableDevtools = showDevtools ?? process.env.NODE_ENV === "development";

  return (
    <QueryClientProvider client={client}>
      {children}
      {enableDevtools ? (
        <ReactQueryDevtools initialIsOpen={false} buttonPosition="bottom-right" />
      ) : null}
    </QueryClientProvider>
  );
}

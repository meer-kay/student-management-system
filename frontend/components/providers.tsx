"use client";

import * as Toast from "@radix-ui/react-toast";
import * as Tooltip from "@radix-ui/react-tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createContext, useContext, useMemo, useState } from "react";

type ToastInput = {
  title: string;
  description?: string;
  variant?: "success" | "error";
};

type ToastItem = ToastInput & { id: number; variant: "success" | "error" };

const ToastContext = createContext<(toast: ToastInput) => void>(() => {
  throw new Error("useToast must be used inside Providers");
});

export function useToast() {
  return useContext(ToastContext);
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            retry: 1,
            refetchOnWindowFocus: false,
          },
        },
      }),
  );
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const notify = useMemo(
    () => (toast: ToastInput) => {
      const item: ToastItem = {
        id: Date.now() + Math.random(),
        title: toast.title,
        description: toast.description,
        variant: toast.variant ?? "success",
      };
      setToasts((current) => [...current, item].slice(-4));
    },
    [],
  );

  return (
    <QueryClientProvider client={queryClient}>
      <Tooltip.Provider delayDuration={350}>
        <ToastContext.Provider value={notify}>
          <Toast.Provider swipeDirection="right" duration={4200}>
            {children}
            {toasts.map((toast) => (
              <Toast.Root
                key={toast.id}
                className={`sd-toast is-${toast.variant}`}
                onOpenChange={(open) => {
                  if (!open) setToasts((current) => current.filter((item) => item.id !== toast.id));
                }}
              >
                <Toast.Title className="sd-toast-title">{toast.title}</Toast.Title>
                {toast.description ? (
                  <Toast.Description className="sd-toast-copy">{toast.description}</Toast.Description>
                ) : null}
                <Toast.Close className="sd-toast-close" aria-label="Dismiss notification">
                  Close
                </Toast.Close>
              </Toast.Root>
            ))}
            <Toast.Viewport className="sd-toast-viewport" />
          </Toast.Provider>
        </ToastContext.Provider>
      </Tooltip.Provider>
    </QueryClientProvider>
  );
}

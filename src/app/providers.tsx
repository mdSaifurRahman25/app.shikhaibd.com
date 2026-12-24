"use client";

import type { ReactNode } from "react";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "@/context/AuthContext";

export default function Providers({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      {children}
      <Toaster
        position="bottom-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: "#16181D",
            color: "#FFFFFF",
            border: "1px solid rgba(255,255,255,0.12)",
            borderRadius: "12px",
            fontSize: "13px",
            boxShadow: "0 12px 30px -10px rgba(22, 24, 29, 0.35)",
          },
          success: {
            iconTheme: { primary: "#22C55E", secondary: "#16181D" },
          },
          error: {
            iconTheme: { primary: "#F43F5E", secondary: "#16181D" },
          },
        }}
      />
    </AuthProvider>
  );
}

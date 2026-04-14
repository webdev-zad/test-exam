import React from "react";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-navy-50 via-white to-gold-50 p-4">
      <div className="w-full max-w-md">
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-navy-800 shadow-lg">
            <svg
              viewBox="0 0 64 64"
              className="h-12 w-12 text-gold-400"
              fill="currentColor"
            >
              <path d="M32 4L8 18v28l24 14 24-14V18L32 4zm0 4.5L50.5 20 32 31.5 13.5 20 32 8.5zM11 21.5l19 11v20l-19-11v-20zm42 0v20l-19 11v-20l19-11z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-navy-800">
            Barangay Management System
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Empowering local governance through technology
          </p>
        </div>
        {children}
      </div>
    </div>
  );
}

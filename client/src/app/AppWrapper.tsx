"use client";

import { useLoadUserQuery } from "@/redux/features/auth/authApi";
import SessionGuard from "@/components/auth/SessionGuard";
import SplashScreen from "@/components/layout/SplashScreen";
import StampFilter from "@/components/ledger/StampFilter";

export function AppWrapper({ children }: { children: React.ReactNode }) {
  // Fires /me on first load - if a valid session cookie exists, this
  // populates the auth slice so the header shows the logged-in state.
  useLoadUserQuery(undefined);
  return (
    <>
      <SplashScreen />
      <StampFilter />
      {children}
      <SessionGuard />
    </>
  );
}

import { createContext, useContext, type ReactNode } from "react";
import type { ClubBranding } from "@/lib/club-config";
import { DEFAULT_BRANDING } from "@/lib/club-config";

interface BrandingContextValue {
  branding: ClubBranding;
  clubName: string;
  clubDomain: string;
}

const BrandingContext = createContext<BrandingContextValue>({
  branding: DEFAULT_BRANDING,
  clubName: "VELVET/NOIR",
  clubDomain: "velvetnoir.club",
});

export function useBranding() {
  return useContext(BrandingContext);
}

export function BrandingProvider({
  branding,
  clubName,
  clubDomain,
  children,
}: {
  branding: ClubBranding;
  clubName: string;
  clubDomain: string;
  children: ReactNode;
}) {
  return (
    <BrandingContext.Provider value={{ branding, clubName, clubDomain }}>
      {children}
    </BrandingContext.Provider>
  );
}

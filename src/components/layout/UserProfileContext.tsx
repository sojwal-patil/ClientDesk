"use client";

import * as React from "react";
import type { UserProfile } from "@/types/crm";
import { clientdeskService } from "@/lib/services/clientdeskService";

interface UserProfileContextValue {
  profile: UserProfile | null;
  refreshProfile: () => Promise<void>;
  setProfile: React.Dispatch<React.SetStateAction<UserProfile | null>>;
}

const UserProfileContext = React.createContext<UserProfileContextValue | undefined>(
  undefined
);

export function UserProfileProvider({
  initialProfile = null,
  children,
}: {
  initialProfile?: UserProfile | null;
  children: React.ReactNode;
}) {
  const [profile, setProfile] = React.useState<UserProfile | null>(initialProfile);

  const refreshProfile = React.useCallback(async () => {
    try {
      const loaded = await clientdeskService.getUserProfile();
      setProfile(loaded);
    } catch {
      // Handled by API 401 redirect or Settings error banner
    }
  }, []);

  React.useEffect(() => {
    if (!initialProfile) {
      void refreshProfile();
    }
  }, [initialProfile, refreshProfile]);

  return (
    <UserProfileContext.Provider value={{ profile, refreshProfile, setProfile }}>
      {children}
    </UserProfileContext.Provider>
  );
}

export function useUserProfile() {
  const ctx = React.useContext(UserProfileContext);
  if (!ctx) {
    throw new Error("useUserProfile must be used inside UserProfileProvider");
  }
  return ctx;
}

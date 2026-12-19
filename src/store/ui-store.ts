import { create } from "zustand";

/** Public-site UI state. */
interface UIState {
  mobileNavOpen: boolean;
  activeSection: string;
  setMobileNav: (open: boolean) => void;
  toggleMobileNav: () => void;
  setActiveSection: (id: string) => void;
}

export const useUIStore = create<UIState>()((set) => ({
  mobileNavOpen: false,
  activeSection: "home",
  setMobileNav: (open) => set({ mobileNavOpen: open }),
  toggleMobileNav: () => set((s) => ({ mobileNavOpen: !s.mobileNavOpen })),
  setActiveSection: (id) => set({ activeSection: id }),
}));

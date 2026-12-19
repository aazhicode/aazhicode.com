import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

/** Admin panel UI state. `collapsed` is remembered between visits. */
interface AdminState {
  collapsed: boolean;
  mobileOpen: boolean;
  unread: number;
  toggleCollapsed: () => void;
  setMobileOpen: (open: boolean) => void;
  setUnread: (n: number) => void;
  adjustUnread: (delta: number) => void;
}

export const useAdminStore = create<AdminState>()(
  persist(
    (set) => ({
      collapsed: false,
      mobileOpen: false,
      unread: 0,
      toggleCollapsed: () => set((s) => ({ collapsed: !s.collapsed })),
      setMobileOpen: (open) => set({ mobileOpen: open }),
      setUnread: (n) => set({ unread: n }),
      adjustUnread: (delta) => set((s) => ({ unread: Math.max(0, s.unread + delta) })),
    }),
    {
      name: "aazhi-admin",
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ collapsed: s.collapsed }),
    },
  ),
);

// src/stores/wishlistStore.ts
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import api from '@/lib/api';
import type { Workspace } from '@/types';

interface WishlistState {
    items: Workspace[];        // local cache of wishlist items
    ids: Set<string>;          // fast O(1) lookup
}

interface WishlistActions {
    addItem: (workspace: Workspace) => void;
    removeItem: (workspaceId: string) => void;
    setItems: (workspaces: Workspace[]) => void;
    isWishlisted: (workspaceId: string) => boolean;
}

type WishlistStore = WishlistState & WishlistActions;

// Zustand can't persist Set natively — we store ids as string[]
interface PersistedShape {
    items: Workspace[];
    _ids: string[];
}

const useWishlistStore = create<WishlistStore>()(
    persist(
        (set, get) => ({
            items: [],
            ids: new Set<string>(),

            addItem: (workspace) =>
                set((state) => ({
                    items: [workspace, ...state.items.filter((i) => i.id !== workspace.id)],
                    ids: new Set([...state.ids, workspace.id]),
                })),

            removeItem: (workspaceId) =>
                set((state) => {
                    const newIds = new Set(state.ids);
                    newIds.delete(workspaceId);
                    return {
                        items: state.items.filter((i) => i.id !== workspaceId),
                        ids: newIds,
                    };
                }),

            setItems: (workspaces) =>
                set({
                    items: workspaces,
                    ids: new Set(workspaces.map((w) => w.id)),
                }),

            isWishlisted: (workspaceId) => get().ids.has(workspaceId),
        }),
        {
            name: 'spacehive_wishlist',
            storage: createJSONStorage(() => localStorage),
            // Serialize Set → array for localStorage
            partialize: (state): PersistedShape => ({
                items: state.items,
                _ids: [...state.ids],
            }),
            // Deserialize array → Set on rehydrate
            merge: (persisted, current) => {
                const p = persisted as PersistedShape;
                return {
                    ...current,
                    items: p.items ?? [],
                    ids: new Set(p._ids ?? []),
                };
            },
        }
    )
);

export default useWishlistStore;
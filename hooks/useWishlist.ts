// src/hooks/useWishlist.ts
import { useState } from 'react';
import useWishlistStore from '@/stores/wishlistStore';
import type { Workspace } from '@/types';

export function useWishlist() {
    const store = useWishlistStore();
    const [isLoading, setIsLoading] = useState(false);

    const toggle = (workspace: Workspace) => {
        setIsLoading(true);
        if (store.isWishlisted(workspace.id)) {
            store.removeItem(workspace.id);
        } else {
            store.addItem(workspace);
        }
        setIsLoading(false);
    };

    return { 
        items: store.items,
        wishlist: store.items,
        isWishlisted: store.isWishlisted, 
        toggle, 
        isLoading 
    };
}
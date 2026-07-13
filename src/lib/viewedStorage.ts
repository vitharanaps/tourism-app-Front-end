const VIEWED_KEY = 'tour_app_viewed_items';
const MAX_ITEMS = 12;

export type ViewedItem = {
  id: string | number;
  type: 'listing' | 'tour';
  title?: string;
  image?: string;
  price?: number;
  currency?: string;
  city?: string;
  viewedAt: number;
};

export function addViewedItem(item: Omit<ViewedItem, 'viewedAt'>): void {
  try {
    const raw = typeof window !== 'undefined' ? localStorage.getItem(VIEWED_KEY) : null;
    const items: ViewedItem[] = raw ? JSON.parse(raw) : [];
    const newItem: ViewedItem = { ...item, viewedAt: Date.now() };
    const filtered = items.filter((i) => !(i.id === item.id && i.type === item.type));
    const updated = [newItem, ...filtered].slice(0, MAX_ITEMS);
    localStorage.setItem(VIEWED_KEY, JSON.stringify(updated));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('viewedItemsUpdated'));
    }
  } catch (e) {
    console.warn('[viewedStorage] Failed to save:', e);
  }
}

export function getViewedItems(): ViewedItem[] {
  try {
    const raw = typeof window !== 'undefined' ? localStorage.getItem(VIEWED_KEY) : null;
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function setViewedItems(items: ViewedItem[]): void {
  try {
    localStorage.setItem(VIEWED_KEY, JSON.stringify(items));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('viewedItemsUpdated'));
    }
  } catch (e) {
    console.warn('[viewedStorage] Failed to save setViewedItems:', e);
  }
}


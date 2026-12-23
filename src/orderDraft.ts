import type { OrderType } from "./types";

// The customer's unfinished order. sessionStorage survives a refresh
// and is cleared automatically when the tab is closed.
const KEY = "menumate-order-draft";

export type OrderDraft = {
  orderType?: OrderType;
  tableNumber?: string;
  customerName?: string;
  quantities?: Record<number, number>;
  showReview?: boolean;
  dessertId?: number | null;
};

export function loadDraft(): OrderDraft {
  try {
    return JSON.parse(sessionStorage.getItem(KEY) || "{}") || {};
  } catch {
    return {};
  }
}

// Only replaces the fields you pass in; the rest stay as they were.
export function saveDraft(changes: OrderDraft) {
  sessionStorage.setItem(KEY, JSON.stringify({ ...loadDraft(), ...changes }));
}

export function clearDraft() {
  sessionStorage.removeItem(KEY);
}

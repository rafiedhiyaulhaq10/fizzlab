import { create } from "zustand";
import { persist } from "zustand/middleware";
import { BUILD_PRICES, FLAVORS, FLAVOR_MAP, FREE_SHIPPING, SHIPPING_FEE, type FlavorId } from "./data";

export interface CartItem {
  key: string;
  kind: "can" | "pack" | "club";
  name: string;
  detail: string;
  unit: number;
  qty: number;
  flavor?: FlavorId;
  mix?: Record<FlavorId, number>;
}

export type Mix = Record<FlavorId, number>;
export const emptyMix = (): Mix => ({ orange: 0, blueberry: 0, lime: 0, guava: 0 });

export interface Order {
  id: string;
  name: string;
  total: number;
  count: number;
}

interface State {
  flavorId: FlavorId;
  menuOpen: boolean;
  cartOpen: boolean;
  checkout: null | "form" | "done";
  order: Order | null;
  items: CartItem[];
  sound: boolean;
  reduceMotion: boolean;
  burst: number;
  pt: { target: string; nonce: number };
  lastMsg: string;
  // builder
  size: 6 | 12;
  mix: Mix;
  subscribe: boolean;

  setFlavor: (id: FlavorId) => void;
  setMenu: (v: boolean) => void;
  setCart: (v: boolean) => void;
  setCheckout: (v: State["checkout"]) => void;
  toggleSound: () => void;
  toggleReduce: () => void;
  fizz: () => void;
  navigate: (target: string) => void;

  addCan: (flavor: FlavorId, qty?: number) => void;
  addItem: (item: Omit<CartItem, "qty">, qty?: number) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  placeOrder: (name: string, total: number) => void;

  setSize: (s: 6 | 12) => void;
  incMix: (f: FlavorId) => void;
  decMix: (f: FlavorId) => void;
  surprise: () => void;
  resetMix: () => void;
  setSubscribe: (v: boolean) => void;
  addBuiltPack: () => boolean;
}

const prefersReduced =
  typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

const mixTotal = (m: Mix) => m.orange + m.blueberry + m.lime + m.guava;

export const useStore = create<State>()(
  persist(
    (set, get) => ({
      flavorId: "orange",
      menuOpen: false,
      cartOpen: false,
      checkout: null,
      order: null,
      items: [],
      sound: false,
      reduceMotion: !!prefersReduced,
      burst: 0,
      pt: { target: "", nonce: 0 },
      lastMsg: "",
      size: 6,
      mix: emptyMix(),
      subscribe: false,

      setFlavor: (id) => set((s) => (s.flavorId === id ? s : { flavorId: id, burst: s.burst + 1 })),
      setMenu: (v) => set({ menuOpen: v }),
      setCart: (v) => set({ cartOpen: v }),
      setCheckout: (v) => set({ checkout: v }),
      toggleSound: () => set((s) => ({ sound: !s.sound })),
      toggleReduce: () => set((s) => ({ reduceMotion: !s.reduceMotion })),
      fizz: () => set((s) => ({ burst: s.burst + 1 })),
      navigate: (target) => set((s) => ({ pt: { target, nonce: s.pt.nonce + 1 } })),

      addCan: (flavor, qty = 1) => {
        const f = FLAVOR_MAP[flavor];
        get().addItem(
          { key: `can-${flavor}`, kind: "can", name: f.name, detail: "330 ml can", unit: f.price, flavor },
          qty
        );
      },
      addItem: (item, qty = 1) =>
        set((s) => {
          const exists = s.items.find((i) => i.key === item.key);
          const items = exists
            ? s.items.map((i) => (i.key === item.key ? { ...i, qty: Math.min(i.qty + qty, 99) } : i))
            : [...s.items, { ...item, qty }];
          return { items, burst: s.burst + 1, lastMsg: `${item.name} added to cart` };
        }),
      setQty: (key, qty) =>
        set((s) => ({
          items: qty <= 0 ? s.items.filter((i) => i.key !== key) : s.items.map((i) => (i.key === key ? { ...i, qty: Math.min(qty, 99) } : i)),
          lastMsg: "Cart updated",
        })),
      remove: (key) => set((s) => ({ items: s.items.filter((i) => i.key !== key), lastMsg: "Item removed from cart" })),
      placeOrder: (name, total) =>
        set((s) => ({
          order: {
            id: "FZ-" + Math.random().toString(36).slice(2, 7).toUpperCase(),
            name,
            total,
            count: s.items.reduce((a, i) => a + i.qty * (i.kind === "can" ? 1 : Number(i.detail.match(/\d+/)?.[0] ?? 6)), 0),
          },
          items: [],
          checkout: "done",
          burst: s.burst + 3,
        })),

      setSize: (size) =>
        set((s) => {
          // trim mix if it exceeds the new capacity
          const mix = { ...s.mix };
          let over = mixTotal(mix) - size;
          for (const f of [...FLAVORS].reverse()) {
            while (over > 0 && mix[f.id] > 0) {
              mix[f.id]--;
              over--;
            }
          }
          return { size, mix };
        }),
      incMix: (f) => set((s) => (mixTotal(s.mix) >= s.size ? s : { mix: { ...s.mix, [f]: s.mix[f] + 1 } })),
      decMix: (f) => set((s) => (s.mix[f] <= 0 ? s : { mix: { ...s.mix, [f]: s.mix[f] - 1 } })),
      surprise: () =>
        set((s) => {
          const mix = emptyMix();
          for (let i = 0; i < s.size; i++) mix[FLAVORS[Math.floor(Math.random() * 4)].id]++;
          return { mix, burst: s.burst + 1 };
        }),
      resetMix: () => set({ mix: emptyMix() }),
      setSubscribe: (subscribe) => set({ subscribe }),
      addBuiltPack: () => {
        const s = get();
        if (mixTotal(s.mix) !== s.size) return false;
        const price = s.subscribe ? BUILD_PRICES[s.size].subscribe : BUILD_PRICES[s.size].oneTime;
        const detail =
          `${s.size} cans · ` +
          FLAVORS.filter((f) => s.mix[f.id] > 0)
            .map((f) => `${s.mix[f.id]}× ${f.short}`)
            .join(", ") +
          (s.subscribe ? " · monthly" : "");
        const key = `pack-${s.size}-${FLAVORS.map((f) => s.mix[f.id]).join("")}-${s.subscribe ? "s" : "o"}`;
        get().addItem(
          { key, kind: s.subscribe ? "club" : "pack", name: `${s.size}-Pack Custom${s.subscribe ? " (Subscribe)" : ""}`, detail, unit: price, mix: { ...s.mix } },
          1
        );
        set({ mix: emptyMix() });
        return true;
      },
    }),
    {
      name: "fizzlab-cart-v1",
      partialize: (s) => ({ items: s.items, sound: s.sound, flavorId: s.flavorId }),
    }
  )
);

export const cartCount = (items: CartItem[]) => items.reduce((a, i) => a + i.qty, 0);
export const cartSubtotal = (items: CartItem[]) => items.reduce((a, i) => a + i.qty * i.unit, 0);
export const shippingFor = (sub: number) => (sub === 0 || sub >= FREE_SHIPPING ? 0 : SHIPPING_FEE);

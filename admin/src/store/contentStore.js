import { create } from "zustand";
import { adminRequest, useAuthStore } from "./authStore.js";

const initial = { items: [], loaded: false, loading: false, saving: false, loadError: "" };

function createContentStore(listPath, { type, listMethod = "GET" }) {
  // Ignore responses from a previous session, including uploads that finish after sign-out.
  let session = 0;
  const useContent = create((set, get) => {
    async function load(force = false) {
      const { loading, saving, loaded } = get();
      // A successful empty list is also cached until a write, manual refresh or logout.
      if (loading || saving || (loaded && !force)) return;
      const current = session;
      set({ loading: true, loadError: "" });
      try {
        const items = await adminRequest(listPath, { method: listMethod });
        if (!Array.isArray(items) || items.some(item => !item?._id)) {
          throw new Error("The server returned an invalid list.");
        }
        if (session === current) {
          items.sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
          set({ items, loaded: true });
        }
      } catch (error) {
        if (session === current) set({ loaded: false, loadError: error.message });
      } finally {
        if (session === current) set({ loading: false });
      }
    }

    async function mutate(method, id, body) {
      if (get().saving || get().loading) return;
      const current = session;
      const action = { POST: "add", PATCH: "update", DELETE: "delete" }[method];
      const path = `/${action}-${type}${id ? "/" + encodeURIComponent(id) : ""}`;
      set({ saving: true });
      try {
        await adminRequest(path, { method, body });
        if (session !== current) return;
        set({ loaded: false });
      } finally {
        if (session === current) set({ saving: false });
      }
      await load();
    }

    const list = {
      ...initial,
      load: () => load(),
      refresh: () => load(true),
    };
    if (!type) return list;
    return {
      ...list,
      save: (data, id) => mutate(id ? "PATCH" : "POST", id, data),
      remove: id => mutate("DELETE", id),
    };
  });

  useAuthStore.subscribe((state, previous) => {
    if (previous.status === "authenticated" && state.status !== previous.status) {
      session++;
      useContent.setState(initial);
    }
  });
  return useContent;
}

export const useBlogStore = createContentStore("/all-blog", { type: "blog" });
export const useResourceStore = createContentStore("/resources/all-blog", { type: "report" });
export const useSubscriberStore = createContentStore("/get-all-subscriber", { listMethod: "GET" });
export const useDonorStore = createContentStore("/get-all-doner", { listMethod: "GET" });

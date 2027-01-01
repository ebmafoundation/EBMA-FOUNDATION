import { create } from "zustand";
import { request } from "./api.js";

export const useAuthStore = create((set, get) => ({
  status: "checking",
  busy: false,
  error: "",

  async checkSession() {
    if (get().busy) return;
    set({ busy: true, status: "checking", error: "" });
    try {
      await request("/session");
      set({ status: "authenticated" });
    } catch (error) {
      if (error.status === 401) set({ status: "anonymous" });
      else set({ status: "unavailable", error: error.message });
    } finally {
      set({ busy: false });
    }
  },

  async login(email, password) {
    if (get().busy) return;
    set({ busy: true, error: "" });
    try {
      await request("/login", { method: "POST", body: { email: email.trim(), password } });
      // Confirm the browser accepted the HTTP-only cookie before showing admin data.
      await request("/session");
      set({ status: "authenticated" });
    } catch (error) {
      set({ error: error.message });
    } finally {
      set({ busy: false });
    }
  },

  async logout() {
    if (get().busy) return;
    set({ busy: true, error: "" });
    try {
      await request("/logout", { method: "POST" });
      set({ status: "anonymous" });
    } catch (error) {
      set({ error: error.message });
    } finally {
      set({ busy: false });
    }
  },
}));

export async function adminRequest(path, options) {
  try {
    return await request(path, options);
  } catch (error) {
    if (error.status === 401) {
      useAuthStore.setState({ status: "anonymous", error: "Your session expired. Sign in again." });
    }
    throw error;
  }
}

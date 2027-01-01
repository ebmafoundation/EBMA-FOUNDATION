import { create } from "zustand";

const apiOrigin = import.meta.env?.VITE_API_URL?.trim().replace(/\/$/, "") || "";
const userUrl = `${apiOrigin}/api/v1/user`;

async function getList(endpoint) {
    const response = await fetch(`${userUrl}/${endpoint}`, {
        method: "GET",
        signal: AbortSignal.timeout(30000),
    });
    if (!response.ok) throw new Error("The server could not load this list. Please try again.");
    const result = await response.json();
    const fields = endpoint === "all-blog" ? ["blogTitel", "blogContent"] : ["reportText"];
    if (!result?.success || !Array.isArray(result.data) ||
        !result.data.every(item => item?._id && fields.every(field => typeof item[field] === "string"))) {
        throw new Error("We received an unexpected response. Please try again.");
    }
    return result.data;
}

export const useStore = create((set, get) => {
    // Share in-flight requests across mounts. An empty array is a successful, cached result.
    function listLoader(endpoint, dataKey, loadingKey, errorKey) {
        let request;
        return () => {
            const cached = get()[dataKey];
            if (cached !== null) return Promise.resolve(cached);
            if (request) return request;

            set({ [loadingKey]: true, [errorKey]: null });
            request = getList(endpoint)
                .then((data) => {
                    set({ [dataKey]: data, [loadingKey]: false });
                    return data;
                })
                .catch((error) => {
                    const message = error.name === "TimeoutError"
                        ? "The request took too long. Please try again."
                        : error.name === "Error" ? error.message : "Check your connection and try again.";
                    set({ [errorKey]: message, [loadingKey]: false });
                    return null;
                })
                .finally(() => { request = null; });
            return request;
        };
    }

    return {
        blogs: null,
        reports: null,
        isLoadingBlogs: false,
        isLoadingReports: false,
        blogError: null,
        reportError: null,
        getAllBlog: listLoader("all-blog", "blogs", "isLoadingBlogs", "blogError"),
        getAllReport: listLoader("all-report", "reports", "isLoadingReports", "reportError"),
        isSubscribing: false,
        subscribeEbma: async ({ fullName, email }) => {
            if (get().isSubscribing) return;
            set({ isSubscribing: true });
            try {
                const query = new URLSearchParams({ fullName: fullName.trim(), email: email.trim() });
                const response = await fetch(`${userUrl}/add-subscribe?${query}`, {
                    method: "GET",
                    cache: "no-store",
                    signal: AbortSignal.timeout(30000),
                });
                const result = await response.json();
                if (response.status === 409 || (response.status === 400 && result?.message === "Allready Subscribe.")) {
                    return "already-subscribed";
                }
                if (!response.ok || result?.success !== true) {
                    return "error";
                }
                return "subscribed";
            } catch {
                return "error";
            } finally {
                set({ isSubscribing: false });
            }
        },
    };
});

export default useStore;

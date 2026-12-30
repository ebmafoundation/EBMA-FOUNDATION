import { create } from "zustand";

const apiOrigin = import.meta.env?.VITE_API_URL?.trim().replace(/\/$/, "") || "";
const paymentUrl = `${apiOrigin}/api/v1/payment`;

async function postPayment(endpoint, payload) {
    const response = await fetch(`${paymentUrl}/${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(30000),
    });
    const result = await response.json();
    if (!response.ok || !result.success) {
        throw new Error(result.message || "Payment request failed.");
    }
    return result;
}

export const usePaymentStore = create((set, get) => ({
    orderResponse: null,
    verificationResponse: null,
    isCreatingOrder: false,
    isVerifyingPayment: false,
    orderError: null,
    verificationError: null,

    createOrder: async ({ amount, fullName, email, phoneNo, panNumber }) => {
        if (get().isCreatingOrder) return;
        set({
            isCreatingOrder: true, orderResponse: null, orderError: null,
            verificationResponse: null, verificationError: null,
        });
        try {
            const orderResponse = await postPayment("createorder", {
                amount, fullName, email, phoneNo, panNumber
            });
            set({ orderResponse });
            return orderResponse;
        } catch (error) {
            set({ orderError: error.message });
            throw error;
        } finally {
            set({ isCreatingOrder: false });
        }
    },

    verifyPayment: async ({ razorpay_order_id, razorpay_payment_id, razorpay_signature }) => {
        if (get().isVerifyingPayment) return;
        set({ isVerifyingPayment: true, verificationResponse: null, verificationError: null });
        try {
            const verificationResponse = await postPayment("varifypayment", {
                razorpay_order_id, razorpay_payment_id, razorpay_signature,
            });
            set({ verificationResponse });
            return verificationResponse;
        } catch (error) {
            set({ verificationError: error.message });
            throw error;
        } finally {
            set({ isVerifyingPayment: false });
        }
    },
}));

export default usePaymentStore;


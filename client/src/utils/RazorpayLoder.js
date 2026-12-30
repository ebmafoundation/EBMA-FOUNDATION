const loadRazorpay = () => {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement("script");
    script.id = "razorpay-script";
    script.src = "https://checkout.razorpay.com/v1/checkout.js";

    const timeout = setTimeout(() => finish(false), 20000);
    function finish(loaded) {
      clearTimeout(timeout);
      script.onload = script.onerror = null;
      if (!loaded) script.remove();
      resolve(loaded);
    }
    script.onload = () => finish(typeof window.Razorpay === "function");
    script.onerror = () => finish(false);

    document.body.appendChild(script);
  });
};
export default loadRazorpay;

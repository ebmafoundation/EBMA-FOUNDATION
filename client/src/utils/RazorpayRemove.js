const removeRazorpay = () => {
  const script = document.getElementById("razorpay-script");

  if (script) {
    script.remove();
  }

  Reflect.deleteProperty(window, "Razorpay");
};
export default removeRazorpay;

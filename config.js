/*
  PUBLIC FRONTEND CONFIGURATION.
  Safe to publish: RAZORPAY_KEY_ID is a public key ID.
  NEVER put RAZORPAY_KEY_SECRET or webhook secret in this file.
*/
window.FRED_CONFIG = {
  API_BASE: "https://REPLACE-WITH-YOUR-WORKER.workers.dev",
  RAZORPAY_KEY_ID: "rzp_test_REPLACE_WITH_PUBLIC_KEY_ID",
  // For a project repository, use "/fred-digitals".
  // For YOUR-USERNAME.github.io repository, use "".
  BASE_PATH: "/fred-digitals",
  CONTACT_EMAIL: "REPLACE-WITH-YOUR-EMAIL"
};

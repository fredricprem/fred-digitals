const PRODUCTS = [
  { id: "ai-prompts-01", name: "AI Prompt Starter Pack", category: "AI & PRODUCTIVITY", description: "A practical starter collection of prompts for learning, planning and everyday productivity.", includes: ["Prompt examples for common tasks", "Beginner-friendly usage tips", "Editable prompt worksheet"], icon: "✳", tone: "violet" },
  { id: "windows-shortcuts-01", name: "Windows Shortcut Guide", category: "COMPUTER SHORTCUTS", description: "A quick-reference guide to keyboard shortcuts for everyday Windows workflows.", includes: ["Navigation and window controls", "File and folder shortcuts", "Browser and productivity shortcuts"], icon: "⌘", tone: "blue" },
  { id: "creator-kit-01", name: "Creator Caption & Content Kit", category: "CREATOR TOOLS", description: "A starter workbook for planning social posts, captions and short-form content.", includes: ["Caption frameworks", "Reel planning worksheet", "Simple weekly content planner"], icon: "✎", tone: "orange" },
  { id: "music-toolkit-01", name: "Musician Quick Reference Kit", category: "MUSIC & CREATIVITY", description: "A compact reference pack for music practice and performance preparation.", includes: ["Practice planner", "Performance checklist", "Music theory revision notes"], icon: "♫", tone: "green" }
];

const config = window.FRED_CONFIG || {};
const grid = document.getElementById("product-grid");
const notice = document.getElementById("notice");
document.getElementById("year").textContent = new Date().getFullYear();
document.getElementById("contact-link").href = `mailto:${config.CONTACT_EMAIL || "REPLACE-WITH-YOUR-EMAIL"}`;

function showNotice(message, error = false) {
  notice.textContent = message;
  notice.className = `notice show${error ? " error" : ""}`;
  window.setTimeout(() => notice.className = "notice", 4500);
}

function renderProducts() {
  grid.innerHTML = PRODUCTS.map((p, i) => `
    <article class="product-card">
      <div class="product-art ${p.tone}"><span class="product-number">0${i + 1}</span><span class="product-icon">${p.icon}</span><span class="art-word">FRED<br>TOOLS</span></div>
      <div class="product-info">
        <div class="eyebrow">${p.category}</div>
        <h3>${p.name}</h3>
        <p>${p.description}</p>
        <ul>${p.includes.map(x => `<li>${x}</li>`).join("")}</ul>
        <div class="buy-row"><div class="price">₹49 <small>one-time</small></div><button class="buy-button" data-product="${p.id}" type="button">Buy now <span>↗</span></button></div>
      </div>
    </article>`).join("");
  grid.querySelectorAll("[data-product]").forEach(btn => btn.addEventListener("click", () => buyProduct(btn.dataset.product, btn)));
}

async function buyProduct(productId, button) {
  const product = PRODUCTS.find(p => p.id === productId);
  if (!product) return;
  if (!config.API_BASE || config.API_BASE.includes("REPLACE") || !config.RAZORPAY_KEY_ID || config.RAZORPAY_KEY_ID.includes("REPLACE")) {
    showNotice("Store setup is incomplete. Please try again later.", true);
    return;
  }
  if (!window.Razorpay) {
    showNotice("Checkout did not load. Check your connection and try again.", true);
    return;
  }
  button.disabled = true;
  button.textContent = "Preparing…";
  try {
    const orderResponse = await fetch(`${config.API_BASE}/api/create-order`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId })
    });
    const order = await orderResponse.json();
    if (!orderResponse.ok) throw new Error(order.error || "Could not create order.");

    const checkout = new Razorpay({
      key: config.RAZORPAY_KEY_ID,
      amount: order.amount,
      currency: "INR",
      name: "FRED DIGITALS",
      description: product.name,
      order_id: order.orderId,
      theme: { color: "#56a6ff" },
      modal: { ondismiss: () => showNotice("Checkout closed. No download was issued.") },
      handler: async function (response) {
        try {
          const verifyResponse = await fetch(`${config.API_BASE}/api/verify-payment`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              orderId: order.orderId,
              paymentId: response.razorpay_payment_id,
              signature: response.razorpay_signature
            })
          });
          const result = await verifyResponse.json();
          if (!verifyResponse.ok || !result.downloadUrl) throw new Error(result.error || "Payment verification is pending.");
          const link = document.getElementById("download-link");
          link.href = result.downloadUrl;
          document.getElementById("download-message").textContent = `${product.name} is ready. This secure link expires in 7 days and allows up to 3 downloads.`;
          document.getElementById("download-modal").classList.remove("hidden");
        } catch (err) {
          showNotice(err.message || "Payment received, but verification is pending. Contact support with your Razorpay payment ID.", true);
        }
      }
    });
    checkout.on("payment.failed", response => showNotice(response.error?.description || "Payment failed. Please try again.", true));
    checkout.open();
  } catch (err) {
    showNotice(err.message || "Something went wrong. Please try again.", true);
  } finally {
    button.disabled = false;
    button.innerHTML = 'Buy now <span>↗</span>';
  }
}

document.getElementById("close-modal").addEventListener("click", () => document.getElementById("download-modal").classList.add("hidden"));
document.getElementById("download-modal").addEventListener("click", e => {
  if (e.target.id === "download-modal") e.currentTarget.classList.add("hidden");
});
renderProducts();

// VerdictPC website settings - edit these, nothing else needs to change.
window.RC = {
  version: "3.7",
  // installers (public releases). Empty = the buttons show "Coming soon".
  // Versioned links: the "latest" release stays on the old app until its users get the update.
  download: {
    windowsSetup: "https://github.com/zwehtet-dev0/rigcheck/releases/download/v3.7.0/VerdictPC-Setup.exe",
    windowsPortable: "https://github.com/zwehtet-dev0/rigcheck/releases/download/v3.7.0/VerdictPC-windows.exe",
    mac: "https://github.com/zwehtet-dev0/rigcheck/releases/download/v3.7.0/VerdictPC-mac.dmg",
  },
  // checkout links from Dodo Payments (live). Empty = the Buy buttons show "Coming soon".
  checkout: { personal: "", pro: "", technician: "", proMonthly: "", technicianMonthly: "" },
  supportEmail: "support@verdictpc.com",
  // Myanmar customers (mm/ page) - pay with KPay, key arrives by email after you approve
  mm: {
    orderApi: "",            // Google Apps Script web app URL (ends with /exec) - see shop-mm/README.md
    kpayName: "",            // KPay account name, e.g. "Your Name"
    kpayPhone: "",           // KPay phone number, e.g. "09 xxx xxx xxx"
    prices: { personal: 35000, pro: 90000, technician: 180000 },
  },
};

// fill links on the page; anything not set yet shows "Coming soon"
document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll("[data-dl]").forEach(a => {
    const u = RC.download[a.dataset.dl];
    if (u) a.href = u; else { a.removeAttribute("href"); a.classList.add("soon"); a.textContent = "Coming soon"; }
  });
  // buy buttons and prices follow the Monthly / Yearly switch (monthly is shown first; Personal is one payment)
  const buys = [...document.querySelectorAll("[data-buy]")].map(a => [a, a.dataset.buy, a.textContent]);
  const bill = period => {
    document.querySelectorAll("[data-m][data-y]").forEach(e => e.textContent = e.dataset[period]);
    document.querySelectorAll("[data-bill]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.bill === period)));
    buys.forEach(([a, plan, label]) => {
      const key = period === "m" && RC.checkout[plan + "Monthly"] !== undefined ? plan + "Monthly" : plan;
      const u = RC.checkout[key];
      a.classList.toggle("soon", !u);
      if (u) { a.href = u; a.textContent = label.startsWith("Coming") ? "Buy now" : label; a.title = ""; }
      else { a.href = "#download"; a.textContent = "Coming soon"; a.title = "Online checkout opens soon."; }
    });
  };
  document.querySelectorAll("[data-bill]").forEach(b => b.onclick = () => bill(b.dataset.bill));
  bill("m");
  document.querySelectorAll("[data-email]").forEach(a => {
    if (RC.supportEmail) { a.href = "mailto:" + RC.supportEmail; if (!a.textContent.trim()) a.textContent = RC.supportEmail; }
    else a.replaceWith(document.createTextNode(a.dataset.fallback || "the contact form"));
  });
  if (!Object.values(RC.checkout).some(Boolean))
    document.querySelectorAll("[data-buynote]").forEach(e => e.textContent = "Online checkout opens soon. Every Pro feature is free for 14 days in the app - no card needed.");
  // offer the right file for the visitor's computer
  const ua = navigator.userAgent, os = /Windows/i.test(ua) ? "windows" : /Mac OS X|Macintosh/i.test(ua) && !/iPhone|iPad/.test(ua) ? "mac" : null;
  const main = { windows: ["windowsSetup", "Download for Windows"], mac: ["mac", "Download for Mac"] }[os];
  document.querySelectorAll("[data-main-dl]").forEach(a => {
    if (main && RC.download[main[0]]) { a.href = RC.download[main[0]]; a.textContent = main[1]; }
    else a.href = "#download";
  });
  if (os) document.querySelectorAll(`[data-os="${os}"]`).forEach(c => c.classList.add("mine"));
  document.querySelectorAll("[data-ver]").forEach(e => e.textContent = RC.version);
  document.querySelectorAll("[data-year]").forEach(e => e.textContent = new Date().getFullYear());
});

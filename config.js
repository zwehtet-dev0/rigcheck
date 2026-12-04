// VerdictPC website settings - edit these, nothing else needs to change.
window.RC = {
  version: "4.2",
  // installers (public releases). Empty = the buttons show "Coming soon".
  // Versioned links: the "latest" release stays on the old app until its users get the update.
  download: {
    windowsSetup: "https://github.com/zwehtet-dev0/rigcheck/releases/download/v4.2.3/VerdictPC-Setup.exe",
    windowsPortable: "https://github.com/zwehtet-dev0/rigcheck/releases/download/v4.2.3/VerdictPC-windows.exe",
    mac: "https://github.com/zwehtet-dev0/rigcheck/releases/download/v4.2.3/VerdictPC-mac.dmg",
  },
  // checkout links from Dodo Payments (live). Empty = the Buy buttons show "Coming soon".
  checkout: { personal: "", pro: "https://checkout.dodopayments.com/buy/pdt_0NtMvuFOTiayUeklrCPRt?quantity=1", technician: "", proMonthly: "https://checkout.dodopayments.com/buy/pdt_0NtMvkck45N656XalXw9I?quantity=1", technicianMonthly: "" },
  supportEmail: "support@verdictpc.com",
  // visitor and download-click counts (goatcounter.com). The site code from https://<code>.goatcounter.com; empty = off.
  goatcounter: "verdictpc",
  // Myanmar customers (mm/ page) - pay with KPay, key arrives by email after you approve
  mm: {
    orderApi: "",            // Google Apps Script web app URL (ends with /exec) - see shop-mm/README.md
    kpayName: "",            // KPay account name, e.g. "Your Name"
    kpayPhone: "",           // KPay phone number, e.g. "09 xxx xxx xxx"
    prices: { pro1m: 9000, pro1y: 99000 },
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
  // checksums of the Windows files, from the update feed - shown only when it describes the same files as the buttons
  const sums = document.getElementById("sums");
  if (sums) fetch("latest.json", { cache: "no-cache" }).then(r => r.json()).then(feed => {
    const rows = [["windows_setup", "windowsSetup", "VerdictPC-Setup.exe"]]
      .filter(([f, d]) => feed.files[f] === RC.download[d] && /^[0-9a-f]{64}$/.test(feed.sha256[f]));
    rows.forEach(([f, , name]) => {
      const dt = document.createElement("dt"), dd = document.createElement("dd"), code = document.createElement("code");
      dt.textContent = name; code.textContent = feed.sha256[f]; dd.appendChild(code); sums.querySelector("dl").append(dt, dd);
    });
    sums.hidden = !rows.length;
  }).catch(() => {});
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
  if (RC.goatcounter) {
    // count real download clicks only (a button that just scrolls to #download is not one)
    document.querySelectorAll("[data-dl], [data-main-dl]").forEach(a => {
      const file = Object.keys(RC.download).find(k => RC.download[k] && RC.download[k] === a.getAttribute("href"));
      if (file) a.dataset.goatcounterClick = "download-" + file;
    });
    const s = document.createElement("script");
    s.async = true;
    s.src = "https://gc.zgo.at/count.js";
    s.dataset.goatcounter = `https://${RC.goatcounter}.goatcounter.com/count`;
    document.head.appendChild(s);
  }
});

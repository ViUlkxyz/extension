"use strict";

const SIGNATURE_KEY = "A3EML0Hbw4z9XEZu";
const DNR_RULE_ID   = 1;

function safeCompare(a, b) {
  if (typeof a !== "string" || typeof b !== "string") return false;
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

async function installDNRRules() {
  const existing   = await chrome.declarativeNetRequest.getDynamicRules();
  const removeIds  = existing.map((r) => r.id);

  const rule = {
    id:       DNR_RULE_ID,
    priority: 1,
    action: {
      type: "modifyHeaders",
      requestHeaders: [
        { header: "Origin", operation: "remove" }
      ],
      responseHeaders: [
        { header: "Access-Control-Allow-Origin", operation: "set", value: "*" }
      ],
    },
    condition: {
      initiatorDomains: ["viulk.xyz"],
      resourceTypes: [
        "main_frame", "sub_frame", "stylesheet", "script",
        "image", "font", "object", "xmlhttprequest",
        "ping", "csp_report", "media", "websocket", "other"
      ],
    },
  };

  await chrome.declarativeNetRequest.updateDynamicRules({
    removeRuleIds: removeIds,
    addRules:      [rule],
  });
}

async function clearDNRRules() {
  const existing  = await chrome.declarativeNetRequest.getDynamicRules();
  const removeIds = existing.map((r) => r.id);
  if (removeIds.length > 0) {
    await chrome.declarativeNetRequest.updateDynamicRules({ removeRuleIds: removeIds });
  }
}

chrome.runtime.onMessage.addListener(function (message, _sender, sendResponse) {
  if (!message || typeof message.type !== "string") return false;

  if (message.type === "AUTH") {
    (async () => {
      const valid = safeCompare(message.signature, SIGNATURE_KEY);

      if (!valid) {
        await clearDNRRules();
        await chrome.storage.local.set({ connected: false });
        sendResponse({ authenticated: false });
        return;
      }

      await chrome.storage.local.set({ connected: true });
      await installDNRRules();
      sendResponse({ authenticated: true });
    })();
    return true;
  }

  if (message.type === "PING") {
    (async () => {
      const result = await chrome.storage.local.get("connected");
      sendResponse({ connected: !!result.connected });
    })();
    return true;
  }

  return false;
});

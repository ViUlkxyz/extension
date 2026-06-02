(function () {
  "use strict";

  window.addEventListener("message", function (event) {
    if (event.source !== window) return;
    if (!event.data || typeof event.data.type !== "string") return;

    const { type, payload } = event.data;

    if (type === "VIULK_AUTH") {
      const signature = payload && typeof payload.signature === "string"
        ? payload.signature
        : null;

      if (!signature) return;

      chrome.runtime.sendMessage({ type: "AUTH", signature }, function (response) {
        if (chrome.runtime.lastError) return;
        window.postMessage(
          {
            type: "VIULK_AUTH_RESULT",
            payload: { authenticated: !!(response && response.authenticated) },
          },
          "*"
        );
      });
    }

    if (type === "VIULK_PING") {
      chrome.runtime.sendMessage({ type: "PING" }, function (response) {
        if (chrome.runtime.lastError) {
          window.postMessage(
            { type: "VIULK_STATUS", payload: { installed: true, authenticated: false } },
            "*"
          );
          return;
        }
        window.postMessage(
          {
            type: "VIULK_STATUS",
            payload: {
              installed: true,
              authenticated: !!(response && response.connected),
            },
          },
          "*"
        );
      });
    }
  });
})();

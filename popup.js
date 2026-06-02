"use strict";

document.addEventListener("DOMContentLoaded", function () {
  const dot = document.getElementById("dot");
  const statusTitle = document.getElementById("status-title");
  const statusDesc = document.getElementById("status-desc");

  chrome.storage.local.get("connected", function (result) {
    if (chrome.runtime.lastError) {
      setDisconnected();
      return;
    }

    if (result && result.connected === true) {
      setConnected();
    } else {
      setDisconnected();
    }
  });

  function setConnected() {
    dot.classList.remove("red");
    dot.classList.add("green");
    
    statusTitle.classList.remove("red-text");
    statusTitle.classList.add("green-text");
    statusTitle.textContent = "Site Connected";
    
    statusDesc.textContent = "Player engine is active and routing data.";
  }

  function setDisconnected() {
    dot.classList.remove("green");
    dot.classList.add("red");
    
    statusTitle.classList.remove("green-text");
    statusTitle.classList.add("red-text");
    statusTitle.textContent = "Waiting...";
    
    statusDesc.innerHTML = "Please navigate to your site and <br>reload the page.";
  }
});
// Computer notifications. Missing on some phones, and on pages without https.
const supported = "Notification" in window;

// "granted", "denied", "default" (not asked yet) or "unsupported"
export const popupPermission = () => (supported ? window.Notification.permission : "unsupported");

// Browsers only show the question after a click.
export const askForPopups = async () => {
  if (popupPermission() === "default") await window.Notification.requestPermission();
  return popupPermission();
};

export const showPopup = ({ title, body, onClick }) => {
  if (popupPermission() !== "granted") return;
  try {
    // One tag, so a new one takes the place of the last, also when several tabs are open.
    const popup = new window.Notification(title, {
      body,
      tag: "leadhive-reminders",
      renotify: true,
      requireInteraction: true,
      silent: true,
      icon: "/favicon.png",
    });
    popup.onclick = () => {
      window.focus();
      popup.close();
      onClick();
    };
  } catch {
    // Chrome on Android has Notification but refuses to build one. The card in the CRM still shows.
  }
};

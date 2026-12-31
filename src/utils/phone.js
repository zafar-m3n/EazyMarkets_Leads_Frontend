export const hasPhone = (phone) => String(phone || "").replace(/\D+/g, "").length > 4;

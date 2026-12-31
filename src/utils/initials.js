export const initialsFromName = (name = "") => {
  const parts = String(name)
    .split(/[\s.,]+/)
    .filter(Boolean);
  if (parts.length === 0) return "?";
  const letters = parts.length > 1 ? [parts[0][0], parts.at(-1)[0]] : [parts[0].slice(0, 2)];
  return letters.join("").toUpperCase();
};

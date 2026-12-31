export const initialsFromName = (first, last) => {
  try {
    if (!first && !last) return "U";
    if (first && last) return (first[0] + last[0]).toUpperCase();

    const name = first || last || "";
    const parts = name.split(/[\s.,]+/).filter(Boolean);
    if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    if (name.length >= 2) return name.substring(0, 2).toUpperCase();
    return name[0]?.toUpperCase() || "U";
  } catch {
    return "U";
  }
};

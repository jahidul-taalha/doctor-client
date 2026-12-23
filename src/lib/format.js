export const formatDate = (value) => {
  if (!value) return "—";
  const d = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) {
    const d2 = new Date(value);
    if (Number.isNaN(d2.getTime())) return value;
    return d2.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  }
  return d.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
};

export const formatDateTime = (value) => {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

export const formatBdtFromPaisa = (amountMinor) => {
  const bdt = Number(amountMinor || 0) / 100;
  return `৳${bdt.toLocaleString("en-BD", { maximumFractionDigits: 2 })}`;
};

export const formatBdt = (amount) => `৳${Number(amount || 0).toLocaleString("en-BD")}`;

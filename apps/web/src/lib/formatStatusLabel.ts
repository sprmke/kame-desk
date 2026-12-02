const STATUS_ACRONYMS: Record<string, string> = {
  ai: "AI",
  sms: "SMS",
  email: "Email",
  whatsapp: "WhatsApp",
  hmo: "HMO",
  loa: "LOA",
  rx: "Rx",
};

/**
 * Turn API status tokens into sentence-case UI labels.
 * `pending` → `Pending`, `partially_paid` → `Partially paid`, `sms` → `SMS`.
 */
export function formatStatusLabel(status: string): string {
  const raw = status.trim();
  if (!raw) return "";
  if (/[A-Z]/.test(raw) && !raw.includes("_")) return raw;
  return raw
    .split(/[_\s]+/)
    .filter(Boolean)
    .map((word, index) => {
      const lower = word.toLowerCase();
      const acronym = STATUS_ACRONYMS[lower];
      if (acronym) return acronym;
      if (index === 0) {
        return lower.charAt(0).toUpperCase() + lower.slice(1);
      }
      return lower;
    })
    .join(" ");
}

/** `invoice.payment_recorded` → `Invoice payment recorded`. */
export function formatAuditAction(action: string): string {
  return formatStatusLabel(action.replaceAll(".", " ").replaceAll("_", " "));
}

export const getWhatsAppUrl = (
  value: string | null | undefined,
  message?: string,
): string | null => {
  if (!value) return null;

  const phone = value.replace(/[^\d]/g, "");
  if (!phone) return null;

  const baseUrl = `https://wa.me/${phone}`;
  const trimmedMessage = message?.trim();

  if (!trimmedMessage) return baseUrl;

  return `${baseUrl}?text=${encodeURIComponent(trimmedMessage)}`;
};
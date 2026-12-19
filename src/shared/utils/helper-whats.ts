export const getWhatsAppUrl = (value: string) => {
  const phone = value.replace(/[^\d]/g, "");

  if (!phone) return null;

  return `https://wa.me/${phone}`;
};
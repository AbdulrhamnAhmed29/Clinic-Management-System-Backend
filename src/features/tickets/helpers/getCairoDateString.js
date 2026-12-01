export function getCairoDateString(dateInput = new Date()) {
  const date = new Date(dateInput);
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Cairo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date); 
}
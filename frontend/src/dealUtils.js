// Small helpers shared by the deal pages

// 45 and 30 -> 33 (percent off)
export const discountPercent = (originalPrice, discountedPrice) =>
  Math.round((1 - discountedPrice / originalPrice) * 100);

// A date -> "18:30"
export const formatTime = (date) =>
  new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

// "18:30" -> a Date today at 18:30
export const todayAt = (time) => {
  const [hours, minutes] = time.split(':').map(Number);
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);
  return date;
};

// A date -> "18:30" in the 24-hour form a time input needs
export const toTimeInput = (date) => {
  const d = new Date(date);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};

export const buildDateRange = (range) => {
  const now = new Date();
  let from;

  if (range === "7d") {
    from = new Date(now - 7 * 24 * 60 * 60 * 1000);
  } else {
    from = new Date(now - 24 * 60 * 60 * 1000);
  }

  return { from, to: now };
};
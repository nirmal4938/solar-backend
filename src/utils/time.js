export const nowUTC = () => new Date();

export const roundToInterval = (date, minutes = 15) => {
  const ms = 1000 * 60 * minutes;
  return new Date(Math.floor(date.getTime() / ms) * ms);
};
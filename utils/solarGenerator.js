export function solarPowerByTime(hour) {
  if (hour < 6 || hour > 18) return 0;

  // Bell curve
  const peak = 25; // per inverter
  const x = (hour - 12) / 6;
  const base = peak * (1 - x * x);

  // small randomness
  return Math.max(0, base + (Math.random() * 2 - 1));
}
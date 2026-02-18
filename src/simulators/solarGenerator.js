// src/simulators/solarGenerator.js

export const generateSolarPower = (
  inverterCapacityKw,
  timestamp
) => {
  const date = new Date(timestamp);
  const hour =
    date.getHours() + date.getMinutes() / 60;

  // 🌙 Night
  if (hour < 6 || hour > 18) return 0;

  // 🌞 Gaussian irradiance
  const peakHour = 12.5;
  const sigma = 3;

  const irradiance = Math.exp(
    -0.5 * Math.pow((hour - peakHour) / sigma, 2)
  );

  // ☁️ Cloud shading
  const cloudChance = Math.random();
  let cloudFactor = 1;

  if (cloudChance < 0.1) cloudFactor = 0.3;
  else if (cloudChance < 0.25) cloudFactor = 0.6;

  const rawPower =
    inverterCapacityKw *
    irradiance *
    cloudFactor;

  const clippedPower = Math.min(
    rawPower,
    inverterCapacityKw
  );

  const noise = 1 - Math.random() * 0.05;

  return Number(
    (clippedPower * noise).toFixed(2)
  );
};
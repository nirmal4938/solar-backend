export const generateSolarPower = ({
  inverterCapacityKw,
  solarIrradiance,
  cloudCover,
  temperature,
  systemEfficiency = 0.9,
  timestamp
}) => {

  if (!inverterCapacityKw || inverterCapacityKw <= 0)
    return 0;

  if (!solarIrradiance || solarIrradiance <= 0)
    return 0;

  cloudCover = Math.min(Math.max(cloudCover ?? 0, 0), 100);
  temperature = temperature ?? 25;

  const irradianceFactor = solarIrradiance / 1000;

  const cloudFactor = 1 - cloudCover / 100;

  const tempCoefficient = -0.004;
  const tempDifference = temperature - 25;
  const temperatureFactor =
    Math.max(1 + tempCoefficient * tempDifference, 0);

  const rawPower =
    inverterCapacityKw *
    irradianceFactor *
    cloudFactor *
    temperatureFactor *
    systemEfficiency;

  const clippedPower = Math.min(
    rawPower,
    inverterCapacityKw
  );

  return Number(clippedPower.toFixed(2));
};
// src/services/billingService.js
export const calculateBilling = ({
  energy_kwh,
  tariff_per_unit = 4.0
}) => {
  return {
    energy_kwh,
    tariff_per_unit,
    amount_rs: Number((energy_kwh * tariff_per_unit).toFixed(2))
  };
};
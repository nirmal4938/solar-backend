// =====================================================
// 🧩 CONTEXT BUILDERS (BY RULE TYPE)
// =====================================================

export async function buildOperationalContext(repos, target, timeRef) {
  const { generationRepo, consumptionRepo, weatherRepo } = repos;

  let power_kw = 0;
  let load_kw = 0;
  let irradiance_wm2 = 0;
  let temperature_c = 0;

  // Determine the target type
  if (target.plant_id && target._id) {
    // ---------------- INVERTER ----------------
    // target is an inverter
    const latestGen = await generationRepo.findLatestByInverter(target._id);
    power_kw = latestGen?.power_kw || 0;

    // For context, load & weather are plant-level
    const latestLoad = await consumptionRepo.findLatestByPlant(target.plant_id);
    load_kw = latestLoad?.load_kw || 0;

    const latestWeather = await weatherRepo.findLatestByPlant(target.plant_id);
    irradiance_wm2 = latestWeather?.irradiance_wm2 || 0;
    temperature_c = latestWeather?.temperature_c || 0;
  } else if (target._id && target.capacity_kw) {
    // ---------------- PLANT ----------------
    // target is a plant, aggregate all inverters at latest timestamp
    const latestGen = await generationRepo.findLatestByPlant(target._id);
    power_kw = latestGen?.power_kw || 0;

    const latestLoad = await consumptionRepo.findLatestByPlant(target._id);
    load_kw = latestLoad?.load_kw || 0;

    const latestWeather = await weatherRepo.findLatestByPlant(target._id);
    irradiance_wm2 = latestWeather?.irradiance_wm2 || 0;
    temperature_c = latestWeather?.temperature_c || 0;
  }

  return {
    power_kw,
    load_kw,
    irradiance_wm2,
    temperature_c
  };
}

export async function buildPerformanceContext(
  repos,
  target,
  date
) {
  const { performanceRepo } = repos;

  const perf =
    await performanceRepo.findByPlantAndDate(
      target.plant_id,
      date
    );

  return {
    performance_ratio: perf?.performance_ratio || 0,
    specific_yield: perf?.specific_yield || 0,
    load_factor: perf?.load_factor || 0
  };
}

export async function buildFinancialContext(
  repos,
  target,
  date
) {
  const { billingRepo } = repos;

  const billing =
    await billingRepo.findByPlantAndMonth(
      target.plant_id,
      date
    );

  return {
    net_bill_amount: billing?.net_bill_amount || 0,
    import_cost: billing?.import_cost || 0,
    export_credit: billing?.export_credit || 0
  };
}

export async function buildEsgContext(
  repos,
  target,
  date
) {
  const { carbonRepo } = repos;

  const carbon =
    await carbonRepo.findByPlantAndDate(
      target.plant_id,
      date
    );

  return {
    avoided_emissions_tonnes:
      carbon?.avoided_emissions_tonnes || 0,
    carbon_intensity_kg_per_kwh:
      carbon?.carbon_intensity_kg_per_kwh || 0
  };
}
import Plant from "../models/Plant.js";
import Inverter from "../models/Inverter.js";
import Tariff from "../models/TariffConfig.js";

export const getOnboardingStatus = async (req, res) => {
  const orgId = req.user.organization_id;

  const plantExists = await Plant.exists({ organization_id: orgId });
  const inverterExists = await Inverter.exists({ organization_id: orgId });
  const tariffExists = await Tariff.exists({ organization_id: orgId });

  res.json({
    plantSetup: !!plantExists,
    infraSetup: !!inverterExists,
    tariffSetup: !!tariffExists
  });
};
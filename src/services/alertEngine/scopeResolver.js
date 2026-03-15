// =====================================================
// 🎯 SCOPE RESOLVER
// =====================================================

export async function resolveScopeTargets(rule, repos) {
  const {
    plantRepository,
    inverterRepo,
    batteryRepo
  } = repos;

  switch (rule.scope_level) {

    case "ORGANIZATION":
      return [{
        organization_id: rule.organization_id
      }];

    case "PLANT":
      return plantRepository.find({
        organization_id: rule.organization_id,
        // is_deleted: false
      });

    case "INVERTER":
      return inverterRepo.findByOrganization(
        rule.organization_id
      );

    case "BATTERY":
      return batteryRepo.findByOrganization(
        rule.organization_id
      );

    default:
      return [];
  }
}
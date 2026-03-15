// repositories/AlertRuleRepo.js
import AlertRule from "../models/AlertRule.js";

export class AlertRuleRepo {
    find(filter = {}) {
    return AlertRule.find(filter).sort({ created_at: -1 });
  }
  findByPlant(orgId, plantId) {
    return AlertRule.find({
      organization_id: orgId,
      plant_id: plantId
    }).sort({ created_at: -1 });
  }

  findById(orgId, id) {
    return AlertRule.findOne({
      _id: id,
      organization_id: orgId
    });
  }

  create(data) {
    return AlertRule.create(data);
  }

  update(orgId, id, data) {
    return AlertRule.findOneAndUpdate(
      { _id: id, organization_id: orgId },
      data,
      { new: true }
    );
  }

  delete(orgId, id) {
    return AlertRule.findOneAndDelete({
      _id: id,
      organization_id: orgId
    });
  }

  bulkUpdateStatus(orgId, ids, is_active) {
    return AlertRule.updateMany(
      {
        _id: { $in: ids },
        organization_id: orgId
      },
      { is_active }
    );
  }
}
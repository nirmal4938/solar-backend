import AuditLog from "../models/AuditLog.js";

export const logAudit = async ({
  organization_id,
  user_id,
  action,
  resource,
  resource_id = null,
  metadata = {}
}) => {
  await AuditLog.create({
    organization_id,
    user_id,
    action,
    resource,
    resource_id,
    metadata,
    ip_address: "SYSTEM"
  });
};
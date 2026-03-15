export const resolvePermissions = (role) => ({
  can_view_financials: role === "ADMIN" || role === "MANAGER",
  can_view_ai_scores: role !== "VIEWER",
  can_control_battery: role === "ADMIN"
});
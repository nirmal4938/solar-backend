// =====================================================
// 🚨 ENTERPRISE ALERT ENGINE SERVICE (PSEUDO)
// =====================================================

// Repos (assume injected)
let alertRuleRepo
let alertRepo
let plantRepo
let inverterRepo
let batteryRepo
let logRepo
let summaryRepo
let billingRepo
let carbonRepo

// =====================================================
// ENTRY POINTS (Called from Cron After Intelligence Jobs)
// =====================================================

async function runRealtimeEvaluation(timestamp) {
  await evaluateByFrequency("REALTIME", timestamp)
}

async function runDailyEvaluation(date) {
  await evaluateByFrequency("DAILY", date)
}

async function runMonthlyEvaluation(monthDate) {
  await evaluateByFrequency("MONTHLY", monthDate)
}

async function runEsgEvaluation(date) {
  await evaluateByFrequency("DAILY", date, "ESG")
}

// =====================================================
// CORE DRIVER
// =====================================================

async function evaluateByFrequency(frequency, timeRef, ruleType = null) {

  const rules = await alertRuleRepo.findActiveByFrequency(
    frequency,
    ruleType
  )

  for (const rule of rules) {

    const targets = await resolveScopeTargets(rule)

    for (const target of targets) {

      const context = await buildEvaluationContext(rule, target, timeRef)

      const evaluationResult = evaluateDSL(rule.condition_expression, context)

      await handleEvaluationResult(rule, target, evaluationResult, context, timeRef)
    }
  }
}

// =====================================================
// SCOPE RESOLUTION
// =====================================================

async function resolveScopeTargets(rule) {

  switch (rule.scope_level) {

    case "ORGANIZATION":
      return [{ organization_id: rule.organization_id }]

    case "PLANT":
      return await plantRepo.findByOrganization(rule.organization_id)

    case "INVERTER":
      return await inverterRepo.findByOrganization(rule.organization_id)

    case "BATTERY":
      return await batteryRepo.findByOrganization(rule.organization_id)

    default:
      return []
  }
}

// =====================================================
// CONTEXT BUILDER (VERY IMPORTANT)
// =====================================================

async function buildEvaluationContext(rule, target, timeRef) {

  switch (rule.rule_type) {

    case "OPERATIONAL":
      return await buildOperationalContext(target, timeRef)

    case "PERFORMANCE":
      return await buildPerformanceContext(target, timeRef)

    case "FINANCIAL":
      return await buildFinancialContext(target, timeRef)

    case "ESG":
      return await buildEsgContext(target, timeRef)

    default:
      return {}
  }
}

// -----------------------------------------------------
// REALTIME OPERATIONAL CONTEXT
// -----------------------------------------------------

async function buildOperationalContext(target, timestamp) {

  const latestGen = await logRepo.getLatestGeneration(target.plant_id)
  const latestBattery = await logRepo.getLatestBattery(target.plant_id)
  const latestGrid = await logRepo.getLatestGrid(target.plant_id)

  return {
    power_kw: latestGen.power_kw,
    inverter_status: latestGen.status,
    voltage_v: latestGen.voltage_v,
    soc_percent: latestBattery?.soc_percent,
    import_kw: latestGrid?.import_kw,
    export_kw: latestGrid?.export_kw,
    timestamp
  }
}

// -----------------------------------------------------
// DAILY PERFORMANCE CONTEXT
// -----------------------------------------------------

async function buildPerformanceContext(target, date) {

  const summary = await summaryRepo.getDailySummary(target.plant_id, date)
  const perf = await summaryRepo.getPerformanceMetrics(target.plant_id, date)

  return {
    performance_ratio: perf.performance_ratio,
    specific_yield: perf.specific_yield,
    availability_pct: summary.availability_pct,
    total_generation_kwh: summary.total_generation_kwh
  }
}

// -----------------------------------------------------
// MONTHLY FINANCIAL CONTEXT
// -----------------------------------------------------

async function buildFinancialContext(target, monthDate) {

  const billing = await billingRepo.getMonthly(target.plant_id, monthDate)

  return {
    net_bill_amount: billing.net_bill_amount,
    battery_arbitrage_savings: billing.battery_arbitrage_savings,
    demand_charge_savings: billing.demand_charge_savings,
    adjusted_net_bill_amount: billing.adjusted_net_bill_amount
  }
}

// -----------------------------------------------------
// ESG CONTEXT (DAILY / YEARLY)
// -----------------------------------------------------

async function buildEsgContext(target, date) {

  const carbon = await carbonRepo.getDailyImpact(target.plant_id, date)

  return {
    avoided_emissions_tonnes: carbon.avoided_emissions_tonnes,
    carbon_intensity: carbon.carbon_intensity_kg_per_kwh,
    carbon_credit_revenue: carbon.carbon_credit_revenue
  }
}

// =====================================================
// ADVANCED JSON DSL EVALUATOR
// =====================================================

// DSL Supports:
// - Nested groups (AND / OR)
// - Math expressions
// - Field references
// - Comparison operators

function evaluateDSL(expression, context) {

  if (expression.operator === "AND" || expression.operator === "OR") {

    const results = expression.conditions.map(cond =>
      evaluateDSL(cond, context)
    )

    return expression.operator === "AND"
      ? results.every(Boolean)
      : results.some(Boolean)
  }

  // Single condition
  return evaluateSingleCondition(expression, context)
}

// -----------------------------------------------------

function evaluateSingleCondition(node, context) {

  const leftValue = resolveValue(node.left, context)
  const rightValue = resolveValue(node.right, context)

  switch (node.op) {
    case ">": return leftValue > rightValue
    case "<": return leftValue < rightValue
    case ">=": return leftValue >= rightValue
    case "<=": return leftValue <= rightValue
    case "==": return leftValue === rightValue
    case "!=": return leftValue !== rightValue
    default: return false
  }
}

// -----------------------------------------------------
// Math Expression Resolver
// -----------------------------------------------------

function resolveValue(valueNode, context) {

  if (typeof valueNode === "number") return valueNode

  if (typeof valueNode === "string") {
    return context[valueNode]
  }

  // Math expression
  if (valueNode.type === "MATH") {

    const left = resolveValue(valueNode.left, context)
    const right = resolveValue(valueNode.right, context)

    switch (valueNode.op) {
      case "+": return left + right
      case "-": return left - right
      case "*": return left * right
      case "/": return right === 0 ? 0 : left / right
    }
  }

  return null
}

// =====================================================
// ALERT HANDLER
// =====================================================

async function handleEvaluationResult(
  rule,
  target,
  isTriggered,
  context,
  timeRef
) {

  const existingActive = await alertRepo.findActiveByRuleAndTarget(
    rule.id,
    target
  )

  // -------------------------
  // TRIGGER
  // -------------------------

  if (isTriggered) {

    if (existingActive) {

      const minutesSince =
        minutesDiff(timeRef, existingActive.triggered_at)

      if (minutesSince < getCooldownForRule(rule)) {
        return // cooldown block
      }
    }

    await createAlert(rule, target, context, timeRef)
    return
  }

  // -------------------------
  // AUTO RESOLVE
  // -------------------------

  if (!isTriggered && rule.auto_resolve && existingActive) {

    await alertRepo.resolve(existingActive.id, timeRef)
  }
}

// =====================================================
// COOLDOWN STRATEGY
// =====================================================

function getCooldownForRule(rule) {

  if (rule.cooldown_minutes > 0)
    return rule.cooldown_minutes

  switch (rule.rule_type) {
    case "OPERATIONAL": return 20
    case "PERFORMANCE": return 720
    case "FINANCIAL": return 1440
    case "ESG": return 4320
    default: return 0
  }
}

// =====================================================
// ALERT CREATION
// =====================================================

async function createAlert(rule, target, context, timeRef) {

  await alertRepo.create({
    organization_id: rule.organization_id,
    plant_id: target.plant_id,
    inverter_id: target.inverter_id,
    battery_id: target.battery_id,
    rule_id: rule.id,
    alert_type: mapAlertType(rule.rule_type),
    severity: rule.severity,
    status: "ACTIVE",
    message: buildAlertMessage(rule, context),
    metadata: context,
    triggered_at: timeRef
  })
}

// =====================================================
// UTILITIES
// =====================================================

function mapAlertType(ruleType) {
  switch (ruleType) {
    case "OPERATIONAL": return "SYSTEM"
    case "PERFORMANCE": return "DEVIATION"
    case "FINANCIAL": return "BILLING"
    case "ESG": return "ESG"
  }
}

function minutesDiff(a, b) {
  return Math.floor((new Date(a) - new Date(b)) / 60000)
}

function buildAlertMessage(rule, context) {
  return `${rule.rule_name} triggered`
}

module.exports = {
  runRealtimeEvaluation,
  runDailyEvaluation,
  runMonthlyEvaluation,
  runEsgEvaluation
}
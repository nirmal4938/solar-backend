import { evaluateDSL } from "./dslEvaluator.js";
import { resolveScopeTargets } from "./scopeResolver.js";
import {
  buildOperationalContext,
  buildPerformanceContext,
  buildFinancialContext,
  buildEsgContext
} from "./contextBuilders.js";

export class AlertEngineService {
  constructor(repos = {}) {
    if (!repos.alertRuleRepo || !repos.alertRepo) {
      console.error("Injected repos:", Object.keys(repos));
      throw new Error("AlertEngineService requires alertRuleRepo and alertRepo");
    }
    this.repos = repos;
  }

  /* ===================================================== */
  async runRealtimeEvaluation(timestamp) {
    console.log("triggering realtime job");
    return this.evaluateByFrequency("REALTIME", timestamp);
  }

  async runDailyEvaluation(date) {
    return this.evaluateByFrequency("DAILY", date);
  }

  async runMonthlyEvaluation(date) {
    return this.evaluateByFrequency("MONTHLY", date);
  }

  /* ===================================================== */
  async evaluateByFrequency(freq, timeRef) {
    console.log("evaluateByFrequency");
    const rules = await this.repos.alertRuleRepo.find({
      evaluation_frequency: freq,
      is_active: true
    });
    if (!rules?.length) return;

    for (const rule of rules) {
      const targets = await resolveScopeTargets(rule, this.repos);
      console.log("target", targets);

      for (const target of targets) {
        const context = await this.buildContext(rule, target, timeRef);
        console.log("context", context);

        const triggered = evaluateDSL(rule.condition_expression, context);
        console.log("triggered", triggered);

        await this.handleResult(rule, target, triggered, context, timeRef);
      }
    }
  }

  /* ===================================================== */
  async buildContext(rule, target, timeRef) {
    switch (rule.rule_type) {
      case "OPERATIONAL":
        return buildOperationalContext(this.repos, target, timeRef);
      case "PERFORMANCE":
        return buildPerformanceContext(this.repos, target, timeRef);
      // case "FINANCIAL":
      //   return buildFinancialContext(this.repos, target, timeRef);
      // case "ESG":
      //   return buildEsgContext(this.repos, target, timeRef);
      default:
        return {};
    }
  }

  /* ===================================================== */
async handleResult(rule, target, isTriggered, context, timeRef) {

  /* -------------------------------------------------- */
  /* Resolve Entity + Plant                             */
  /* -------------------------------------------------- */

  const entityType = rule.scope_level;

  const entityId =
    target._id ||
    target.plant_id ||
    target.organization_id;

  // Resolve plant_id depending on entity type
  let plantId = null;

  if (entityType === "PLANT") {
    plantId = target._id;
  }
  else if (entityType === "INVERTER" || entityType === "BATTERY") {
    plantId = target.plant_id;
  }
  else if (entityType === "ORGANIZATION") {
    plantId = null;
  }

  /* -------------------------------------------------- */
  /* Check existing ACTIVE alert                        */
  /* -------------------------------------------------- */

  const existing = await this.repos.alertRepo.findOne({
    rule_id: rule.id,
    entity_type: entityType,
    entity_id: entityId,
    status: "ACTIVE"
  });

  /* -------------------------------------------------- */
  /* ALERT TRIGGERED                                    */
  /* -------------------------------------------------- */

  if (isTriggered) {

    if (existing) {

      const diff =
        (timeRef - existing.triggered_at) / 60000;

      if (diff < (rule.cooldown_minutes || 0))
        return;

      // update metadata only

      await this.repos.alertRepo.update(existing._id, {
        metadata: context,
        triggered_at: timeRef
      });

      return;
    }

    /* -------------------------------------------------- */
    /* CREATE NEW ALERT                                  */
    /* -------------------------------------------------- */

    await this.repos.alertRepo.create({

      organization_id: rule.organization_id,

      /* 🔥 NEW FIELD */
      plant_id: plantId,

      entity_type: entityType,
      entity_id: entityId,

      rule_id: rule.id,

      severity: rule.severity,

      status: "ACTIVE",

      message: `${rule.rule_name} triggered`,

      metadata: context,

      triggered_at: timeRef
    });

    return;
  }

  /* -------------------------------------------------- */
  /* AUTO RESOLVE                                       */
  /* -------------------------------------------------- */

  if (!isTriggered && rule.auto_resolve && existing) {

    await this.repos.alertRepo.resolve(
      existing._id,
      timeRef
    );
  }
}


  /* ===================================================== */
/* ⚡ REALTIME CONTEXT EVALUATION (NO DB LOOKUPS) */
/* ===================================================== */

async evaluateRealtimeContext(contextMap, timestamp) {

  const rules = await this.repos.alertRuleRepo.find({
    evaluation_frequency: "REALTIME",
    is_active: true
  });

  if (!rules?.length) return;

  for (const rule of rules) {

    const targets = contextMap[rule.scope_level] || [];

    for (const target of targets) {

      const context = target.context || {};

      const triggered = evaluateDSL(
        rule.condition_expression,
        context
      );

      await this.handleResult(
        rule,
        target,
        triggered,
        context,
        timestamp
      );
    }
  }
}
}
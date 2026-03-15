// seeders/config/alertRuleTemplates.js

export const ALERT_RULE_TEMPLATES = [

  // =====================================================
  // 🌍 ORGANIZATION LEVEL (Portfolio Intelligence)
  // =====================================================

  {
    rule_name: "Portfolio Underperformance",
    rule_type: "PERFORMANCE",
    scope_level: "ORGANIZATION",
    evaluation_frequency: "DAILY",
    severity: "HIGH",
    priority: 1,
    cooldown_minutes: 720,
    auto_resolve: false,
    notification_channels: ["DASHBOARD", "EMAIL"],
    condition_expression: {
      left: "portfolio_average_pr",
      op: "<",
      right: 75
    }
  },

  {
    rule_name: "High Portfolio Grid Dependency",
    rule_type: "FINANCIAL",
    scope_level: "ORGANIZATION",
    evaluation_frequency: "DAILY",
    severity: "MEDIUM",
    priority: 2,
    cooldown_minutes: 720,
    auto_resolve: false,
    notification_channels: ["DASHBOARD"],
    condition_expression: {
      left: "portfolio_grid_dependency_pct",
      op: ">",
      right: 50
    }
  },

  {
    rule_name: "Low Carbon Reduction Across Portfolio",
    rule_type: "ESG",
    scope_level: "ORGANIZATION",
    evaluation_frequency: "MONTHLY",
    severity: "MEDIUM",
    priority: 3,
    cooldown_minutes: 1440,
    auto_resolve: false,
    notification_channels: ["DASHBOARD", "EMAIL"],
    condition_expression: {
      left: "portfolio_avoided_emissions_tonnes",
      op: "<",
      right: 50
    }
  },

  // =====================================================
  // 🏭 PLANT LEVEL (Operational + Financial)
  // =====================================================

  {
    rule_name: "Zero Generation During Daylight",
    rule_type: "OPERATIONAL",
    scope_level: "PLANT",
    evaluation_frequency: "REALTIME",
    severity: "CRITICAL",
    priority: 1,
    cooldown_minutes: 15,
    auto_resolve: true,
    notification_channels: ["DASHBOARD", "EMAIL"],
    condition_expression: {
      operator: "AND",
      conditions: [
        { left: "irradiance_wm2", op: "<", right: 400 },
        { left: "power_kw", op: "<", right: 5 }
      ]
    }
  },

  {
    rule_name: "High Grid Import Despite Solar Availability",
    rule_type: "FINANCIAL",
    scope_level: "PLANT",
    evaluation_frequency: "REALTIME",
    severity: "HIGH",
    priority: 2,
    cooldown_minutes: 20,
    auto_resolve: true,
    notification_channels: ["DASHBOARD"],
    condition_expression: {
      operator: "AND",
      conditions: [
        { left: "irradiance_wm2", op: ">", right: 500 },
        { left: "import_kw", op: ">", right: 50 }
      ]
    }
  },

  {
    rule_name: "Low Daily Performance Ratio",
    rule_type: "PERFORMANCE",
    scope_level: "PLANT",
    evaluation_frequency: "DAILY",
    severity: "HIGH",
    priority: 2,
    cooldown_minutes: 720,
    auto_resolve: false,
    notification_channels: ["DASHBOARD", "EMAIL"],
    condition_expression: {
      left: "performance_ratio",
      op: "<",
      right: 75
    }
  },

  // =====================================================
  // ⚡ INVERTER LEVEL (Fault + Degradation)
  // =====================================================

  {
    rule_name: "Inverter Fault Status",
    rule_type: "OPERATIONAL",
    scope_level: "INVERTER",
    evaluation_frequency: "REALTIME",
    severity: "HIGH",
    priority: 1,
    cooldown_minutes: 10,
    auto_resolve: true,
    notification_channels: ["DASHBOARD", "EMAIL"],
    condition_expression: {
      left: "status",
      op: "==",
      right: "FAULT"
    }
  },

  {
    rule_name: "Inverter Over Temperature",
    rule_type: "OPERATIONAL",
    scope_level: "INVERTER",
    evaluation_frequency: "REALTIME",
    severity: "CRITICAL",
    priority: 1,
    cooldown_minutes: 10,
    auto_resolve: true,
    notification_channels: ["DASHBOARD"],
    condition_expression: {
      left: "temperature_c",
      op: ">",
      right: 75
    }
  },

  {
    rule_name: "Inverter Low Efficiency",
    rule_type: "PERFORMANCE",
    scope_level: "INVERTER",
    evaluation_frequency: "HOURLY",
    severity: "MEDIUM",
    priority: 3,
    cooldown_minutes: 60,
    auto_resolve: true,
    notification_channels: ["DASHBOARD"],
    condition_expression: {
      left: "conversion_efficiency_pct",
      op: "<",
      right: 92
    }
  },

  // =====================================================
  // 🔋 BATTERY LEVEL (Energy Storage Intelligence)
  // =====================================================

  {
    rule_name: "Low Battery SOC",
    rule_type: "OPERATIONAL",
    scope_level: "BATTERY",
    evaluation_frequency: "REALTIME",
    severity: "MEDIUM",
    priority: 2,
    cooldown_minutes: 30,
    auto_resolve: true,
    notification_channels: ["DASHBOARD"],
    condition_expression: {
      left: "soc_percent",
      op: "<",
      right: 20
    }
  },

  {
    rule_name: "Battery Over Temperature",
    rule_type: "OPERATIONAL",
    scope_level: "BATTERY",
    evaluation_frequency: "REALTIME",
    severity: "CRITICAL",
    priority: 1,
    cooldown_minutes: 15,
    auto_resolve: true,
    notification_channels: ["DASHBOARD", "EMAIL"],
    condition_expression: {
      left: "battery_temperature_c",
      op: ">",
      right: 50
    }
  },

  {
    rule_name: "Battery High Degradation Risk",
    rule_type: "PERFORMANCE",
    scope_level: "BATTERY",
    evaluation_frequency: "DAILY",
    severity: "MEDIUM",
    priority: 3,
    cooldown_minutes: 720,
    auto_resolve: false,
    notification_channels: ["DASHBOARD"],
    condition_expression: {
      left: "health_pct",
      op: "<",
      right: 70
    }
  }

];
// =====================================================
// 🧠 SAFE JSON DSL EVALUATOR
// =====================================================

export function evaluateDSL(expression, context) {
  console.log("expression---,context", expression, context)
  if (!expression) return false;

  // Logical block
  if (expression.operator && Array.isArray(expression.conditions)) {
    const results = expression.conditions.map(c =>
      evaluateDSL(c, context)
    );

    return expression.operator === "AND"
      ? results.every(Boolean)
      : results.some(Boolean);
  }

  return evaluateCondition(expression, context);
}

function evaluateCondition(node, context) {
  const left = resolveValue(node.left, context);
  const right = resolveValue(node.right, context);

  switch (node.op) {
    case ">": return left > right;
    case "<": return left < right;
    case ">=": return left >= right;
    case "<=": return left <= right;
    case "==": return left === right;
    case "!=": return left !== right;
    default: return false;
  }
}

function resolveValue(node, context) {
  if (typeof node === "number") return node;

  if (typeof node === "string") return context[node];

  if (node?.type === "MATH") {
    const l = resolveValue(node.left, context);
    const r = resolveValue(node.right, context);

    switch (node.op) {
      case "+": return l + r;
      case "-": return l - r;
      case "*": return l * r;
      case "/": return r === 0 ? 0 : l / r;
    }
  }

  return null;
}
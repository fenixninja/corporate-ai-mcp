/* Motores deterministas de FinOps ROI, Arquitectura y Sprint IA 5 días */

export interface RoiInput {
  preset?: 'conservador' | 'equilibrado' | 'enterprise';
  monthlyTasks?: number;
  humanCostPerTask?: number;
  autonomousRatePct?: number;
  agentTokenMultiplier?: number;
  initialInvestment?: number;
  monthlyPlatformCost?: number;
  monthlyMaintenanceCost?: number;
  enableRoutingAndCaching?: boolean;
  currency?: string;
}

const PRESETS = {
  conservador: { monthlyTasks: 2000, autonomousRatePct: 30, initialInvestment: 30000 },
  equilibrado: { monthlyTasks: 5000, autonomousRatePct: 45, initialInvestment: 35000 },
  enterprise: { monthlyTasks: 25000, autonomousRatePct: 65, initialInvestment: 60000 },
};

export function calculateAiRoi(input: RoiInput) {
  const base = input.preset ? PRESETS[input.preset] : PRESETS.equilibrado;
  const vol = input.monthlyTasks ?? base.monthlyTasks;
  const hc = input.humanCostPerTask ?? 6.5;
  const auto = (input.autonomousRatePct ?? base.autonomousRatePct) / 100;
  const mult = input.agentTokenMultiplier ?? 6;
  const init = input.initialInvestment ?? base.initialInvestment;
  const plat = input.monthlyPlatformCost ?? 1400;
  const maint = input.monthlyMaintenanceCost ?? 1200;
  const opt = input.enableRoutingAndCaching ?? true;
  const cur = input.currency ?? 'EUR';

  const baseTokenCostPerSimpleTask = 0.02;
  const monthlyTokensRaw = vol * baseTokenCostPerSimpleTask * mult;
  const monthlyTokensCost = opt ? monthlyTokensRaw * 0.45 : monthlyTokensRaw;
  const monthlyTokensSaved = monthlyTokensRaw - monthlyTokensCost;

  const monthlyValue = vol * auto * hc;
  const monthlyTotalCost = plat + maint + monthlyTokensCost;
  const monthlyNetValue = monthlyValue - monthlyTotalCost;

  const totalValue36m = monthlyValue * 36;
  const totalCost36m = init + monthlyTotalCost * 36;
  const netValue36m = totalValue36m - totalCost36m;
  const roi36mPct = totalCost36m > 0 ? ((totalValue36m - totalCost36m) / totalCost36m) * 100 : 0;
  const paybackMonths = monthlyNetValue > 0 ? init / monthlyNetValue : null;

  const costToServeBefore = hc;
  const costToServeAfter = vol > 0 ? (vol * (1 - auto) * hc + monthlyTotalCost) / vol : hc;
  const costReductionPct = hc > 0 ? ((costToServeBefore - costToServeAfter) / hc) * 100 : 0;

  return {
    currency: cur,
    assumptions: {
      monthlyTasks: vol,
      humanCostPerTask: hc,
      autonomousRatePct: Math.round(auto * 100),
      agentTokenMultiplier: mult,
      initialInvestment: init,
      monthlyPlatformCost: plat,
      monthlyMaintenanceCost: maint,
      enableRoutingAndCaching: opt,
    },
    metrics: {
      roi36mPct: Math.round(roi36mPct),
      paybackMonths: paybackMonths !== null ? Number(paybackMonths.toFixed(1)) : null,
      costToServeBefore: Number(costToServeBefore.toFixed(2)),
      costToServeAfter: Number(costToServeAfter.toFixed(2)),
      costReductionPct: Number(costReductionPct.toFixed(1)),
      monthlyValue: Math.round(monthlyValue),
      monthlyTotalCost: Math.round(monthlyTotalCost),
      monthlyNetValue: Math.round(monthlyNetValue),
      monthlyTokensCost: Math.round(monthlyTokensCost),
      monthlyTokensSaved: Math.round(monthlyTokensSaved),
      totalValue36m: Math.round(totalValue36m),
      totalCost36m: Math.round(totalCost36m),
      netValue36m: Math.round(netValue36m),
    },
    verdict:
      paybackMonths === null
        ? 'NO VIABLE con estos parámetros: el coste mensual supera el ahorro. Reduce costes fijos, activa routing/caching o elige un flujo de mayor volumen.'
        : paybackMonths <= 6
          ? `ALTA PRIORIDAD: payback en ${paybackMonths.toFixed(1)} meses y ROI a 36 meses del ${Math.round(roi36mPct)}%.`
          : paybackMonths <= 14
            ? `VIABLE: payback en ${paybackMonths.toFixed(1)} meses. Valida primero con un Sprint de 5 días antes de escalar.`
            : `PRUDENCIA: payback largo (${paybackMonths.toFixed(1)} meses). Evalúa si un flujo determinista reduce la inversión inicial.`,
  };
}

export interface ArchInput {
  volume: 'bajo' | 'medio' | 'alto';
  compliance: 'estandar' | 'alto' | 'extremo';
  teamSize: 'lean' | 'mid' | 'enterprise';
  flowComplexity: 'determinista' | 'workflow' | 'multiagente';
}

export function recommendAgentArchitecture(input: ArchInput) {
  let pattern = 'Workflow agéntico';
  let patternReason = 'Combina pasos deterministas con llamadas acotadas al LLM, evals en CI/CD y checkpoints HITL.';
  if (input.flowComplexity === 'determinista') {
    pattern = 'Flujo determinista (NO usar agente)';
    patternReason = 'Con reglas fijas y datos estructurados, código clásico o RPA ofrece 100% predictibilidad y fracción del coste.';
  } else if (input.flowComplexity === 'multiagente') {
    pattern = 'Multi-agente (solo tras dominar el agente #1)';
    patternReason = 'Exige trazas distribuidas OpenTelemetry, presupuestos por agente, identidad dedicada y circuit breakers.';
  }

  let runtime = 'Contenedores gestionados (Cloud Run / Azure Container Apps)';
  let runtimeReason = 'Mejor equilibrio entre control de red, escalado automático y baja carga operativa.';
  if (input.volume === 'bajo' && input.teamSize === 'lean') {
    runtime = 'Serverless (Functions)';
    runtimeReason = 'Mínima operación y payback más rápido en equipos pequeños con carga esporádica.';
  } else if (input.compliance === 'extremo' || (input.volume === 'alto' && input.teamSize === 'enterprise')) {
    runtime = 'Kubernetes (AKS / GKE / EKS)';
    runtimeReason = 'Máximo aislamiento de red, control de GPUs/OS y escala 24x7.';
  }

  return {
    pattern,
    patternReason,
    runtime,
    runtimeReason,
    antiVendorLockIn: [
      'MCP (Model Context Protocol) para desacoplar herramientas.',
      'OpenTelemetry para trazas y observabilidad fuera del proveedor del modelo.',
      'Golden Dataset en JSONL propio para evaluar migraciones entre modelos.',
      'Endpoints compatibles con OpenAI / LiteLLM para model routing.',
    ],
  };
}

export interface SprintInput {
  useCase: string;
  unitMetric: string;
  hitlThresholdEur?: number;
}

export function planAiSprint5d(input: SprintInput) {
  const threshold = input.hitlThresholdEur ?? 500;
  return {
    useCase: input.useCase,
    unitMetric: input.unitMetric,
    hitlThresholdEur: threshold,
    days: [
      {
        day: 'Lunes',
        phase: 'Entender',
        objective: `Medir el cost-to-serve actual y cuellos de botella de "${input.useCase}".`,
        deliverable: `Línea base de ${input.unitMetric} y volumen mensual confirmado.`,
      },
      {
        day: 'Martes',
        phase: 'Bocetar',
        objective: 'Separar pasos deterministas (código clásico) de pasos con LLM y fuentes RAG aprobadas.',
        deliverable: 'Diagrama de flujo con permisos ACL y lista de fuentes permitidas.',
      },
      {
        day: 'Miércoles',
        phase: 'Decidir',
        objective: 'Cerrar alcance mínimo viable, runtime, techo diario de tokens y política HITL.',
        deliverable: `Regla de pausa humana obligatoria para acciones > ${threshold} € o irreversibles.`,
      },
      {
        day: 'Jueves',
        phase: 'Prototipar',
        objective: 'Implementar el flujo ejecutable con prompts versionados, trazas append-only y tests.',
        deliverable: 'Prototipo funcional + Golden Dataset inicial (15 casos: normales, ambiguos y adversarios).',
      },
      {
        day: 'Viernes',
        phase: 'Testear',
        objective: 'Validar con usuarios reales, medir groundedness/latencia p95 y pasar Red Teaming.',
        deliverable: 'Decisión Go / No-Go con coste real por tarea y plan 30-60-90.',
      },
    ],
  };
}

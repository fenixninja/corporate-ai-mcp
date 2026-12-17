/* Motores deterministas de QualityOps, AppSec, DORA, RACI y Auditoría Append-Only */

export interface NoiseInput {
  monthlyAlerts: number;
  truePositivePct: number;
  minutesPerTriage: number;
  hourlyRate: number;
  targetTruePositivePct: number;
  escapedBugsPerMonth: number;
  costPerEscapedBug: number;
  currency?: string;
}

export function calculateNoiseAndDefectCost(input: NoiseInput) {
  const cur = input.currency ?? 'EUR';
  const fpRate = Math.max(0, (100 - input.truePositivePct) / 100);
  const fpTarget = Math.max(0, (100 - input.targetTruePositivePct) / 100);

  const annualNoiseHours = input.monthlyAlerts * fpRate * (input.minutesPerTriage / 60) * 12;
  const annualOptimizedHours = input.monthlyAlerts * fpTarget * (input.minutesPerTriage / 60) * 12;
  const annualNoiseCost = annualNoiseHours * input.hourlyRate;
  const annualOptimizedCost = annualOptimizedHours * input.hourlyRate;
  const annualNoiseSavings = Math.max(0, annualNoiseCost - annualOptimizedCost);
  const annualEscapedBugsCost = input.escapedBugsPerMonth * input.costPerEscapedBug * 12;

  return {
    currency: cur,
    annualNoiseHours: Math.round(annualNoiseHours),
    annualNoiseCost: Math.round(annualNoiseCost),
    annualOptimizedCost: Math.round(annualOptimizedCost),
    annualNoiseSavings: Math.round(annualNoiseSavings),
    annualEscapedBugsCost: Math.round(annualEscapedBugsCost),
    totalAnnualQualityDrain: Math.round(annualNoiseCost + annualEscapedBugsCost),
    recommendations: [
      'Activar análisis de alcanzabilidad + EPSS/CISA KEV para eliminar alertas no explotables.',
      'Suprimir falsos positivos versionados en Git con revisión auditable.',
      'Introducir pruebas de contrato y Quality Gates progresivos en Pull Request.',
    ],
  };
}

export interface DoraMaturityInput {
  deployFreqScore: number; // 1..4
  leadTimeScore: number; // 1..4
  changeFailureRateScore: number; // 1..4
  mttrScore: number; // 1..4
  maturityAxes?: {
    cicdQa: number;
    devSecOps: number;
    riskAutomation: number;
    signalQuality: number;
    aiGovernance: number;
    sharedKpis: number;
  };
}

export function evaluateDoraAndMaturity(input: DoraMaturityInput) {
  const doraScore =
    (input.deployFreqScore + input.leadTimeScore + input.changeFailureRateScore + input.mttrScore) / 4;
  let band = 'Inicial';
  let guidance = 'Establece CI/CD básico, tests de humo automáticos y control de secretos en PR.';
  if (doraScore >= 3.5) {
    band = 'Élite';
    guidance = 'Mantén Quality Gates progresivos, red teaming continuo y telemetría de CFR.';
  } else if (doraScore >= 2.6) {
    band = 'Alta';
    guidance = 'Reduce Lead Time con Test Impact Analysis y automatiza rollbacks.';
  } else if (doraScore >= 1.8) {
    band = 'Media';
    guidance = 'Integra SAST alcanzable y pruebas de contrato en PR para bajar la tasa de fallos.';
  }

  const topBench = {
    cicdQa: 8.5,
    devSecOps: 8.2,
    riskAutomation: 8.8,
    signalQuality: 8.5,
    aiGovernance: 8.4,
    sharedKpis: 8.8,
  };
  const labels: Record<keyof typeof topBench, string> = {
    cicdQa: 'CI/CD QA',
    devSecOps: 'DevSecOps',
    riskAutomation: 'Automatización de riesgo',
    signalQuality: 'Calidad de señal (bajo ruido)',
    aiGovernance: 'Gobernanza de IA',
    sharedKpis: 'Cultura y KPIs compartidos',
  };

  let topGaps: Array<{ axis: string; current: number; target: number; gap: number }> = [];
  if (input.maturityAxes) {
    topGaps = (Object.keys(topBench) as Array<keyof typeof topBench>)
      .map((k) => ({
        axis: labels[k],
        current: input.maturityAxes![k],
        target: topBench[k],
        gap: Number((topBench[k] - input.maturityAxes![k]).toFixed(1)),
      }))
      .sort((a, b) => b.gap - a.gap);
  }

  return {
    dora: {
      score: Number(doraScore.toFixed(2)),
      band,
      guidance,
    },
    maturityTopGaps: topGaps.slice(0, 3),
  };
}

export interface RaciRowInput {
  decision: string;
  assignments: Record<string, 'A' | 'R' | 'C' | 'I' | '-'>;
}

export function validateRaciMatrix(rows: RaciRowInput[]) {
  const results = rows.map((row) => {
    const entries = Object.entries(row.assignments);
    const accountables = entries.filter(([, v]) => v === 'A').map(([k]) => k);
    const responsibles = entries.filter(([, v]) => v === 'R').map(([k]) => k);
    const issues: string[] = [];
    if (accountables.length === 0) issues.push('Falta un único Accountable (A): nadie asume la firma final.');
    if (accountables.length > 1) issues.push(`Múltiples Accountable (${accountables.join(', ')}): difumina responsabilidad.`);
    if (responsibles.length === 0) issues.push('Sin Responsible (R): nadie ejecuta la tarea.');
    return {
      decision: row.decision,
      valid: issues.length === 0,
      accountables,
      responsibles,
      issues,
    };
  });

  return {
    allValid: results.every((r) => r.valid),
    totalDecisions: results.length,
    validCount: results.filter((r) => r.valid).length,
    rows: results,
  };
}

export interface AuditTraceInput {
  agentId: string;
  actionType: 'read' | 'draft' | 'crm_write' | 'financial' | 'legal' | 'destructive';
  impactLevel: 'low' | 'medium' | 'high';
}

export function generateAuditTraceSchema(input: AuditTraceInput) {
  const highRisk =
    input.actionType === 'financial' ||
    input.actionType === 'legal' ||
    input.actionType === 'destructive' ||
    input.impactLevel === 'high';
  const medRisk = input.actionType === 'crm_write' || input.impactLevel === 'medium';

  const hitlPolicy = highRisk
    ? {
        mode: 'PAUSA_OBLIGATORIA_HITL',
        approval: 'Responsable de área + doble firma en alto impacto',
        credentialTtl: '5 min (token efímero de un solo uso)',
        logRetention: '5–7 años (almacenamiento WORM append-only)',
      }
    : medRisk
      ? {
          mode: 'EJECUCION_SUPERVISADA',
          approval: 'Confirmación en 1 clic del operador',
          credentialTtl: '10 min',
          logRetention: '1 año (append-only)',
        }
      : {
          mode: 'AUTONOMIA_MONITOREADA',
          approval: 'Ninguna (con circuit breaker y muestreo)',
          credentialTtl: '15 min',
          logRetention: '90 días',
        };

  return {
    hitlPolicy,
    piiRedactionRules: [
      'DNI/NIE/NIF -> [ID_REDACTED]',
      'IBAN / Tarjeta -> [PAYMENT_REDACTED]',
      'Email / Teléfono -> [CONTACT_REDACTED]',
      'API Keys / JWT / Tokens -> [SECRET_REDACTED]',
    ],
    sampleAppendOnlyRecord: {
      trace_id: 'tr_0001',
      session_id: 'ses_example',
      agent_id: input.agentId,
      timestamp_utc: new Date().toISOString(),
      prompt_redacted: 'Solicitud procesada con PII enmascarada antes del LLM.',
      cited_sources: ['politica_interna_v1#sec4'],
      acl_verified: true,
      policy_guardrails_result: 'PASS',
      hitl_gate: hitlPolicy.mode,
      prev_hash: '00000000000000000000000000000000',
      record_signature: 'sha256:<computed_outside_llm>',
    },
  };
}

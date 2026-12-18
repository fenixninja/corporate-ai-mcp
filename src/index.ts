import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import { calculateAiRoi, recommendAgentArchitecture, planAiSprint5d } from './roi.js';
import {
  calculateNoiseAndDefectCost,
  evaluateDoraAndMaturity,
  validateRaciMatrix,
  generateAuditTraceSchema,
} from './qualityops.js';
import { auditRepoQualityops } from './repoAudit.js';
import { assessAgenticPentestReadiness, scoreAiPentestVendor } from './pentest.js';
import { CORPORATE_GLOSSARY, CORPORATE_PROMPTS } from './catalog.js';

const server = new McpServer({
  name: 'corporate-ai-mcp',
  version: '1.1.0',
});

function jsonResult(data: unknown) {
  return {
    content: [{ type: 'text' as const, text: JSON.stringify(data, null, 2) }],
  };
}

// 1. FinOps ROI 36m
server.tool(
  'calculate_ai_roi',
  'Calcula con matemática determinista ROI a 36 meses, payback, cost-to-serve y ahorro por Model Routing + Prompt Caching para proyectos de IA en equipos.',
  {
    preset: z.enum(['conservador', 'equilibrado', 'enterprise']).optional(),
    monthlyTasks: z.number().min(1).optional(),
    humanCostPerTask: z.number().min(0).optional(),
    autonomousRatePct: z.number().min(0).max(100).optional(),
    agentTokenMultiplier: z.number().min(1).max(50).optional(),
    initialInvestment: z.number().min(0).optional(),
    monthlyPlatformCost: z.number().min(0).optional(),
    monthlyMaintenanceCost: z.number().min(0).optional(),
    enableRoutingAndCaching: z.boolean().optional(),
    currency: z.string().optional(),
  },
  async (args) => jsonResult(calculateAiRoi(args))
);

// 2. Architecture & Runtime recommendation
server.tool(
  'recommend_agent_architecture',
  'Recomienda patrón (determinista vs workflow agéntico vs multi-agente), runtime óptimo y controles anti vendor lock-in.',
  {
    volume: z.enum(['bajo', 'medio', 'alto']),
    compliance: z.enum(['estandar', 'alto', 'extremo']),
    teamSize: z.enum(['lean', 'mid', 'enterprise']),
    flowComplexity: z.enum(['determinista', 'workflow', 'multiagente']),
  },
  async (args) => jsonResult(recommendAgentArchitecture(args))
);

// 3. 5-day AI Sprint plan
server.tool(
  'plan_ai_sprint_5d',
  'Genera un plan operativo de Sprint IA de 5 días (Lunes Entender a Viernes Testear) con entregables y umbral HITL.',
  {
    useCase: z.string().min(2),
    unitMetric: z.string().min(2),
    hitlThresholdEur: z.number().min(0).optional(),
  },
  async (args) => jsonResult(planAiSprint5d(args))
);

// 4. Local Read-Only Repository QualityOps Audit
server.tool(
  'audit_repo_qualityops',
  'Audita un repositorio local en modo solo lectura (0 bytes out) evaluando CI/CD, tests, lockfiles, higiene de secretos .env, AppSec y gobernanza.',
  {
    repoPath: z.string().min(1).describe('Ruta absoluta o relativa del repositorio local a auditar'),
  },
  async ({ repoPath }) => jsonResult(auditRepoQualityops(repoPath))
);

// 5. Alert Noise & Escaped Defects Cost Calculator
server.tool(
  'calculate_noise_and_defect_cost',
  'Calcula horas y coste anual del ruido de alertas (falsos positivos AppSec) y fuga de defectos a producción, más el ahorro potencial.',
  {
    monthlyAlerts: z.number().min(0),
    truePositivePct: z.number().min(0).max(100),
    minutesPerTriage: z.number().min(1),
    hourlyRate: z.number().min(1),
    targetTruePositivePct: z.number().min(0).max(100),
    escapedBugsPerMonth: z.number().min(0),
    costPerEscapedBug: z.number().min(0),
    currency: z.string().optional(),
  },
  async (args) => jsonResult(calculateNoiseAndDefectCost(args))
);

// 6. DORA & QualityOps Maturity Evaluator
server.tool(
  'evaluate_dora_and_maturity',
  'Evalúa banda de rendimiento DORA (1..4 por métrica) y detecta las 3 mayores brechas de madurez QualityOps (0..10 por eje).',
  {
    deployFreqScore: z.number().min(1).max(4),
    leadTimeScore: z.number().min(1).max(4),
    changeFailureRateScore: z.number().min(1).max(4),
    mttrScore: z.number().min(1).max(4),
    maturityAxes: z
      .object({
        cicdQa: z.number().min(0).max(10),
        devSecOps: z.number().min(0).max(10),
        riskAutomation: z.number().min(0).max(10),
        signalQuality: z.number().min(0).max(10),
        aiGovernance: z.number().min(0).max(10),
        sharedKpis: z.number().min(0).max(10),
      })
      .optional(),
  },
  async (args) => jsonResult(evaluateDoraAndMaturity(args))
);

// 7. RACI Matrix Validator
server.tool(
  'validate_raci_matrix',
  'Valida una matriz RACI de riesgo de release comprobando que exista exactamente un Accountable (A) y al menos un Responsible (R) por fila.',
  {
    rows: z.array(
      z.object({
        decision: z.string().min(1),
        assignments: z.record(z.enum(['A', 'R', 'C', 'I', '-'])),
      })
    ),
  },
  async ({ rows }) => jsonResult(validateRaciMatrix(rows))
);

// 8. Append-Only Audit Trace & HITL Schema Generator
server.tool(
  'generate_audit_trace_schema',
  'Genera política HITL recomendada, reglas de redacción PII y esquema JSON append-only con prev_hash y record_signature.',
  {
    agentId: z.string().min(1),
    actionType: z.enum(['read', 'draft', 'crm_write', 'financial', 'legal', 'destructive']),
    impactLevel: z.enum(['low', 'medium', 'high']),
  },
  async (args) => jsonResult(generateAuditTraceSchema(args))
);

// 9. Agentic Pentesting Readiness (4 Market Fears vs Engineering Controls)
server.tool(
  'assess_agentic_pentest_readiness',
  'Evalúa si un equipo puede aprobar agentes IA en pentesting/AppSec (saliendo del 55 % Shadow AI) frente a los 4 miedos del mercado 2026: residencia de datos (41 %), límites de scope/ACL (30 %), evidencias append-only (23 %) y control humano HITL (81 %).',
  {
    dataResidencyControl: z.enum(['local_or_eu_private', 'cloud_dpa', 'unverified']),
    scopeAndAclGuardrails: z.enum(['strict_nhi_acl', 'basic_allowlist', 'none']),
    evidenceAuditLog: z.enum(['append_only_hashed', 'standard_logs', 'none']),
    humanSignOffHitl: z.enum(['mandatory_before_action', 'post_review', 'unattended']),
    currentlyUsingUnapprovedAgents: z.boolean().optional(),
  },
  async (args) => jsonResult(assessAgenticPentestReadiness(args))
);

// 10. CISO Vendor Scorecard for AI Pentesting Tools (4 Mandatory Questions)
server.tool(
  'score_ai_pentest_vendor',
  'Audita un proveedor de agentes de pentesting IA con las 4 preguntas obligatorias CISO (destino/modelos de datos, límites de scope y log de acciones, firma humana HITL y evidencia reproducible de profundidad) devolviendo veredicto Go/Pilot/Block.',
  {
    vendorName: z.string().min(1),
    disclosesDataDestinationAndModels: z.boolean(),
    enforcesHardScopeAndActionLog: z.boolean(),
    providesExplicitHumanSignOff: z.boolean(),
    provesDepthWithReproducibleEvidence: z.boolean(),
    supportsLocalOrEuResidency: z.boolean().optional(),
  },
  async (args) => jsonResult(scoreAiPentestVendor(args))
);

// Prompts MCP
server.prompt(
  'executive_business_case',
  'Redacta un memo ejecutivo de 1 página combinando auditoría técnica del repo, coste del ruido y proyección FinOps a 36 meses.',
  {
    useCase: z.string().describe('Caso de uso o flujo objetivo'),
    repoPath: z.string().optional().describe('Ruta local del repositorio para auditar'),
  },
  ({ useCase, repoPath }) => ({
    messages: [
      {
        role: 'user',
        content: {
          type: 'text',
          text:
            `Prepara un Business Case ejecutivo de 1 página para "${useCase}". ` +
            `1) Si existe repoPath (${repoPath || 'no indicado'}), ejecuta audit_repo_qualityops. ` +
            `2) Ejecuta calculate_ai_roi en escenario equilibrado y conservador. ` +
            `3) Ejecuta plan_ai_sprint_5d para aterrizar la primera semana. ` +
            `Presenta números claros, riesgos y decisión recomendada Go/No-Go.`,
        },
      },
    ],
  })
);

server.prompt(
  'pr_ai_security_review',
  'Revisión de seguridad AppSec + QA + OWASP LLM sobre cambios generados con asistencia de IA.',
  {
    language: z.string().describe('Lenguaje principal del cambio'),
    diffSummary: z.string().describe('Resumen o diff del Pull Request'),
  },
  ({ language, diffSummary }) => ({
    messages: [
      {
        role: 'user',
        content: {
          type: 'text',
          text:
            `Actúa como reviewer senior de QualityOps (QA + AppSec) en ${language}. Analiza este cambio:\n\n${diffSummary}\n\n` +
            `Verifica: 1) fallos lógicos y casos límite, 2) SQLi/IDOR/SSRF y permisos mínimos, ` +
            `3) dependencias nuevas contra slopsquatting, 4) si el flujo invoca LLMs, usa generate_audit_trace_schema para proponer el control HITL.`,
        },
      },
    ],
  })
);

// Resources MCP
server.resource('glossary', 'corporate://glossary', async () => ({
  contents: [
    {
      uri: 'corporate://glossary',
      mimeType: 'application/json',
      text: JSON.stringify(CORPORATE_GLOSSARY, null, 2),
    },
  ],
}));

server.resource('prompts-catalog', 'corporate://prompts-catalog', async () => ({
  contents: [
    {
      uri: 'corporate://prompts-catalog',
      mimeType: 'application/json',
      text: JSON.stringify(CORPORATE_PROMPTS, null, 2),
    },
  ],
}));

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((err) => {
  console.error('corporate-ai-mcp fatal error:', err);
  process.exit(1);
});

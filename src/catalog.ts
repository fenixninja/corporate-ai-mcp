/* Recursos estructurados (Glosario y Prompts) expuestos como MCP Resources */

export const CORPORATE_GLOSSARY = [
  { term: 'Repeat Tax', area: 'FinOps & ROI', summary: 'Coste oculto de rehacer integraciones, seguridad y monitoreo desde cero en cada nuevo agente.' },
  { term: 'Cost-to-Serve', area: 'FinOps & ROI', summary: 'Coste unitario real de resolver un ticket/factura combinando automatización IA y escalado humano.' },
  { term: 'Model Routing', area: 'FinOps & ROI', summary: 'Derivar tareas simples a modelos rápidos/baratos y reservar modelos grandes para razonamiento complejo.' },
  { term: 'Prompt Caching', area: 'FinOps & ROI', summary: 'Reutilizar en memoria instrucciones y contexto base compartido para recortar coste de tokens.' },
  { term: 'QualityOps', area: 'QualityOps', summary: 'Convergencia de QA, AppSec y DevOps con Quality Gates unificados y KPIs compartidos.' },
  { term: 'EPSS + CISA KEV', area: 'AppSec', summary: 'Priorización de vulnerabilidades según probabilidad real de explotación y catálogo activamente explotado.' },
  { term: 'Slopsquatting', area: 'IA & AppSec', summary: 'Ataque que registra paquetes con nombres frecuentemente alucinados por asistentes de código IA.' },
  { term: 'Human-in-the-Loop (HITL)', area: 'Gobernanza', summary: 'Pausa obligatoria para aprobación humana antes de acciones de alto impacto económico o legal.' },
  { term: 'Append-Only Audit Log', area: 'Gobernanza', summary: 'Registro externo inalterable encadenado con prev_hash y firma SHA-256 fuera del LLM.' },
  { term: 'Golden Dataset', area: 'QA & Evals', summary: 'Colección versionada de casos reales, ambiguos y adversarios para detectar regresiones en CI/CD.' },
];

export const CORPORATE_PROMPTS = [
  {
    id: 'finops-business-case',
    area: 'FinOps & ROI',
    title: 'Business Case y Cost-to-Serve',
    template: 'Con [VOLUMEN_MENSUAL] tareas, coste humano [COSTE_€]/tarea y tasa autónoma [TASA_%], calcula cost-to-serve antes/después, multiplicador de tokens y payback para [FLUJO].',
  },
  {
    id: 'pr-ai-security-audit',
    area: 'QualityOps & AppSec',
    title: 'Auditoría de PR generado con IA',
    template: 'Revisa este diff [DIFF] en [LENGUAJE]. Detecta fallos lógicos, casos límite sin cubrir, vulnerabilidades (SQLi, IDOR, SSRF) y dependencias sospechosas de slopsquatting.',
  },
  {
    id: 'hitl-system-prompt',
    area: 'Gobernanza IA',
    title: 'System Prompt con límites y pausa HITL',
    template: 'Eres un agente para [DOMINIO]. Herramientas permitidas: [LISTA]. Si el importe supera [UMBRAL_€] o faltan datos, detente y solicita aprobación humana (HITL).',
  },
  {
    id: 'quality-gate-ci',
    area: 'QualityOps',
    title: 'Quality Gate progresivo en CI/CD',
    template: 'Diseña un workflow YAML para [GITHUB_ACTIONS/GITLAB] con tests unitarios, contrato, SAST alcanzable, SCA (EPSS/KEV) y SBOM firmado bloqueando críticos/altos.',
  },
];

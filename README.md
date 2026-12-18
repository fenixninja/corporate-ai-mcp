# corporate-ai-mcp

Servidor **MCP (Model Context Protocol)** **100 % local y determinista (`0 bytes out`)** del ecosistema **[corporate.fenix.ninja](https://corporate.fenix.ninja/)**.

Lleva las calculadoras de **FinOps ROI (`ROI-AI`)** y las auditorías de **QualityOps & AppSec (`QualityOps 2026`)** directamente a tu IDE (Cursor, Claude Desktop, VS Code, Windsurf, Antigravity).

## Qué incluye
- **10 Tools deterministas:**
  1. `calculate_ai_roi` — ROI a 36 meses, payback, `cost-to-serve` y ahorro por Model Routing + Prompt Caching.
  2. `recommend_agent_architecture` — Determinista vs. Workflow agéntico vs. Multi-agente + runtime óptimo y checklist anti *vendor lock-in*.
  3. `plan_ai_sprint_5d` — Plan ejecutable de Sprint IA de 5 días (*Lunes Entender → Viernes Testear*).
  4. `audit_repo_qualityops` — Auditoría determinista local (solo lectura) de CI/CD, tests, lockfiles, `.env`, AppSec y gobernanza.
  5. `calculate_noise_and_defect_cost` — Coste anual de falsos positivos de seguridad y fuga de defectos a producción.
  6. `evaluate_dora_and_maturity` — Banda DORA + top 3 brechas en madurez QualityOps (6 ejes).
  7. `validate_raci_matrix` — Validación de matriz RACI de riesgo de release (exactamente 1 *Accountable* por decisión).
  8. `generate_audit_trace_schema` — Esquema JSON `append-only` con `prev_hash`, redacción PII y política HITL.
  9. `assess_agentic_pentest_readiness` — Evalúa preparación para aprobar agentes en AppSec/pentesting frente a los 4 miedos del mercado 2026 (privacidad 41 %, scope/ACL 30 %, evidencias `append-only` 23 %, HITL 81 % y Shadow AI 55 %).
  10. `score_ai_pentest_vendor` — Scorecard CISO de las 4 preguntas obligatorias a proveedores de pentesting IA con veredicto (`APPROVE_WITH_HITL` / `CONDITIONAL_PILOT` / `BLOCK_VENDOR`).
- **2 Prompts MCP:** `executive_business_case` y `pr_ai_security_review`.
- **2 Resources MCP:** `corporate://glossary` y `corporate://prompts-catalog`.

## Instalación rápida (`stdio`)

### Con `npx` (cuando esté publicado en npm) o desde GitHub:
```json
{
  "mcpServers": {
    "corporate-ai": {
      "command": "npx",
      "args": ["-y", "github:fenixninja/corporate-ai-mcp"]
    }
  }
}
```

### En local (desarrollo / build):
```bash
npm install
npm run build
npm test
```

## Ecosistema `fenix.ninja`
- Hub Corporativo: https://corporate.fenix.ninja/
- ROI-AI: https://roi-ai.corporate.fenix.ninja/
- QualityOps 2026: https://qualityops.corporate.fenix.ninja/
- Europa (EU AI Act) & `eu-ai-act-mcp`: https://europa.fenix.ninja/herramientas/mcp

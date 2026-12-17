/* Auditor determinista local (solo lectura, 0 bytes out) de repositorios para QualityOps */

import fs from 'node:fs';
import path from 'node:path';

export interface AuditCheck {
  id: string;
  area: 'CI/CD' | 'QA' | 'AppSec' | 'Supply Chain' | 'IA Gov';
  passed: boolean;
  weight: number;
  evidence: string;
  remediation: string;
}

function existsAny(root: string, relPaths: string[]): string | null {
  for (const rel of relPaths) {
    const full = path.join(root, rel);
    if (fs.existsSync(full)) return rel;
  }
  return null;
}

function readTextSafe(filePath: string): string {
  try {
    return fs.readFileSync(filePath, 'utf-8');
  } catch {
    return '';
  }
}

export function auditRepoQualityops(repoPath: string) {
  const resolved = path.resolve(repoPath);
  if (!fs.existsSync(resolved) || !fs.statSync(resolved).isDirectory()) {
    throw new Error(`La ruta no existe o no es un directorio: ${resolved}`);
  }

  const entries = fs.readdirSync(resolved);
  const checks: AuditCheck[] = [];

  // 1. CI/CD pipeline
  const ciFound = existsAny(resolved, ['.github/workflows', '.gitlab-ci.yml', 'Jenkinsfile', '.circleci/config.yml']);
  checks.push({
    id: 'cicd_pipeline',
    area: 'CI/CD',
    passed: Boolean(ciFound),
    weight: 18,
    evidence: ciFound ? `Detectado ${ciFound}` : 'No se detectó pipeline de CI/CD en raíz.',
    remediation: 'Añadir workflow CI (GitHub Actions / GitLab CI) que ejecute tests y SAST en cada PR.',
  });

  // 2. Automated tests
  const testFound = existsAny(resolved, ['test', 'tests', '__tests__', 'spec', 'pytest.ini', 'vitest.config.ts', 'jest.config.js', 'playwright.config.ts']);
  checks.push({
    id: 'automated_tests',
    area: 'QA',
    passed: Boolean(testFound),
    weight: 18,
    evidence: testFound ? `Detectado ${testFound}` : 'No se encontró directorio ni configuración estándar de tests.',
    remediation: 'Añadir suite mínima de tests unitarios/contrato ejecutada en CI antes de merge.',
  });

  // 3. Lockfile / Supply Chain reproducibility
  const lockFound = existsAny(resolved, ['package-lock.json', 'pnpm-lock.yaml', 'yarn.lock', 'uv.lock', 'poetry.lock', 'requirements.txt', 'Cargo.lock', 'go.sum']);
  checks.push({
    id: 'dependency_lockfile',
    area: 'Supply Chain',
    passed: Boolean(lockFound),
    weight: 14,
    evidence: lockFound ? `Detectado ${lockFound}` : 'Sin lockfile de dependencias detectado.',
    remediation: 'Fijar dependencias con lockfile y generar SBOM CycloneDX/SPDX en release.',
  });

  // 4. Secret hygiene (.gitignore ignores .env and no committed .env)
  const gitignoreText = readTextSafe(path.join(resolved, '.gitignore'));
  const ignoresEnv = /(^|\n)\s*\.env(\s|$|\*)/m.test(gitignoreText);
  const envCommittedRisk = fs.existsSync(path.join(resolved, '.env')) && !ignoresEnv;
  checks.push({
    id: 'secret_hygiene',
    area: 'AppSec',
    passed: ignoresEnv && !envCommittedRisk,
    weight: 18,
    evidence: envCommittedRisk
      ? 'Existe .env local y .gitignore no lo excluye explícitamente.'
      : ignoresEnv
        ? '.gitignore excluye .env correctamente.'
        : 'No se encontró regla .env en .gitignore.',
    remediation: 'Añadir .env a .gitignore y activar escaneo de secretos en pre-commit / CI.',
  });

  // 5. Security / Dependency automation (Dependabot, CodeQL, SECURITY.md, Trivy, Semgrep)
  const secFound = existsAny(resolved, ['.github/dependabot.yml', '.github/dependabot.yaml', 'SECURITY.md', '.semgrep.yml', '.trivyignore', '.snyk']);
  checks.push({
    id: 'appsec_automation',
    area: 'AppSec',
    passed: Boolean(secFound),
    weight: 16,
    evidence: secFound ? `Detectado ${secFound}` : 'Sin configuración explícita de AppSec/SCA (Dependabot, Semgrep, SECURITY.md).',
    remediation: 'Activar Dependabot/SCA con priorización EPSS/KEV y SAST alcanzable en PR.',
  });

  // 6. Governance / Architecture docs (AGENTS.md, README.md, docs/)
  const govFound = existsAny(resolved, ['AGENTS.md', 'docs', 'ARCHITECTURE.md', 'README.md']);
  checks.push({
    id: 'governance_docs',
    area: 'IA Gov',
    passed: Boolean(govFound),
    weight: 16,
    evidence: govFound ? `Detectado ${govFound}` : 'Falta documentación de arquitectura o reglas operativas.',
    remediation: 'Documentar arquitectura, límites de agentes, ownership RACI y checklist de producción.',
  });

  const score = checks.reduce((acc, c) => acc + (c.passed ? c.weight : 0), 0);
  const gaps = checks.filter((c) => !c.passed);

  return {
    repoPath: resolved,
    topLevelEntriesCount: entries.length,
    qualityOpsScore: score,
    band: score >= 80 ? 'Maduro' : score >= 50 ? 'En transición' : 'Inicial (alto riesgo)',
    checks,
    priorityGaps: gaps.slice(0, 3).map((g) => ({
      id: g.id,
      area: g.area,
      action: g.remediation,
    })),
    privacyGuarantee: 'Auditoría ejecutada 100% en local (solo lectura, 0 bytes enviados a terceros).',
  };
}

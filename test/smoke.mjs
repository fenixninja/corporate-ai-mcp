import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const bin = path.join(root, 'dist', 'index.js');

const proc = spawn(process.execPath, [bin], { stdio: ['pipe', 'pipe', 'pipe'] });
let buffer = '';
const pending = new Map();

proc.stdout.on('data', (chunk) => {
  buffer += chunk.toString('utf-8');
  let idx;
  while ((idx = buffer.indexOf('\n')) !== -1) {
    const line = buffer.slice(0, idx).trim();
    buffer = buffer.slice(idx + 1);
    if (!line) continue;
    const msg = JSON.parse(line);
    if (msg.id !== undefined && pending.has(msg.id)) {
      pending.get(msg.id)(msg);
      pending.delete(msg.id);
    }
  }
});

let nextId = 1;
function rpc(method, params = {}) {
  const id = nextId++;
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`Timeout waiting for ${method}`)), 8000);
    pending.set(id, (msg) => {
      clearTimeout(timer);
      if (msg.error) reject(new Error(JSON.stringify(msg.error)));
      else resolve(msg.result);
    });
    proc.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n');
  });
}

try {
  const init = await rpc('initialize', {
    protocolVersion: '2024-11-05',
    capabilities: {},
    clientInfo: { name: 'smoke-test', version: '1.0.0' },
  });
  assert.equal(init.serverInfo.name, 'corporate-ai-mcp');

  const toolsRes = await rpc('tools/list');
  assert.equal(toolsRes.tools.length, 10, `Expected 10 tools, got ${toolsRes.tools.length}`);

  const promptsRes = await rpc('prompts/list');
  assert.equal(promptsRes.prompts.length, 2);

  const resourcesRes = await rpc('resources/list');
  assert.equal(resourcesRes.resources.length, 2);

  // Test calculate_ai_roi
  const roiRes = await rpc('tools/call', {
    name: 'calculate_ai_roi',
    arguments: { preset: 'equilibrado' },
  });
  const roiData = JSON.parse(roiRes.content[0].text);
  assert.ok(roiData.metrics.roi36mPct > 200);

  // Test audit_repo_qualityops on this repo itself
  const auditRes = await rpc('tools/call', {
    name: 'audit_repo_qualityops',
    arguments: { repoPath: root },
  });
  const auditData = JSON.parse(auditRes.content[0].text);
  assert.ok(auditData.qualityOpsScore >= 50);

  // Test validate_raci_matrix
  const raciRes = await rpc('tools/call', {
    name: 'validate_raci_matrix',
    arguments: {
      rows: [
        { decision: 'Release Go/No-Go', assignments: { CTO: 'A', QA: 'R', AppSec: 'C' } },
      ],
    },
  });
  const raciData = JSON.parse(raciRes.content[0].text);
  assert.equal(raciData.allValid, true);

  // Test generate_audit_trace_schema
  const traceRes = await rpc('tools/call', {
    name: 'generate_audit_trace_schema',
    arguments: { agentId: 'fin_refund_v2', actionType: 'financial', impactLevel: 'high' },
  });
  const traceData = JSON.parse(traceRes.content[0].text);
  assert.equal(traceData.hitlPolicy.mode, 'PAUSA_OBLIGATORIA_HITL');

  // Test assess_agentic_pentest_readiness
  const readyRes = await rpc('tools/call', {
    name: 'assess_agentic_pentest_readiness',
    arguments: {
      dataResidencyControl: 'local_or_eu_private',
      scopeAndAclGuardrails: 'strict_nhi_acl',
      evidenceAuditLog: 'append_only_hashed',
      humanSignOffHitl: 'mandatory_before_action',
      currentlyUsingUnapprovedAgents: false,
    },
  });
  const readyData = JSON.parse(readyRes.content[0].text);
  assert.equal(readyData.readinessBand, 'APPROVED_FOR_PRODUCTION');
  assert.equal(readyData.scorePct, 100);
  assert.equal(readyData.objectionToEngineeringMap.length, 4);

  // Test score_ai_pentest_vendor
  const vendorRes = await rpc('tools/call', {
    name: 'score_ai_pentest_vendor',
    arguments: {
      vendorName: 'DemoSecAI',
      disclosesDataDestinationAndModels: true,
      enforcesHardScopeAndActionLog: true,
      providesExplicitHumanSignOff: false,
      provesDepthWithReproducibleEvidence: true,
      supportsLocalOrEuResidency: true,
    },
  });
  const vendorData = JSON.parse(vendorRes.content[0].text);
  assert.equal(vendorData.verdict, 'CONDITIONAL_PILOT');
  assert.equal(vendorData.score, '3/4');

  console.log('SMOKE TEST PASSED: 10 tools, 2 prompts, 2 resources, all JSON-RPC calls OK!');
} finally {
  proc.kill();
}

#!/usr/bin/env node
// Find operators that are CURRENTLY in a given on-chain state, so you can pick a real operator to
// screenshot instead of guessing ids. Reads only contract state (no CL/IPFS/off-chain data).
//
// Examples:
//   node find-operators.mjs --list-states
//   node find-operators.mjs --module csm --with exited,deposited --limit 5
//   node find-operators.mjs --rpc http://127.0.0.1:8547 --module cm --with type:CM_DO --json
//   node find-operators.mjs --module csm02 --counts          # operators per state (verifiability overview)
//
// RPC: <origin>/api/rpc?chainId=<id> (the app proxy: no multicall3, JSON-RPC batches capped at 20)
// or --rpc <url> (e.g. an anvil fork; batches of 100). ABIs/addresses come from the installed
// @lidofinance/lido-csm-sdk subpaths (/abi, /common) so the script works with plain node.
// --module all: addresses with operators in >=2 modules on the chain, e.g.
//   node find-operators.mjs --module all [--rpc http://127.0.0.1:8547] [--min-modules 2] [--json]
//
// Deps (viem, SDK) resolve from the repo in cwd, so run from the repo root.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { detectAppConfig, setQuietLogs, log, repoImport, DEFAULT_MODULE, ORIGIN } from './lib.mjs';

const { encodeFunctionData, decodeFunctionResult, zeroAddress, formatEther } = await repoImport('viem');
const { AccountingAbi, CSModuleAbi, CuratedModuleAbi, MetaRegistryAbi } = await repoImport('@lidofinance/lido-csm-sdk/abi');
const { MODULE_CONFIG, OPERATOR_TYPE_INFO } = await repoImport('@lidofinance/lido-csm-sdk/common');

const MODULES = { csm: 'CSM', csm02: 'CSM_02', csm_02: 'CSM_02', cm: 'CM' };
const SHORT = { CSM: 'csm', CSM_02: 'csm02', CM: 'cm' };
const eq = (a, b) => a?.toLowerCase() === b?.toLowerCase();
const eth = (v) => Number(Number(formatEther(v)).toFixed(4)).toString();

// needs: which data group a state reads. module = getNodeOperator (+ all-operator address index),
// bond = Accounting reads, claimer = Accounting.getCustomRewardsClaimer, group = MetaRegistry (CM only).
const STATES = {
  'has-keys': { needs: 'module', doc: 'totalAddedKeys > 0', test: (d) => d.op.totalAddedKeys > 0n, show: (d) => `added=${d.op.totalAddedKeys}` },
  'no-keys': { needs: 'module', doc: 'totalAddedKeys == 0', test: (d) => d.op.totalAddedKeys === 0n, show: () => 'added=0' },
  deposited: { needs: 'module', doc: 'totalDepositedKeys > 0', test: (d) => d.op.totalDepositedKeys > 0n, show: (d) => `deposited=${d.op.totalDepositedKeys}` },
  active: { needs: 'module', doc: 'deposited - exited - withdrawn > 0 (on-chain active keys)', test: (d) => d.active > 0n, show: (d) => `active=${d.active}` },
  depositable: { needs: 'module', doc: 'depositableValidatorsCount > 0', test: (d) => d.op.depositableValidatorsCount > 0n, show: (d) => `depositable=${d.op.depositableValidatorsCount}` },
  queued: { needs: 'module', doc: 'enqueuedCount > 0 (keys in the deposit queue)', test: (d) => d.op.enqueuedCount > 0n, show: (d) => `enqueued=${d.op.enqueuedCount}` },
  unvetted: { needs: 'module', doc: 'totalVettedKeys < totalAddedKeys (keys not vetted, e.g. after removal/invalid)', test: (d) => d.op.totalVettedKeys < d.op.totalAddedKeys, show: (d) => `vetted=${d.op.totalVettedKeys}/${d.op.totalAddedKeys}` },
  exited: { needs: 'module', doc: 'totalExitedKeys > 0', test: (d) => d.op.totalExitedKeys > 0n, show: (d) => `exited=${d.op.totalExitedKeys}` },
  withdrawn: { needs: 'module', doc: 'totalWithdrawnKeys > 0', test: (d) => d.op.totalWithdrawnKeys > 0n, show: (d) => `withdrawn=${d.op.totalWithdrawnKeys}` },
  stuck: { needs: 'module', doc: 'stuckValidatorsCount > 0 (legacy; usually 0 in current contracts)', test: (d) => d.op.stuckValidatorsCount > 0n, show: (d) => `stuck=${d.op.stuckValidatorsCount}` },
  'target-limit': { needs: 'module', doc: 'targetLimitMode > 0', test: (d) => d.op.targetLimitMode > 0n, show: (d) => `mode=${d.op.targetLimitMode} limit=${d.op.targetLimit}` },
  'proposed-manager': { needs: 'module', doc: 'proposedManagerAddress != 0', test: (d) => d.op.proposedManagerAddress !== zeroAddress, show: (d) => `proposedManager=${d.op.proposedManagerAddress}` },
  'proposed-rewards': { needs: 'module', doc: 'proposedRewardAddress != 0', test: (d) => d.op.proposedRewardAddress !== zeroAddress, show: (d) => `proposedRewards=${d.op.proposedRewardAddress}` },
  'split-addresses': { needs: 'module', doc: 'managerAddress != rewardAddress', test: (d) => !eq(d.op.managerAddress, d.op.rewardAddress), show: (d) => `rewards=${d.op.rewardAddress}` },
  'extended-permissions': { needs: 'module', doc: 'extendedManagerPermissions == true', test: (d) => d.op.extendedManagerPermissions, show: () => 'extended=true' },
  'priority-queue-used': { needs: 'module', doc: 'usedPriorityQueue == true', test: (d) => d.op.usedPriorityQueue, show: () => 'usedPriorityQueue=true' },
  'multi-operator': { needs: 'module', doc: 'manager or rewards address controls >1 operator in this module (cross-module: --module all)', test: (d) => d.addrOps > 1, show: (d) => `ops-for-address=${d.addrOps}` },
  'custom-claimer': { needs: 'claimer', doc: 'Accounting.getCustomRewardsClaimer != 0', test: (d) => !!d.claimer && d.claimer !== zeroAddress, show: (d) => `claimer=${d.claimer}` },
  'locked-bond': { needs: 'bond', doc: 'active lock: getLockedBond > 0 and getLockedBondInfo.until > block time', test: (d) => d.locked > 0n && !d.lockExpired, show: (d) => `locked=${eth(d.locked)} ETH` },
  'expired-lock': { needs: 'bond', doc: 'lock still recorded but past its until (dashboard shows "Unlock bond")', test: (d) => d.locked > 0n && d.lockExpired, show: (d) => `expiredLock=${eth(d.locked)} ETH` },
  'insufficient-bond': { needs: 'bond', doc: 'getUnbondedKeysCount > 0 or getBondDebt > 0', test: (d) => d.unbonded > 0n || d.debt > 0n, show: (d) => `unbondedKeys=${d.unbonded} debt=${eth(d.debt)} ETH` },
  'bond-debt': { needs: 'bond', doc: 'Accounting.getBondDebt > 0', test: (d) => d.debt > 0n, show: (d) => `debt=${eth(d.debt)} ETH` },
  'excess-bond': { needs: 'bond', doc: 'getBondSummary current > required', test: (d) => d.current > d.required, show: (d) => `excess=${eth(d.current - d.required)} ETH` },
  'in-group': { needs: 'group', doc: 'CM only: MetaRegistry.getNodeOperatorGroupId != NO_GROUP_ID', test: (d) => d.groupId != null && d.groupId !== d.noGroupId, show: (d) => `group=${d.groupId}` },
  'type:<name|curveId>': { needs: 'bond', doc: 'bond curve id matches an operator type (e.g. type:CSM_ICS, type:ICS, type:2) via Accounting.getBondCurveId', test: null, show: null },
};
const SKIPPED = {
  'claimable-rewards': 'needs the IPFS rewards tree',
  slashed: 'needs CL / VEBO data',
  'exit-requested': 'needs CL / VEBO data',
  'key-status (unbonded/depositable per key, strikes)': 'needs Keys API / CL / IPFS strikes tree',
  'node-operator-name/metadata': 'off-chain / MetaRegistry events',
};

const argv = process.argv.slice(2);
const USAGE = readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').filter((l, i) => i > 0 && l.startsWith('//')).map((l) => l.replace(/^\/\/ ?/, '')).join('\n');
const flag = (n, d) => {
  const i = argv.indexOf(`--${n}`);
  return i === -1 ? d : argv[i + 1];
};
const has = (n) => argv.includes(`--${n}`);

const listStates = () => {
  console.info('Derivable states (on-chain only):');
  for (const [k, v] of Object.entries(STATES)) console.info(`  ${k.padEnd(22)} ${v.doc}`);
  console.info('\nNot supported:');
  for (const [k, v] of Object.entries(SKIPPED)) console.info(`  ${k.padEnd(22)} ${v}`);
};

const createRpc = (url, batchSize, concurrency) => {
  const post = async (body, attempt = 0) => {
    const res = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
    const text = await res.text();
    let json;
    try {
      json = JSON.parse(text);
    } catch {
      json = text;
    }
    if (!res.ok || !Array.isArray(json)) {
      if (attempt < 4) {
        await new Promise((r) => setTimeout(r, 500 * 2 ** attempt));
        return post(body, attempt + 1);
      }
      throw new Error(`RPC ${url}: ${typeof json === 'string' ? json : JSON.stringify(json).slice(0, 200)}`);
    }
    return json;
  };
  // calls: [{to, data}] -> array of hex | null (null = reverted / failed)
  const batchCall = async (calls) => {
    const out = new Array(calls.length).fill(null);
    const chunks = [];
    for (let i = 0; i < calls.length; i += batchSize) chunks.push(i);
    let next = 0;
    const worker = async () => {
      while (next < chunks.length) {
        const start = chunks[next++];
        const slice = calls.slice(start, start + batchSize);
        const body = slice.map((c, i) => ({ jsonrpc: '2.0', id: i, method: 'eth_call', params: [{ to: c.to, data: c.data }, 'latest'] }));
        for (const r of await post(body)) if (r.result && r.result !== '0x') out[start + r.id] = r.result;
      }
    };
    await Promise.all(Array.from({ length: Math.min(concurrency, chunks.length) }, worker));
    return out;
  };
  const single = async (to, data) => (await batchCall([{ to, data }]))[0];
  const chainId = async () => {
    const r = await post([{ jsonrpc: '2.0', id: 0, method: 'eth_chainId', params: [] }]);
    return Number(r[0].result);
  };
  const blockTimestamp = async () => {
    try {
      const r = await post([{ jsonrpc: '2.0', id: 0, method: 'eth_getBlockByNumber', params: ['latest', false] }]);
      return BigInt(r[0].result.timestamp);
    } catch {
      return BigInt(Math.floor(Date.now() / 1000));
    }
  };
  return { batchCall, single, chainId, blockTimestamp };
};

const callOf = (to, abi, functionName, args = []) => ({ to, data: encodeFunctionData({ abi, functionName, args }) });
const decode = (abi, functionName, data) => {
  if (!data) return null;
  try {
    return decodeFunctionResult({ abi, functionName, data });
  } catch {
    return null;
  }
};

// A failed read would otherwise decode to null -> 0 operators; forks occasionally error on a cold upstream fetch.
const readCount = async (rpc, moduleAddr, abi) => {
  for (let attempt = 0; attempt < 3; attempt++) {
    const count = decode(abi, 'getNodeOperatorsCount', await rpc.single(moduleAddr, encodeFunctionData({ abi, functionName: 'getNodeOperatorsCount' })));
    if (count != null) return Number(count);
    await new Promise((r) => setTimeout(r, 1000 * (attempt + 1)));
  }
  throw new Error(`getNodeOperatorsCount failed on ${moduleAddr} (RPC error) — re-run`);
};

// Per-operator reads fail transiently (e.g. right after an anvil revert): retry the failed subset.
const callRetry = async (rpc, calls, rounds = 3) => {
  const out = await rpc.batchCall(calls);
  for (let round = 1; round <= rounds; round++) {
    const idx = out.flatMap((v, i) => (v == null ? [i] : []));
    if (!idx.length) break;
    await new Promise((r) => setTimeout(r, 500 * round));
    const res = await rpc.batchCall(idx.map((i) => calls[i]));
    idx.forEach((i, j) => (out[i] = res[j]));
  }
  return out;
};

const warnDropped = (failures) => {
  const total = Object.values(failures).reduce((a, b) => a + b, 0);
  if (total) console.error(`[find-operators] WARNING: ${total} per-operator reads still failed after retries and were DROPPED — results incomplete: ${JSON.stringify(failures)}`);
};

// Addresses (manager or rewards) holding operators in >=2 modules deployed on the chain.
const crossModule = async (rpc, chainId, json) => {
  const minModules = Number(flag('min-modules') ?? 2);
  const byAddr = new Map();
  const counts = {};
  const dropped = {};
  for (const [module, perChain] of Object.entries(MODULE_CONFIG)) {
    const cfg = perChain[chainId];
    if (!cfg) continue;
    const A = cfg.contractAddresses;
    const moduleAddr = A.csModule ?? A.curatedModule;
    const abi = A.csModule ? CSModuleAbi : CuratedModuleAbi;
    const count = await readCount(rpc, moduleAddr, abi);
    counts[SHORT[module]] = count;
    log(`${module}: ${count} operators`);
    const ids = Array.from({ length: count }, (_, i) => BigInt(i));
    const raw = await callRetry(rpc, ids.map((id) => callOf(moduleAddr, abi, 'getNodeOperator', [id])));
    const failed = raw.filter((r) => r == null).length;
    if (failed) dropped[`${module}.getNodeOperator`] = failed;
    ids.forEach((id, i) => {
      const op = decode(abi, 'getNodeOperator', raw[i]);
      if (!op) return;
      const roles = new Map();
      for (const [role, a] of [['manager', op.managerAddress], ['rewards', op.rewardAddress]]) {
        const k = a.toLowerCase();
        roles.set(k, [...(roles.get(k) ?? []), role]);
      }
      for (const [k, rs] of roles) {
        if (!byAddr.has(k)) byAddr.set(k, []);
        byAddr.get(k).push({ module: SHORT[module], id: Number(id), roles: rs });
      }
    });
  }
  warnDropped(dropped);
  const rows = [...byAddr.entries()]
    .map(([address, ops]) => ({ address, modules: new Set(ops.map((o) => o.module)).size, ops }))
    .filter((r) => r.modules >= minModules)
    .sort((a, b) => b.modules - a.modules || b.ops.length - a.ops.length);
  if (json) {
    console.info(JSON.stringify({ chainId, operators: counts, minModules, addresses: rows.map((r) => ({ ...r, modules: undefined, moduleCount: r.modules })) }, null, 2));
    return;
  }
  log(`${rows.length} address(es) with operators in >=${minModules} modules (chain ${chainId})`);
  for (const r of rows) console.info(`${r.address}  ${r.ops.map((o) => `${o.module}#${o.id}(${o.roles.join('+')})`).join(' ')}`);
};

const main = async () => {
  if (has('help') || argv.includes('-h')) return console.info(USAGE);
  if (has('list-states')) return listStates();
  const json = has('json');
  if (json) setQuietLogs();

  const origin = flag('url') || ORIGIN;
  const rpcFlag = flag('rpc');
  const moduleKey = (flag('module') || DEFAULT_MODULE).toLowerCase();

  let chainId = flag('chain') ? Number(flag('chain')) : null;
  let rpcUrl = rpcFlag;
  if (!rpcUrl) {
    chainId ??= (await detectAppConfig(origin)).chainId;
    rpcUrl = `${origin.replace(/\/$/, '')}/api/rpc?chainId=${chainId}`;
  }
  const batchSize = Number(flag('batch')) || (rpcFlag ? 100 : 20);
  const rpc = createRpc(rpcUrl, batchSize, Number(flag('concurrency')) || 6);
  chainId ??= await rpc.chainId();

  if (moduleKey === 'all') {
    log(`module=all chain=${chainId} via ${rpcUrl}`);
    return crossModule(rpc, chainId, json);
  }
  const module = MODULES[moduleKey];
  if (!module) throw new Error(`Unknown --module "${moduleKey}" — use csm|csm02|cm|all`);

  const cfg = MODULE_CONFIG[module]?.[chainId];
  if (!cfg) throw new Error(`${module} is not deployed on chain ${chainId} (SDK MODULE_CONFIG)`);
  const A = cfg.contractAddresses;
  const moduleAddr = A.csModule ?? A.curatedModule;
  const moduleAbi = A.csModule ? CSModuleAbi : CuratedModuleAbi;
  const accAddr = A.accounting;
  log(`module=${module} chain=${chainId} via ${rpcUrl} (batch ${batchSize})`);

  const withSpecs = (flag('with') || '').split(',').map((s) => s.trim()).filter(Boolean);
  const wantCounts = has('counts');
  const limit = Number(flag('limit') ?? 10);

  const typeByCurve = new Map(
    Object.entries(OPERATOR_TYPE_INFO)
      .filter(([, v]) => v.module === module && v.curveId[chainId] !== undefined)
      .map(([name, v]) => [v.curveId[chainId], name]),
  );
  const resolveType = (spec) => {
    const s = spec.toUpperCase();
    if (/^\d+$/.test(s)) return BigInt(s);
    for (const [curve, name] of typeByCurve) if (name === s || name.split('_').slice(1).join('_') === s) return curve;
    throw new Error(`Unknown operator type "${spec}" for ${module}; known: ${[...typeByCurve].map(([c, n]) => `${n}(${c})`).join(', ')}`);
  };

  const active = [];
  for (const spec of withSpecs) {
    if (spec.toLowerCase().startsWith('type:')) {
      const curve = resolveType(spec.slice(5));
      active.push({ key: spec, needs: 'bond', test: (d) => d.curveId === curve, show: (d) => `type=${typeByCurve.get(d.curveId) ?? '?'} curve=${d.curveId}` });
    } else if (STATES[spec] && STATES[spec].test) {
      active.push({ key: spec, ...STATES[spec] });
    } else if (spec === 'enqueued') {
      active.push({ key: spec, ...STATES.queued });
    } else {
      throw new Error(`Unknown state "${spec}" — run --list-states`);
    }
  }
  const countKeys = wantCounts ? Object.keys(STATES).filter((k) => STATES[k].test) : [];
  if (wantCounts) for (const k of countKeys) if (!active.some((a) => a.key === k)) active.push({ key: k, ...STATES[k], countOnly: true });
  if (wantCounts) for (const [curve, name] of typeByCurve) active.push({ key: `type:${name}`, needs: 'bond', countOnly: true, test: (d) => d.curveId === curve, show: () => '' });

  // viem decodes narrow uints (uint32/uint64) to number; normalise so comparisons against 0n are uniform
  const normalizeOp = (op) => op && Object.fromEntries(Object.entries(op).map(([k, v]) => [k, typeof v === 'number' ? BigInt(v) : v]));
  const failures = {};
  const note = (name, v) => {
    if (v == null) failures[name] = (failures[name] || 0) + 1;
    return v;
  };

  const count = await readCount(rpc, moduleAddr, moduleAbi);
  log(`operators: ${count}`);
  const ids = Array.from({ length: count }, (_, i) => BigInt(i));

  const opRaw = await callRetry(rpc,ids.map((id) => callOf(moduleAddr, moduleAbi, 'getNodeOperator', [id])));
  let rows = ids.map((id, i) => ({ id, op: note('getNodeOperator', normalizeOp(decode(moduleAbi, 'getNodeOperator', opRaw[i]))) })).filter((r) => r.op);
  const addrCount = new Map();
  for (const r of rows)
    for (const a of new Set([r.op.managerAddress.toLowerCase(), r.op.rewardAddress.toLowerCase()])) addrCount.set(a, (addrCount.get(a) || 0) + 1);
  for (const r of rows) {
    r.active = r.op.totalDepositedKeys - r.op.totalExitedKeys - r.op.totalWithdrawnKeys;
    r.addrOps = Math.max(addrCount.get(r.op.managerAddress.toLowerCase()), addrCount.get(r.op.rewardAddress.toLowerCase()));
  }

  const now = await rpc.blockTimestamp();

  const loaders = {
    bond: async (rs) => {
      const fns = ['getBondSummary', 'getLockedBond', 'getBondDebt', 'getBondCurveId', 'getUnbondedKeysCount', 'getLockedBondInfo'];
      const res = await callRetry(rpc, rs.flatMap((r) => fns.map((f) => callOf(accAddr, AccountingAbi, f, [r.id]))));
      rs.forEach((r, i) => {
        const g = (j) => note(fns[j], decode(AccountingAbi, fns[j], res[i * fns.length + j]));
        const summary = g(0);
        [r.current, r.required] = summary ?? [0n, 0n];
        r.locked = g(1) ?? 0n;
        r.debt = g(2) ?? 0n;
        r.curveId = g(3);
        r.unbonded = g(4) ?? 0n;
        const info = g(5);
        r.lockExpired = info ? BigInt(info.until) <= now : false;
      });
    },
    claimer: async (rs) => {
      const res = await callRetry(rpc, rs.map((r) => callOf(accAddr, AccountingAbi, 'getCustomRewardsClaimer', [r.id])));
      rs.forEach((r, i) => (r.claimer = note('getCustomRewardsClaimer', decode(AccountingAbi, 'getCustomRewardsClaimer', res[i]))));
    },
    group: async (rs) => {
      if (!A.metaRegistry) return;
      const no = decode(MetaRegistryAbi, 'NO_GROUP_ID', await rpc.single(A.metaRegistry, encodeFunctionData({ abi: MetaRegistryAbi, functionName: 'NO_GROUP_ID' })));
      const res = await callRetry(rpc, rs.map((r) => callOf(A.metaRegistry, MetaRegistryAbi, 'getNodeOperatorGroupId', [r.id])));
      rs.forEach((r, i) => {
        r.noGroupId = no;
        r.groupId = note('getNodeOperatorGroupId', decode(MetaRegistryAbi, 'getNodeOperatorGroupId', res[i]));
      });
    },
  };

  // Filters run module -> claimer/group -> bond so each tier only fetches data for survivors;
  // countOnly states (--counts) are evaluated on everything without narrowing the candidate set.
  const required = active.filter((a) => !a.countOnly);
  const loaded = new Set();
  const ensure = async (need, rs) => {
    if (need === 'module') return;
    const pending = rs.filter((r) => !r.loaded?.has(need));
    if (pending.length) await loaders[need](pending);
    for (const r of pending) (r.loaded ||= new Set()).add(need);
  };
  for (const need of ['module', 'claimer', 'group', 'bond']) {
    const tier = required.filter((a) => a.needs === need);
    if (!tier.length) continue;
    await ensure(need, rows);
    rows = rows.filter((r) => tier.every((a) => a.test(r)));
    loaded.add(need);
  }

  const toDetail = (r, list) => Object.fromEntries(list.map((a) => [a.key, a.show(r)]));
  const toJson = (r) => {
    const base = {
      id: Number(r.id),
      module,
      manager: r.op.managerAddress,
      rewards: r.op.rewardAddress,
      matched: toDetail(r, required),
      keys: {
        added: r.op.totalAddedKeys, deposited: r.op.totalDepositedKeys, vetted: r.op.totalVettedKeys,
        depositable: r.op.depositableValidatorsCount, enqueued: r.op.enqueuedCount, exited: r.op.totalExitedKeys,
        withdrawn: r.op.totalWithdrawnKeys, stuck: r.op.stuckValidatorsCount, targetLimit: r.op.targetLimit, targetLimitMode: r.op.targetLimitMode,
      },
    };
    if (r.curveId != null) Object.assign(base, { curveId: r.curveId, type: typeByCurve.get(r.curveId) ?? null });
    if (r.current != null) Object.assign(base, { bond: { current: r.current, required: r.required, locked: r.locked, debt: r.debt, unbondedKeys: r.unbonded } });
    return JSON.parse(JSON.stringify(base, (_, v) => (typeof v === 'bigint' ? v.toString() : v)));
  };

  if (wantCounts) {
    // counts need every state on every operator: fetch all tiers for the full set once
    let all = ids.map((id, i) => ({ id, op: normalizeOp(decode(moduleAbi, 'getNodeOperator', opRaw[i])) })).filter((r) => r.op);
    for (const r of all) {
      r.active = r.op.totalDepositedKeys - r.op.totalExitedKeys - r.op.totalWithdrawnKeys;
      r.addrOps = Math.max(addrCount.get(r.op.managerAddress.toLowerCase()), addrCount.get(r.op.rewardAddress.toLowerCase()));
    }
    for (const need of ['claimer', 'group', 'bond']) await ensure(need, all);
    const counts = {};
    for (const a of active.filter((x) => x.countOnly)) counts[a.key] = all.filter((r) => a.test(r)).length;
    const out = { module, chainId, operators: all.length, counts, failedReads: failures };
    if (json) console.info(JSON.stringify(out, null, 2));
    else {
      console.info(`${module} chain ${chainId}: ${all.length} operators`);
      for (const [k, v] of Object.entries(counts)) console.info(`  ${k.padEnd(22)} ${v}`);
      if (Object.keys(failures).length) console.info('failed reads:', failures);
    }
    warnDropped(failures);
    return;
  }

  warnDropped(failures);
  rows.sort((a, b) => (has('desc') ? Number(b.id - a.id) : Number(a.id - b.id)));
  const shown = rows.slice(0, limit);
  if (json) {
    console.info(JSON.stringify(shown.map(toJson), null, 2));
    return;
  }
  log(`matched ${rows.length}/${count}${rows.length > shown.length ? ` (showing ${shown.length})` : ''}${Object.keys(failures).length ? ` failedReads=${JSON.stringify(failures)}` : ''}`);
  for (const r of shown) {
    const detail = required.map((a) => a.show(r)).join(' | ');
    const type = r.curveId != null ? ` ${typeByCurve.get(r.curveId) ?? `curve${r.curveId}`}` : '';
    console.info(`#${r.id}${type}  manager=${r.op.managerAddress}  ${detail}`);
  }
};

main().catch((e) => {
  console.error('[find-operators] FAILED:', e.message);
  process.exit(1);
});

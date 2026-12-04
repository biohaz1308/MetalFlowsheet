import { Node, Edge } from '@xyflow/react';
import {
  EquipmentNodeData,
  MassBalanceState,
  ProcessEdgeData,
  StreamBalanceInput,
} from '../types/equipment';

export type StreamRole = 'slurry' | 'dry' | 'water' | 'reagent';

export interface SolvedStream {
  edgeId: string;
  streamNumber: number;
  code: string;
  label: string;
  sourceNodeId: string;
  targetNodeId: string;
  sourceTag: string;
  targetTag: string;
  sourceName: string;
  targetName: string;
  streamType: string;
  role: StreamRole;
  color: string;
  // Resolved values
  tms: number | null; // t/h dry solids
  solidsPct: number | null; // % solids (0 - 100)
  waterFlow: number | null; // m3/h (or t/h water)
  sg: number; // solids specific gravity
  slurryMass: number | null; // t/h total
  slurryVolume: number | null; // m3/h total
  slurryDensity: number | null; // t/m3
  grade: number | null; // % or g/t
  metalContent: number | null; // t/h (if %) or kg/h (if g/t)
  recoveryPct: number | null; // % of fresh feed metal
  // Provenance (was it entered by user or auto-calculated by solver?)
  tmsSource: 'user' | 'calc' | 'missing';
  solidsPctSource: 'user' | 'calc' | 'missing';
  waterFlowSource: 'user' | 'calc' | 'missing';
  gradeSource: 'user' | 'calc' | 'missing';
  // Highlighting flags for missing info (Yellow cells!)
  missingTms: boolean;
  missingSolidsPct: boolean;
  missingWater: boolean;
  isComplete: boolean;
  isFreshFeed: boolean;
  isFinalProduct: boolean;
}

export interface NodeBalanceCheck {
  nodeId: string;
  tag: string;
  name: string;
  equipmentId: string;
  inEdges: SolvedStream[];
  outEdges: SolvedStream[];
  inTms: number | null;
  outTms: number | null;
  inWater: number | null;
  outWater: number | null;
  solidDiff: number | null;
  waterDiff: number | null;
  status: 'balanced' | 'missing' | 'imbalanced' | 'terminal';
  message: string;
  isSplitter: boolean;
}

export interface BalanceDiagnostic {
  id: string;
  severity: 'warning' | 'error';
  targetType: 'stream' | 'node';
  targetId: string;
  field?: 'tms' | 'solidsPct' | 'waterFlow';
  title: string;
  detail: string;
}

export interface MassBalanceSummary {
  totalStreams: number;
  completeStreams: number;
  completionPct: number;
  freshFeedTms: number;
  freshFeedTpd: number;
  freshWaterM3h: number;
  reclaimWaterM3h: number;
  waterConsumptionM3PerTon: number | null;
  concentrateTms: number;
  tailingsTms: number;
  freshFeedMetal: number;
  concentrateMetal: number;
  overallRecoveryPct: number | null;
}

export interface SolvedMassBalance {
  streams: SolvedStream[];
  nodeChecks: NodeBalanceCheck[];
  diagnostics: BalanceDiagnostic[];
  summary: MassBalanceSummary;
}

const EXCLUDED_LAYER_IDS = new Set(['layer_electrical', 'layer_sensors']);
const EXCLUDED_EQUIPMENT_IDS = new Set([
  'electrical_power_point',
  'wear_sensor',
  'ph_sensor',
  'vibration_sensor',
  'flowmeter',
  'densimeter',
  'particle_analyzer',
]);

function detectRole(edgeData: ProcessEdgeData | undefined, input?: StreamBalanceInput): StreamRole {
  if (input?.streamRole && input.streamRole !== 'auto') {
    return input.streamRole;
  }
  const st = edgeData?.streamType || 'slurry';
  if (st === 'water') return 'water';
  if (st === 'reagents') return 'reagent';
  if (st === 'mineral') return 'dry';
  return 'slurry';
}

function isValidNum(v: unknown): v is number {
  return typeof v === 'number' && !isNaN(v) && isFinite(v);
}

/**
 * Solve the complete Mass & Water Balance over the ReactFlow process graph.
 */
export function solveMassBalance(
  nodes: Node[],
  edges: Edge[],
  state: MassBalanceState
): SolvedMassBalance {
  const defaultSg = state.defaultSg > 0 ? state.defaultSg : 2.7;
  const operatingHours = state.operatingHoursPerDay > 0 ? state.operatingHoursPerDay : 24;

  // Map process equipment nodes
  const equipmentNodes = nodes.filter((n) => {
    if (n.type !== 'equipment') return false;
    const data = n.data as unknown as EquipmentNodeData;
    if (data?.layerId && EXCLUDED_LAYER_IDS.has(data.layerId)) return false;
    if (data?.equipmentId && EXCLUDED_EQUIPMENT_IDS.has(data.equipmentId)) return false;
    return true;
  });

  const nodeMap = new Map<string, Node>();
  equipmentNodes.forEach((n) => nodeMap.set(n.id, n));

  // Filter process edges (ignore air/electrical/sensor lines, pure electrical/sensor layers, or edges disconnected from equipment)
  const processEdges = edges.filter((e) => {
    const eData = e.data as unknown as ProcessEdgeData | undefined;
    if (eData?.layerId && EXCLUDED_LAYER_IDS.has(eData.layerId)) return false;
    if (
      eData?.streamType === 'air' ||
      eData?.streamType === 'electrical' ||
      eData?.streamType === 'sensor'
    )
      return false;
    return nodeMap.has(e.source) && nodeMap.has(e.target);
  });

  // Track incoming/outgoing edge counts per node to detect fresh feeds & final products
  const inCountMap = new Map<string, number>();
  const outCountMap = new Map<string, number>();
  processEdges.forEach((e) => {
    outCountMap.set(e.source, (outCountMap.get(e.source) || 0) + 1);
    inCountMap.set(e.target, (inCountMap.get(e.target) || 0) + 1);
  });

  // Initialize stream working objects
  interface WorkingStream {
    edge: Edge;
    streamNumber: number;
    role: StreamRole;
    tms: number | null;
    solidsPct: number | null;
    waterFlow: number | null;
    sg: number;
    grade: number | null;
    tmsSource: 'user' | 'calc' | 'missing';
    solidsPctSource: 'user' | 'calc' | 'missing';
    waterFlowSource: 'user' | 'calc' | 'missing';
    gradeSource: 'user' | 'calc' | 'missing';
  }

  const workingMap = new Map<string, WorkingStream>();
  const workingList: WorkingStream[] = processEdges.map((edge, idx) => {
    const eData = edge.data as unknown as ProcessEdgeData | undefined;
    const userInput = state.streams[edge.id];
    const role = detectRole(eData, userInput);

    // Seed from user inputs, or parse flowRate/percentSolids from edge metadata if user hasn't touched it
    let tms: number | null = isValidNum(userInput?.tms) ? userInput.tms : null;
    let solidsPct: number | null = isValidNum(userInput?.solidsPct) ? userInput.solidsPct : null;
    let waterFlow: number | null = isValidNum(userInput?.waterFlow) ? userInput.waterFlow : null;
    const sg: number = isValidNum(userInput?.sg) && userInput.sg > 0 ? userInput.sg : defaultSg;
    const grade: number | null = isValidNum(userInput?.grade) ? userInput.grade : null;

    let tmsSource: 'user' | 'calc' | 'missing' = tms !== null ? 'user' : 'missing';
    let solidsPctSource: 'user' | 'calc' | 'missing' = solidsPct !== null ? 'user' : 'missing';
    let waterFlowSource: 'user' | 'calc' | 'missing' = waterFlow !== null ? 'user' : 'missing';
    const gradeSource: 'user' | 'calc' | 'missing' = grade !== null ? 'user' : 'missing';

    // Pure water or reagent streams have 0 solids automatically
    if (role === 'water' || role === 'reagent') {
      tms = 0;
      tmsSource = 'calc';
      solidsPct = 0;
      solidsPctSource = 'calc';
    }

    const ws: WorkingStream = {
      edge,
      streamNumber: idx + 1,
      role,
      tms,
      solidsPct,
      waterFlow,
      sg,
      grade,
      tmsSource,
      solidsPctSource,
      waterFlowSource,
      gradeSource,
    };
    workingMap.set(edge.id, ws);
    return ws;
  });

  // Helper: intra-stream closure
  const closeIntraStream = (ws: WorkingStream): boolean => {
    let changed = false;

    if (ws.role === 'water' || ws.role === 'reagent') {
      if (ws.tms === null) {
        ws.tms = 0;
        ws.tmsSource = 'calc';
        changed = true;
      }
      if (ws.solidsPct === null) {
        ws.solidsPct = 0;
        ws.solidsPctSource = 'calc';
        changed = true;
      }
      return changed;
    }

    if (ws.role === 'dry') {
      if (ws.tms !== null && ws.solidsPct === null && ws.waterFlow === null) {
        // Default dry mineral has 100% solids (0 water) unless user enters moisture/solids%
        ws.solidsPct = 100;
        ws.solidsPctSource = 'calc';
        ws.waterFlow = 0;
        ws.waterFlowSource = 'calc';
        changed = true;
      } else if (ws.tms !== null && ws.solidsPct !== null && ws.solidsPct > 0 && ws.waterFlow === null) {
        ws.waterFlow = (ws.tms * (100 - ws.solidsPct)) / ws.solidsPct;
        ws.waterFlowSource = 'calc';
        changed = true;
      } else if (ws.tms !== null && ws.waterFlow !== null && ws.solidsPct === null) {
        const total = ws.tms + ws.waterFlow;
        ws.solidsPct = total > 0 ? (ws.tms / total) * 100 : 100;
        ws.solidsPctSource = 'calc';
        changed = true;
      }
      return changed;
    }

    // Slurry role: any 2 of (tms, solidsPct, waterFlow) determines the 3rd
    if (ws.tms !== null && ws.solidsPct !== null && ws.solidsPct > 0 && ws.solidsPct <= 100 && ws.waterFlow === null) {
      ws.waterFlow = (ws.tms * (100 - ws.solidsPct)) / ws.solidsPct;
      ws.waterFlowSource = 'calc';
      changed = true;
    } else if (ws.tms !== null && ws.waterFlow !== null && ws.solidsPct === null) {
      const total = ws.tms + ws.waterFlow;
      ws.solidsPct = total > 0 ? (ws.tms / total) * 100 : 0;
      ws.solidsPctSource = 'calc';
      changed = true;
    } else if (ws.waterFlow !== null && ws.solidsPct !== null && ws.solidsPct > 0 && ws.solidsPct < 100 && ws.tms === null) {
      ws.tms = (ws.waterFlow * ws.solidsPct) / (100 - ws.solidsPct);
      ws.tmsSource = 'calc';
      changed = true;
    }

    return changed;
  };

  // Iterative solver loop (converges across serial, mixer, and splitter nodes)
  for (let iter = 0; iter < 25; iter++) {
    let anyChanged = false;

    // 1. Intra-stream equations
    for (const ws of workingList) {
      if (closeIntraStream(ws)) anyChanged = true;
    }

    // 2. Nodal conservation across every equipment node
    for (const node of equipmentNodes) {
      const inStreams = workingList.filter((w) => w.edge.target === node.id);
      const outStreams = workingList.filter((w) => w.edge.source === node.id);
      if (inStreams.length === 0 || outStreams.length === 0) continue;

      // 2a. User-configured Solid Splits (Mass Pull %) on splitter nodes
      const splits = state.nodeSplits?.[node.id];
      if (splits && inStreams.every((s) => s.tms !== null)) {
        const totalInTms = inStreams.reduce((acc, s) => acc + (s.tms || 0), 0);
        for (const outS of outStreams) {
          const splitPct = splits[outS.edge.id];
          if (isValidNum(splitPct) && outS.tms === null && outS.role !== 'water' && outS.role !== 'reagent') {
            outS.tms = Math.max(0, (totalInTms * splitPct) / 100);
            outS.tmsSource = 'calc';
            anyChanged = true;
          }
        }
      }

      // 2b. Solids balance (Sum In == Sum Out) when exactly 1 unknown
      const unknownInTms = inStreams.filter((s) => s.tms === null);
      const unknownOutTms = outStreams.filter((s) => s.tms === null);

      if (unknownInTms.length === 0 && unknownOutTms.length === 1) {
        const sumIn = inStreams.reduce((acc, s) => acc + (s.tms || 0), 0);
        const sumKnownOut = outStreams.reduce((acc, s) => acc + (s.tms || 0), 0);
        unknownOutTms[0].tms = Math.max(0, sumIn - sumKnownOut);
        unknownOutTms[0].tmsSource = 'calc';
        anyChanged = true;
      } else if (unknownOutTms.length === 0 && unknownInTms.length === 1) {
        const sumOut = outStreams.reduce((acc, s) => acc + (s.tms || 0), 0);
        const sumKnownIn = inStreams.reduce((acc, s) => acc + (s.tms || 0), 0);
        unknownInTms[0].tms = Math.max(0, sumOut - sumKnownIn);
        unknownInTms[0].tmsSource = 'calc';
        anyChanged = true;
      }

      // 2c. Water balance (Sum In == Sum Out) when exactly 1 unknown
      const unknownInWater = inStreams.filter((s) => s.waterFlow === null);
      const unknownOutWater = outStreams.filter((s) => s.waterFlow === null);

      if (unknownInWater.length === 0 && unknownOutWater.length === 1) {
        const sumIn = inStreams.reduce((acc, s) => acc + (s.waterFlow || 0), 0);
        const sumKnownOut = outStreams.reduce((acc, s) => acc + (s.waterFlow || 0), 0);
        unknownOutWater[0].waterFlow = Math.max(0, sumIn - sumKnownOut);
        unknownOutWater[0].waterFlowSource = 'calc';
        anyChanged = true;
      } else if (unknownOutWater.length === 0 && unknownInWater.length === 1) {
        const sumOut = outStreams.reduce((acc, s) => acc + (s.waterFlow || 0), 0);
        const sumKnownIn = inStreams.reduce((acc, s) => acc + (s.waterFlow || 0), 0);
        unknownInWater[0].waterFlow = Math.max(0, sumOut - sumKnownIn);
        unknownInWater[0].waterFlowSource = 'calc';
        anyChanged = true;
      }

      // 2d. Metal grade conservation (when all TMS are known and exactly 1 non-zero solid stream is missing grade)
      const solidIn = inStreams.filter((s) => (s.tms || 0) > 0);
      const solidOut = outStreams.filter((s) => (s.tms || 0) > 0);
      if (
        inStreams.every((s) => s.tms !== null) &&
        outStreams.every((s) => s.tms !== null) &&
        solidIn.length > 0 &&
        solidOut.length > 0
      ) {
        const missingGradeIn = solidIn.filter((s) => s.grade === null);
        const missingGradeOut = solidOut.filter((s) => s.grade === null);

        if (missingGradeIn.length === 0 && missingGradeOut.length === 1) {
          const metalIn = solidIn.reduce((acc, s) => acc + (s.tms || 0) * (s.grade || 0), 0);
          const knownMetalOut = solidOut.reduce((acc, s) => acc + (s.grade !== null ? (s.tms || 0) * s.grade : 0), 0);
          const targetTms = missingGradeOut[0].tms || 0;
          if (targetTms > 0) {
            missingGradeOut[0].grade = Math.max(0, (metalIn - knownMetalOut) / targetTms);
            missingGradeOut[0].gradeSource = 'calc';
            anyChanged = true;
          }
        } else if (missingGradeOut.length === 0 && missingGradeIn.length === 1) {
          const metalOut = solidOut.reduce((acc, s) => acc + (s.tms || 0) * (s.grade || 0), 0);
          const knownMetalIn = solidIn.reduce((acc, s) => acc + (s.grade !== null ? (s.tms || 0) * s.grade : 0), 0);
          const targetTms = missingGradeIn[0].tms || 0;
          if (targetTms > 0) {
            missingGradeIn[0].grade = Math.max(0, (metalOut - knownMetalIn) / targetTms);
            missingGradeIn[0].gradeSource = 'calc';
            anyChanged = true;
          }
        }
      }
    }

    if (!anyChanged) break;
  }

  // Final intra-stream pass after loop
  workingList.forEach(closeIntraStream);

  // Compute fresh feed totals for global recovery
  let freshFeedTms = 0;
  let freshFeedMetal = 0;
  let freshWaterM3h = 0;
  let reclaimWaterM3h = 0;
  let concentrateTms = 0;
  let concentrateMetal = 0;
  let tailingsTms = 0;

  const isSourceFreshFeedNode = (nodeId: string): boolean => {
    const n = nodeMap.get(nodeId);
    const eqId = (n?.data as any)?.equipmentId || '';
    const incoming = inCountMap.get(nodeId) || 0;
    return incoming === 0 || eqId === 'terminal_feed' || eqId === 'haul_truck' || eqId === 'tico_truck';
  };

  const isTargetFinalNode = (nodeId: string): boolean => {
    const n = nodeMap.get(nodeId);
    const eqId = (n?.data as any)?.equipmentId || '';
    const outgoing = outCountMap.get(nodeId) || 0;
    return outgoing === 0 || eqId === 'terminal_concentrate' || eqId === 'terminal_tailings' || eqId === 'tailings_dam';
  };

  // First pass to sum fresh feed metal
  workingList.forEach((ws) => {
    const isFresh = isSourceFreshFeedNode(ws.edge.source);
    const isFinal = isTargetFinalNode(ws.edge.target);
    const eData = ws.edge.data as unknown as ProcessEdgeData | undefined;

    if (isFresh) {
      if (ws.role === 'water') {
        freshWaterM3h += ws.waterFlow || 0;
      } else {
        freshFeedTms += ws.tms || 0;
        if (ws.tms !== null && ws.grade !== null) {
          freshFeedMetal += state.metalUnit === '%' ? (ws.tms * ws.grade) / 100 : (ws.tms * ws.grade) / 1000;
        }
      }
    } else if (ws.role === 'water') {
      reclaimWaterM3h += ws.waterFlow || 0;
    }

    if (isFinal) {
      const targetEqId = (nodeMap.get(ws.edge.target)?.data as any)?.equipmentId || '';
      if (eData?.streamType === 'concentrate' || targetEqId === 'terminal_concentrate') {
        concentrateTms += ws.tms || 0;
        if (ws.tms !== null && ws.grade !== null) {
          concentrateMetal += state.metalUnit === '%' ? (ws.tms * ws.grade) / 100 : (ws.tms * ws.grade) / 1000;
        }
      } else if (eData?.streamType === 'tailings' || targetEqId === 'terminal_tailings' || targetEqId === 'tailings_dam') {
        tailingsTms += ws.tms || 0;
      }
    }
  });

  // Build final SolvedStream records and diagnostics
  const diagnostics: BalanceDiagnostic[] = [];
  const solvedStreams: SolvedStream[] = workingList.map((ws) => {
    const srcNode = nodeMap.get(ws.edge.source);
    const tgtNode = nodeMap.get(ws.edge.target);
    const srcData = srcNode?.data as unknown as EquipmentNodeData | undefined;
    const tgtData = tgtNode?.data as unknown as EquipmentNodeData | undefined;
    const eData = ws.edge.data as unknown as ProcessEdgeData | undefined;

    const code = `S-${String(ws.streamNumber).padStart(2, '0')}`;
    const sourceTag = srcData?.tag || srcNode?.id || 'Origen';
    const targetTag = tgtData?.tag || tgtNode?.id || 'Destino';
    const label = eData?.label || `${sourceTag} → ${targetTag}`;

    const slurryMass =
      ws.tms !== null && ws.waterFlow !== null ? ws.tms + ws.waterFlow : null;
    const solidsVolume = ws.tms !== null ? ws.tms / ws.sg : null;
    const slurryVolume =
      solidsVolume !== null && ws.waterFlow !== null ? solidsVolume + ws.waterFlow : null;
    const slurryDensity =
      slurryMass !== null && slurryVolume !== null && slurryVolume > 0
        ? slurryMass / slurryVolume
        : null;
    const metalContent =
      ws.tms !== null && ws.grade !== null
        ? state.metalUnit === '%'
          ? (ws.tms * ws.grade) / 100
          : (ws.tms * ws.grade) / 1000
        : null;
    const recoveryPct =
      metalContent !== null && freshFeedMetal > 0
        ? (metalContent / freshFeedMetal) * 100
        : null;

    const missingTms = (ws.role === 'slurry' || ws.role === 'dry') && ws.tms === null;
    const missingWater = (ws.role === 'water' || ws.role === 'reagent') && ws.waterFlow === null;
    const missingSolidsPct =
      ws.role === 'slurry' && ws.solidsPct === null && ws.waterFlow === null;

    const isComplete = !missingTms && !missingWater && !missingSolidsPct;
    const isFreshFeed = isSourceFreshFeedNode(ws.edge.source);
    const isFinalProduct = isTargetFinalNode(ws.edge.target);

    if (missingWater) {
      diagnostics.push({
        id: `diag_w_${ws.edge.id}`,
        severity: 'warning',
        targetType: 'stream',
        targetId: ws.edge.id,
        field: 'waterFlow',
        title: `${code} (${sourceTag} → ${targetTag}): Falta caudal de agua`,
        detail: `Ingresa el flujo de ${ws.role === 'reagent' ? 'reactivo' : 'agua'} (m³/h) en la celda amarilla para cerrar el balance hídrico.`,
      });
    } else if (missingTms && missingSolidsPct) {
      diagnostics.push({
        id: `diag_ts_${ws.edge.id}`,
        severity: 'warning',
        targetType: 'stream',
        targetId: ws.edge.id,
        field: 'tms',
        title: `${code} (${sourceTag} → ${targetTag}): Falta TMS/h y % Sólidos`,
        detail: isFreshFeed
          ? 'Corriente de alimentación fresca: ingresa el Tonelaje Seco (TMS/h) y % Sólidos (o Agua m³/h).'
          : 'Ingresa TMS/h y % Sólidos en esta corriente o define la partición en el equipo de origen.',
      });
    } else if (missingTms) {
      diagnostics.push({
        id: `diag_t_${ws.edge.id}`,
        severity: 'warning',
        targetType: 'stream',
        targetId: ws.edge.id,
        field: 'tms',
        title: `${code} (${sourceTag} → ${targetTag}): Falta Tonelaje Seco (TMS/h)`,
        detail: 'Completa la celda amarilla de TMS/h para propagar el balance de masa.',
      });
    } else if (missingSolidsPct) {
      diagnostics.push({
        id: `diag_s_${ws.edge.id}`,
        severity: 'warning',
        targetType: 'stream',
        targetId: ws.edge.id,
        field: 'solidsPct',
        title: `${code} (${sourceTag} → ${targetTag}): Falta % Sólidos (o Agua m³/h)`,
        detail: 'Ya se conoce el TMS/h, pero falta ingresar el % Sólidos o el Agua (m³/h) para calcular pulpa y densidad.',
      });
    }

    return {
      edgeId: ws.edge.id,
      streamNumber: ws.streamNumber,
      code,
      label,
      sourceNodeId: ws.edge.source,
      targetNodeId: ws.edge.target,
      sourceTag,
      targetTag,
      sourceName: srcData?.name || sourceTag,
      targetName: tgtData?.name || targetTag,
      streamType: eData?.streamType || 'slurry',
      role: ws.role,
      color: eData?.color || '#374151',
      tms: ws.tms,
      solidsPct: ws.solidsPct,
      waterFlow: ws.waterFlow,
      sg: ws.sg,
      slurryMass,
      slurryVolume,
      slurryDensity,
      grade: ws.grade,
      metalContent,
      recoveryPct,
      tmsSource: ws.tmsSource,
      solidsPctSource: ws.solidsPctSource,
      waterFlowSource: ws.waterFlowSource,
      gradeSource: ws.gradeSource,
      missingTms,
      missingSolidsPct,
      missingWater,
      isComplete,
      isFreshFeed,
      isFinalProduct,
    };
  });

  // Build Equipment Node Closure Checks
  const solvedByEdge = new Map<string, SolvedStream>();
  solvedStreams.forEach((s) => solvedByEdge.set(s.edgeId, s));

  const nodeChecks: NodeBalanceCheck[] = equipmentNodes.map((node) => {
    const data = node.data as unknown as EquipmentNodeData;
    const inEdges = solvedStreams.filter((s) => s.targetNodeId === node.id);
    const outEdges = solvedStreams.filter((s) => s.sourceNodeId === node.id);
    const isSplitter = outEdges.filter((o) => o.role !== 'water' && o.role !== 'reagent').length >= 2;

    if (inEdges.length === 0 || outEdges.length === 0) {
      return {
        nodeId: node.id,
        tag: data.tag || node.id,
        name: data.name || 'Equipo',
        equipmentId: data.equipmentId,
        inEdges,
        outEdges,
        inTms: inEdges.length > 0 && inEdges.every((e) => e.tms !== null) ? inEdges.reduce((a, b) => a + (b.tms || 0), 0) : null,
        outTms: outEdges.length > 0 && outEdges.every((e) => e.tms !== null) ? outEdges.reduce((a, b) => a + (b.tms || 0), 0) : null,
        inWater: inEdges.length > 0 && inEdges.every((e) => e.waterFlow !== null) ? inEdges.reduce((a, b) => a + (b.waterFlow || 0), 0) : null,
        outWater: outEdges.length > 0 && outEdges.every((e) => e.waterFlow !== null) ? outEdges.reduce((a, b) => a + (b.waterFlow || 0), 0) : null,
        solidDiff: null,
        waterDiff: null,
        status: 'terminal',
        message: inEdges.length === 0 ? 'Nodo de entrada (alimentación fresca)' : 'Nodo final (producto / relave)',
        isSplitter,
      };
    }

    const allTmsKnown = inEdges.every((e) => e.tms !== null) && outEdges.every((e) => e.tms !== null);
    const allWaterKnown = inEdges.every((e) => e.waterFlow !== null) && outEdges.every((e) => e.waterFlow !== null);

    const inTms = allTmsKnown ? inEdges.reduce((a, b) => a + (b.tms || 0), 0) : null;
    const outTms = allTmsKnown ? outEdges.reduce((a, b) => a + (b.tms || 0), 0) : null;
    const inWater = allWaterKnown ? inEdges.reduce((a, b) => a + (b.waterFlow || 0), 0) : null;
    const outWater = allWaterKnown ? outEdges.reduce((a, b) => a + (b.waterFlow || 0), 0) : null;

    const solidDiff = inTms !== null && outTms !== null ? outTms - inTms : null;
    const waterDiff = inWater !== null && outWater !== null ? outWater - inWater : null;

    const solidImbalanced = solidDiff !== null && Math.abs(solidDiff) > Math.max(0.1, (inTms || 1) * 0.002);
    const waterImbalanced = waterDiff !== null && Math.abs(waterDiff) > Math.max(0.1, (inWater || 1) * 0.002);

    let status: 'balanced' | 'missing' | 'imbalanced' = 'balanced';
    let message = 'Balance de masa y agua cerrado correctamente.';

    if (!allTmsKnown || !allWaterKnown) {
      status = 'missing';
      if (isSplitter) {
        message = `Separador con ${outEdges.length} salidas: ingresa % Partición o datos en al menos ${outEdges.length - 1} salida(s).`;
      } else {
        message = 'Faltan datos en alguna corriente de entrada o salida.';
      }
    } else if (solidImbalanced || waterImbalanced) {
      status = 'imbalanced';
      const parts: string[] = [];
      if (solidImbalanced && solidDiff !== null) {
        parts.push(`Sólidos: ${solidDiff > 0 ? '+' : ''}${solidDiff.toFixed(1)} t/h`);
      }
      if (waterImbalanced && waterDiff !== null) {
        parts.push(`Agua: ${waterDiff > 0 ? '+' : ''}${waterDiff.toFixed(1)} m³/h`);
      }
      message = `Desbalance detectado (${parts.join(' · ')}). Revisa datos manuales.`;

      diagnostics.push({
        id: `diag_node_${node.id}`,
        severity: 'error',
        targetType: 'node',
        targetId: node.id,
        title: `Desbalance en ${data.tag || data.name}`,
        detail: message,
      });
    }

    return {
      nodeId: node.id,
      tag: data.tag || node.id,
      name: data.name || 'Equipo',
      equipmentId: data.equipmentId,
      inEdges,
      outEdges,
      inTms,
      outTms,
      inWater,
      outWater,
      solidDiff,
      waterDiff,
      status,
      message,
      isSplitter,
    };
  });

  const completeStreams = solvedStreams.filter((s) => s.isComplete).length;
  const totalStreams = solvedStreams.length;
  const completionPct = totalStreams > 0 ? Math.round((completeStreams / totalStreams) * 100) : 0;

  return {
    streams: solvedStreams,
    nodeChecks,
    diagnostics,
    summary: {
      totalStreams,
      completeStreams,
      completionPct,
      freshFeedTms,
      freshFeedTpd: freshFeedTms * operatingHours,
      freshWaterM3h,
      reclaimWaterM3h,
      waterConsumptionM3PerTon: freshFeedTms > 0 ? freshWaterM3h / freshFeedTms : null,
      concentrateTms,
      tailingsTms,
      freshFeedMetal,
      concentrateMetal,
      overallRecoveryPct: freshFeedMetal > 0 ? (concentrateMetal / freshFeedMetal) * 100 : null,
    },
  };
}

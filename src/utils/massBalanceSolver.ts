import { Node, Edge } from '@xyflow/react';
import {
  AnnotationNodeData,
  EquipmentNodeData,
  MassBalanceState,
  ProcessEdgeData,
  StreamBalanceInput,
  TableCellBinding,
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
  tms: number | null;
  solidsPct: number | null;
  waterFlow: number | null;
  sg: number;
  slurryMass: number | null;
  slurryVolume: number | null;
  slurryDensity: number | null;
  grade: number | null;
  metalContent: number | null;
  recoveryPct: number | null;
  // Provenance
  tmsSource: 'user' | 'calc' | 'missing';
  solidsPctSource: 'user' | 'calc' | 'missing';
  waterFlowSource: 'user' | 'calc' | 'missing';
  gradeSource: 'user' | 'calc' | 'missing';
  // Missing info flags
  missingTms: boolean;
  missingSolidsPct: boolean;
  missingWater: boolean;
  isComplete: boolean;
  isFreshFeed: boolean;
  isFinalProduct: boolean;
}

export interface SolvedReagentLine {
  edgeId: string;
  reagentName: string;
  targetNodeId: string;
  targetTag: string;
  targetName: string;
  dosageGt: number | null;
  kgPerHour: number | null;
  kgPerDay: number | null;
  tonsPerMonth: number | null;
  concentrationPct: number | null;
  solutionLph: number | null;
  unitCostUsdKg: number | null;
  dailyCostUsd: number | null;
  missingDosage: boolean;
}

export interface ReagentSummaryRow {
  reagentName: string;
  pointsCount: number;
  equipmentList: string[];
  totalDosageGt: number;
  totalKgH: number;
  totalKgDay: number;
  totalTonsMonth: number;
  totalDailyCostUsd: number;
}

export interface SolvedElectricalItem {
  nodeId: string;
  tag: string;
  name: string;
  category: string;
  hasExplicitElectricalLink: boolean;
  installedKw: number | null;
  loadFactorPct: number;
  operatingKw: number | null;
  kwhPerDay: number | null;
  kwhPerTon: number | null;
  voltage: string;
  missingPower: boolean;
}

export interface WaterByEquipmentRow {
  nodeId: string;
  tag: string;
  name: string;
  freshWaterInM3h: number;
  slurryWaterInM3h: number;
  totalWaterInM3h: number;
  waterOutM3h: number;
  netDiffM3h: number;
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
  freshWaterM3d: number;
  reclaimWaterM3h: number;
  waterConsumptionM3PerTon: number | null;
  concentrateTms: number;
  tailingsTms: number;
  freshFeedMetal: number;
  concentrateMetal: number;
  overallRecoveryPct: number | null;
  totalInstalledKw: number;
  totalOperatingKw: number;
  totalKwhPerDay: number;
  specificEnergyKwhPerTon: number | null;
  totalReagentKgDay: number;
  totalReagentDailyCostUsd: number;
}

export interface SolvedMassBalance {
  streams: SolvedStream[];
  nodeChecks: NodeBalanceCheck[];
  reagentLines: SolvedReagentLine[];
  reagentTotals: ReagentSummaryRow[];
  electricalItems: SolvedElectricalItem[];
  waterByEquipment: WaterByEquipmentRow[];
  diagnostics: BalanceDiagnostic[];
  summary: MassBalanceSummary;
}

const EXCLUDED_SENSOR_LAYER = 'layer_sensors';
const EXCLUDED_SENSOR_EQUIPMENT_IDS = new Set([
  'wear_sensor',
  'ph_sensor',
  'vibration_sensor',
  'flowmeter',
  'densimeter',
  'particle_analyzer',
]);
const REAGENT_EQUIPMENT_IDS = new Set([
  'reagent_tank',
  'dosing_pump',
  'reagent_addition',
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
 * Parse power in kW from an equipment spec string like "16,500 kW", "28,000 HP", "2 x 1,800 kW".
 */
function parsePowerKwFromSpecs(specs?: Record<string, string>): number | null {
  if (!specs) return null;
  const raw = specs.Potencia || specs.potencia || specs.Power || specs.power;
  if (!raw) return null;
  const str = String(raw).trim();
  // Match patterns like "2 x 1,800 kW"
  const multMatch = str.match(/(\d+)\s*[xX×]\s*([\d,]+(?:\.\d+)?)\s*(kW|kw|HP|hp|MW|mw)?/);
  if (multMatch) {
    const count = parseFloat(multMatch[1]);
    const val = parseFloat(multMatch[2].replace(/,/g, ''));
    const unit = (multMatch[3] || 'kw').toLowerCase();
    if (!isNaN(count) && !isNaN(val)) {
      const base = unit === 'hp' ? val * 0.7457 : unit === 'mw' ? val * 1000 : val;
      return Math.round(count * base * 10) / 10;
    }
  }
  const singleMatch = str.match(/([\d,]+(?:\.\d+)?)\s*(kW|kw|HP|hp|MW|mw)?/);
  if (singleMatch) {
    const val = parseFloat(singleMatch[1].replace(/,/g, ''));
    const unit = (singleMatch[2] || 'kw').toLowerCase();
    if (!isNaN(val)) {
      const base = unit === 'hp' ? val * 0.7457 : unit === 'mw' ? val * 1000 : val;
      return Math.round(base * 10) / 10;
    }
  }
  return null;
}

/**
 * Solve Mass, Water, Reagents, and Electrical Balances over the ReactFlow process graph.
 * Strictly excludes sensors.
 */
export function solveMassBalance(
  nodes: Node[],
  edges: Edge[],
  state: MassBalanceState
): SolvedMassBalance {
  const defaultSg = state.defaultSg > 0 ? state.defaultSg : 2.7;
  const operatingHours = state.operatingHoursPerDay > 0 ? state.operatingHoursPerDay : 24;

  // Map all nodes for quick lookup
  const allNodeMap = new Map<string, Node>();
  nodes.forEach((n) => allNodeMap.set(n.id, n));

  // Process equipment nodes (excluding sensors and pure electrical markers)
  const equipmentNodes = nodes.filter((n) => {
    if (n.type !== 'equipment') return false;
    const data = n.data as unknown as EquipmentNodeData;
    if (data?.layerId === EXCLUDED_SENSOR_LAYER) return false;
    if (data?.equipmentId && EXCLUDED_SENSOR_EQUIPMENT_IDS.has(data.equipmentId)) return false;
    if (data?.equipmentId === 'electrical_power_point' || data?.layerId === 'layer_electrical') return false;
    return true;
  });

  const processEquipMap = new Map<string, Node>();
  equipmentNodes.forEach((n) => processEquipMap.set(n.id, n));

  // Helper to identify annotation / endpoint nodes (free-ending arrows like Cyclone O/F or addition boxes)
  const isConnectableProcessAnchor = (n?: Node): boolean => {
    if (!n) return false;
    if (processEquipMap.has(n.id)) return true;
    if (n.type === 'annotation') {
      const aData = n.data as unknown as AnnotationNodeData;
      if (aData?.layerId === EXCLUDED_SENSOR_LAYER || aData?.layerId === 'layer_electrical') return false;
      return true;
    }
    return false;
  };

  // Identify reagent edges vs electrical edges vs process (mass & water) edges
  const reagentEdges: Edge[] = [];
  const electricalLinkedNodeIds = new Set<string>();
  const processEdges: Edge[] = [];

  edges.forEach((e) => {
    const eData = e.data as unknown as ProcessEdgeData | undefined;
    const srcNode = allNodeMap.get(e.source);
    const tgtNode = allNodeMap.get(e.target);
    if (!srcNode || !tgtNode) return;

    const srcLayer = (srcNode.data as any)?.layerId;
    const tgtLayer = (tgtNode.data as any)?.layerId;
    const edgeLayer = eData?.layerId;

    // Strictly exclude sensors
    if (
      edgeLayer === EXCLUDED_SENSOR_LAYER ||
      srcLayer === EXCLUDED_SENSOR_LAYER ||
      tgtLayer === EXCLUDED_SENSOR_LAYER ||
      eData?.streamType === 'sensor'
    ) {
      return;
    }

    // Electrical lines -> mark target/source equipment as having an explicit electrical link
    if (
      edgeLayer === 'layer_electrical' ||
      eData?.streamType === 'electrical' ||
      (srcNode.data as any)?.equipmentId === 'electrical_power_point' ||
      (tgtNode.data as any)?.equipmentId === 'electrical_power_point'
    ) {
      if (processEquipMap.has(e.target)) electricalLinkedNodeIds.add(e.target);
      if (processEquipMap.has(e.source)) electricalLinkedNodeIds.add(e.source);
      return;
    }

    // Exclude air lines from mass/water balance
    if (eData?.streamType === 'air' || (srcNode.data as any)?.equipmentId === 'air_addition_point') {
      return;
    }

    // Reagent lines -> go to Reagents Balance
    const srcEqId = (srcNode.data as any)?.equipmentId || '';
    const isReagentStream =
      eData?.streamType === 'reagents' ||
      REAGENT_EQUIPMENT_IDS.has(srcEqId) ||
      (srcNode.type === 'annotation' &&
        (srcNode.data as any)?.streamType === 'reagents');

    if (isReagentStream) {
      reagentEdges.push(e);
      return;
    }

    // Mass & Water process edges: at least one endpoint is a process equipment node,
    // and the other is either another equipment node OR a free-ending endpoint/annotation (e.g. Cyclone O/F or Water addition)!
    const hasEquip = processEquipMap.has(e.source) || processEquipMap.has(e.target);
    if (hasEquip && isConnectableProcessAnchor(srcNode) && isConnectableProcessAnchor(tgtNode)) {
      processEdges.push(e);
    }
  });

  // Track incoming/outgoing edge counts per node
  const inCountMap = new Map<string, number>();
  const outCountMap = new Map<string, number>();
  processEdges.forEach((e) => {
    outCountMap.set(e.source, (outCountMap.get(e.source) || 0) + 1);
    inCountMap.set(e.target, (inCountMap.get(e.target) || 0) + 1);
  });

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

  const workingList: WorkingStream[] = processEdges.map((edge, idx) => {
    const eData = edge.data as unknown as ProcessEdgeData | undefined;
    const srcNode = allNodeMap.get(edge.source);
    const userInput = state.streams[edge.id];

    // Detect if source is a Water Addition point
    const isWaterSourceNode =
      (srcNode?.data as any)?.equipmentId === 'water_addition_point' ||
      (srcNode?.type === 'annotation' && (srcNode.data as any)?.streamType === 'water');

    const role: StreamRole =
      userInput?.streamRole && userInput.streamRole !== 'auto'
        ? userInput.streamRole
        : isWaterSourceNode
        ? 'water'
        : detectRole(eData, userInput);

    let tms: number | null = isValidNum(userInput?.tms) ? userInput.tms : null;
    let solidsPct: number | null = isValidNum(userInput?.solidsPct) ? userInput.solidsPct : null;
    let waterFlow: number | null = isValidNum(userInput?.waterFlow) ? userInput.waterFlow : null;
    const sg: number = isValidNum(userInput?.sg) && userInput.sg > 0 ? userInput.sg : defaultSg;
    const grade: number | null = isValidNum(userInput?.grade) ? userInput.grade : null;

    let tmsSource: 'user' | 'calc' | 'missing' = tms !== null ? 'user' : 'missing';
    let solidsPctSource: 'user' | 'calc' | 'missing' = solidsPct !== null ? 'user' : 'missing';
    let waterFlowSource: 'user' | 'calc' | 'missing' = waterFlow !== null ? 'user' : 'missing';
    const gradeSource: 'user' | 'calc' | 'missing' = grade !== null ? 'user' : 'missing';

    if (role === 'water' || role === 'reagent') {
      tms = 0;
      tmsSource = 'calc';
      solidsPct = 0;
      solidsPctSource = 'calc';
    }

    return {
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
  });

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

  // Iterative conservation solver
  for (let iter = 0; iter < 25; iter++) {
    let anyChanged = false;
    for (const ws of workingList) {
      if (closeIntraStream(ws)) anyChanged = true;
    }

    for (const node of equipmentNodes) {
      const inStreams = workingList.filter((w) => w.edge.target === node.id);
      const outStreams = workingList.filter((w) => w.edge.source === node.id);
      if (inStreams.length === 0 || outStreams.length === 0) continue;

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

  workingList.forEach(closeIntraStream);

  // Totals for global summary
  let freshFeedTms = 0;
  let freshFeedMetal = 0;
  let freshWaterM3h = 0;
  let reclaimWaterM3h = 0;
  let concentrateTms = 0;
  let concentrateMetal = 0;
  let tailingsTms = 0;

  const isSourceFreshFeedNode = (nodeId: string): boolean => {
    const n = allNodeMap.get(nodeId);
    const eqId = (n?.data as any)?.equipmentId || '';
    const incoming = inCountMap.get(nodeId) || 0;
    return (
      incoming === 0 ||
      n?.type === 'annotation' ||
      eqId === 'terminal_feed' ||
      eqId === 'haul_truck' ||
      eqId === 'tico_truck' ||
      eqId === 'water_addition_point'
    );
  };

  const isTargetFinalNode = (nodeId: string): boolean => {
    const n = allNodeMap.get(nodeId);
    const eqId = (n?.data as any)?.equipmentId || '';
    const outgoing = outCountMap.get(nodeId) || 0;
    return (
      outgoing === 0 ||
      n?.type === 'annotation' ||
      eqId === 'terminal_concentrate' ||
      eqId === 'terminal_tailings' ||
      eqId === 'tailings_dam'
    );
  };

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
      const targetEqId = (allNodeMap.get(ws.edge.target)?.data as any)?.equipmentId || '';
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

  const getNodeTagAndName = (nodeId: string) => {
    const n = allNodeMap.get(nodeId);
    if (!n) return { tag: nodeId, name: nodeId };
    if (n.type === 'annotation') {
      const aData = n.data as unknown as AnnotationNodeData;
      const lbl = aData?.title?.trim() || (aData?.isEndpoint ? 'Salida Libre' : 'Adición');
      return { tag: lbl, name: lbl };
    }
    const eqData = n.data as unknown as EquipmentNodeData;
    return { tag: eqData?.tag || n.id, name: eqData?.name || eqData?.tag || n.id };
  };

  const diagnostics: BalanceDiagnostic[] = [];
  const solvedStreams: SolvedStream[] = workingList.map((ws) => {
    const srcInfo = getNodeTagAndName(ws.edge.source);
    const tgtInfo = getNodeTagAndName(ws.edge.target);
    const eData = ws.edge.data as unknown as ProcessEdgeData | undefined;

    const code = `S-${String(ws.streamNumber).padStart(2, '0')}`;
    const label = eData?.label || `${srcInfo.tag} → ${tgtInfo.tag}`;

    const slurryMass = ws.tms !== null && ws.waterFlow !== null ? ws.tms + ws.waterFlow : null;
    const solidsVolume = ws.tms !== null ? ws.tms / ws.sg : null;
    const slurryVolume = solidsVolume !== null && ws.waterFlow !== null ? solidsVolume + ws.waterFlow : null;
    const slurryDensity =
      slurryMass !== null && slurryVolume !== null && slurryVolume > 0 ? slurryMass / slurryVolume : null;
    const metalContent =
      ws.tms !== null && ws.grade !== null
        ? state.metalUnit === '%'
          ? (ws.tms * ws.grade) / 100
          : (ws.tms * ws.grade) / 1000
        : null;
    const recoveryPct =
      metalContent !== null && freshFeedMetal > 0 ? (metalContent / freshFeedMetal) * 100 : null;

    const missingTms = (ws.role === 'slurry' || ws.role === 'dry') && ws.tms === null;
    const missingWater = (ws.role === 'water' || ws.role === 'reagent') && ws.waterFlow === null;
    const missingSolidsPct = ws.role === 'slurry' && ws.solidsPct === null && ws.waterFlow === null;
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
        title: `${code} (${srcInfo.tag} → ${tgtInfo.tag}): Falta caudal de agua`,
        detail: 'Ingresa el flujo de agua (m³/h) en la celda amarilla para cerrar el balance hídrico.',
      });
    } else if (missingTms && missingSolidsPct) {
      diagnostics.push({
        id: `diag_ts_${ws.edge.id}`,
        severity: 'warning',
        targetType: 'stream',
        targetId: ws.edge.id,
        field: 'tms',
        title: `${code} (${srcInfo.tag} → ${tgtInfo.tag}): Falta TMS/h y % Sólidos`,
        detail: isFreshFeed
          ? 'Corriente de alimentación fresca: ingresa TMS/h y % Sólidos (o Agua m³/h).'
          : 'Ingresa TMS/h y % Sólidos o define la partición en el equipo de origen.',
      });
    } else if (missingTms) {
      diagnostics.push({
        id: `diag_t_${ws.edge.id}`,
        severity: 'warning',
        targetType: 'stream',
        targetId: ws.edge.id,
        field: 'tms',
        title: `${code} (${srcInfo.tag} → ${tgtInfo.tag}): Falta Tonelaje Seco (TMS/h)`,
        detail: 'Completa la celda amarilla de TMS/h para propagar el balance.',
      });
    } else if (missingSolidsPct) {
      diagnostics.push({
        id: `diag_s_${ws.edge.id}`,
        severity: 'warning',
        targetType: 'stream',
        targetId: ws.edge.id,
        field: 'solidsPct',
        title: `${code} (${srcInfo.tag} → ${tgtInfo.tag}): Falta % Sólidos (o Agua m³/h)`,
        detail: 'Ingresa % Sólidos o Agua (m³/h) para calcular pulpa y densidad.',
      });
    }

    return {
      edgeId: ws.edge.id,
      streamNumber: ws.streamNumber,
      code,
      label,
      sourceNodeId: ws.edge.source,
      targetNodeId: ws.edge.target,
      sourceTag: srcInfo.tag,
      targetTag: tgtInfo.tag,
      sourceName: srcInfo.name,
      targetName: tgtInfo.name,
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

  // Equipment node checks + Water by Equipment
  const waterByEquipment: WaterByEquipmentRow[] = [];
  const nodeChecks: NodeBalanceCheck[] = equipmentNodes.map((node) => {
    const data = node.data as unknown as EquipmentNodeData;
    const inEdges = solvedStreams.filter((s) => s.targetNodeId === node.id);
    const outEdges = solvedStreams.filter((s) => s.sourceNodeId === node.id);
    const isSplitter = outEdges.filter((o) => o.role !== 'water' && o.role !== 'reagent').length >= 2;

    const freshWaterInM3h = inEdges
      .filter((e) => e.role === 'water')
      .reduce((a, b) => a + (b.waterFlow || 0), 0);
    const slurryWaterInM3h = inEdges
      .filter((e) => e.role !== 'water')
      .reduce((a, b) => a + (b.waterFlow || 0), 0);
    const totalWaterInM3h = freshWaterInM3h + slurryWaterInM3h;
    const waterOutM3h = outEdges.reduce((a, b) => a + (b.waterFlow || 0), 0);

    if (inEdges.length > 0 || outEdges.length > 0) {
      waterByEquipment.push({
        nodeId: node.id,
        tag: data.tag || node.id,
        name: data.name || 'Equipo',
        freshWaterInM3h,
        slurryWaterInM3h,
        totalWaterInM3h,
        waterOutM3h,
        netDiffM3h: waterOutM3h - totalWaterInM3h,
      });
    }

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
      message = isSplitter
        ? `Separador con ${outEdges.length} salidas: ingresa % Partición o datos en al menos ${outEdges.length - 1} salida(s).`
        : 'Faltan datos en alguna corriente de entrada o salida.';
    } else if (solidImbalanced || waterImbalanced) {
      status = 'imbalanced';
      const parts: string[] = [];
      if (solidImbalanced && solidDiff !== null) parts.push(`Sólidos: ${solidDiff > 0 ? '+' : ''}${solidDiff.toFixed(1)} t/h`);
      if (waterImbalanced && waterDiff !== null) parts.push(`Agua: ${waterDiff > 0 ? '+' : ''}${waterDiff.toFixed(1)} m³/h`);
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

  // =========================================================================
  // REAGENTS BALANCE (Summed by Reagent & by Equipment)
  // =========================================================================
  const reagentInputsMap = state.reagents || {};
  const reagentLines: SolvedReagentLine[] = reagentEdges.map((edge) => {
    const srcInfo = getNodeTagAndName(edge.source);
    const tgtInfo = getNodeTagAndName(edge.target);
    const eData = edge.data as unknown as ProcessEdgeData | undefined;
    const inp = reagentInputsMap[edge.id] || {};

    const reagentName = (inp.reagentName || eData?.label || srcInfo.tag || 'Reactivo').trim();
    const dosageGt = isValidNum(inp.dosageGt) ? inp.dosageGt : null;
    const directKgH = isValidNum(inp.directKgH) ? inp.directKgH : null;
    const concentrationPct = isValidNum(inp.concentrationPct) && inp.concentrationPct > 0 ? inp.concentrationPct : null;
    const unitCostUsdKg = isValidNum(inp.unitCostUsdKg) ? inp.unitCostUsdKg : null;

    let kgPerHour: number | null = directKgH;
    let resolvedDosageGt: number | null = dosageGt;

    if (kgPerHour === null && resolvedDosageGt !== null && freshFeedTms > 0) {
      kgPerHour = (freshFeedTms * resolvedDosageGt) / 1000;
    } else if (resolvedDosageGt === null && kgPerHour !== null && freshFeedTms > 0) {
      resolvedDosageGt = (kgPerHour * 1000) / freshFeedTms;
    }

    const kgPerDay = kgPerHour !== null ? kgPerHour * operatingHours : null;
    const tonsPerMonth = kgPerDay !== null ? (kgPerDay * 30) / 1000 : null;
    const solutionLph =
      kgPerHour !== null && concentrationPct !== null ? (kgPerHour / (concentrationPct / 100)) : null;
    const dailyCostUsd = kgPerDay !== null && unitCostUsdKg !== null ? kgPerDay * unitCostUsdKg : null;

    return {
      edgeId: edge.id,
      reagentName,
      targetNodeId: edge.target,
      targetTag: tgtInfo.tag,
      targetName: tgtInfo.name,
      dosageGt: resolvedDosageGt,
      kgPerHour,
      kgPerDay,
      tonsPerMonth,
      concentrationPct,
      solutionLph,
      unitCostUsdKg,
      dailyCostUsd,
      missingDosage: dosageGt === null && directKgH === null,
    };
  });

  // Group and sum reagents by name (case-insensitive)
  const reagentGroupMap = new Map<string, ReagentSummaryRow>();
  reagentLines.forEach((rl) => {
    const key = rl.reagentName.toLowerCase();
    const existing = reagentGroupMap.get(key);
    if (!existing) {
      reagentGroupMap.set(key, {
        reagentName: rl.reagentName,
        pointsCount: 1,
        equipmentList: [rl.targetTag],
        totalDosageGt: rl.dosageGt || 0,
        totalKgH: rl.kgPerHour || 0,
        totalKgDay: rl.kgPerDay || 0,
        totalTonsMonth: rl.tonsPerMonth || 0,
        totalDailyCostUsd: rl.dailyCostUsd || 0,
      });
    } else {
      existing.pointsCount += 1;
      if (!existing.equipmentList.includes(rl.targetTag)) {
        existing.equipmentList.push(rl.targetTag);
      }
      existing.totalDosageGt += rl.dosageGt || 0;
      existing.totalKgH += rl.kgPerHour || 0;
      existing.totalKgDay += rl.kgPerDay || 0;
      existing.totalTonsMonth += rl.tonsPerMonth || 0;
      existing.totalDailyCostUsd += rl.dailyCostUsd || 0;
    }
  });
  const reagentTotals = Array.from(reagentGroupMap.values());
  const totalReagentKgDay = reagentTotals.reduce((a, b) => a + b.totalKgDay, 0);
  const totalReagentDailyCostUsd = reagentTotals.reduce((a, b) => a + b.totalDailyCostUsd, 0);

  // =========================================================================
  // ELECTRICAL BALANCE (All process equipment, excluding passive terminals/sensors)
  // =========================================================================
  const PASSIVE_EQUIP_IDS = new Set([
    'terminal_feed',
    'terminal_concentrate',
    'terminal_tailings',
    'tailings_dam',
    'stockpile',
    'ore_bin',
    'hydrocyclone',
    'cyclone_dewatering',
    'hydrocyclone_cyclowash',
    'recyclone',
    'cyclone_battery',
    'distributor_box',
    'reagent_addition',
    'water_addition_point',
    'air_addition_point',
  ]);

  const elecInputsMap = state.electrical || {};
  const electricalItems: SolvedElectricalItem[] = equipmentNodes
    .filter((n) => {
      const eqId = (n.data as any)?.equipmentId || '';
      return !PASSIVE_EQUIP_IDS.has(eqId) || electricalLinkedNodeIds.has(n.id);
    })
    .map((node) => {
      const data = node.data as unknown as EquipmentNodeData;
      const inp = elecInputsMap[node.id] || {};
      const parsedSpecKw = parsePowerKwFromSpecs(data.specs);
      const installedKw = isValidNum(inp.installedKw) ? inp.installedKw : parsedSpecKw;
      const loadFactorPct = isValidNum(inp.loadFactorPct) ? inp.loadFactorPct : 85;
      const operatingKw = installedKw !== null ? installedKw * (loadFactorPct / 100) : null;
      const kwhPerDay = operatingKw !== null ? operatingKw * operatingHours : null;
      const kwhPerTon = operatingKw !== null && freshFeedTms > 0 ? operatingKw / freshFeedTms : null;

      return {
        nodeId: node.id,
        tag: data.tag || node.id,
        name: data.name || 'Equipo',
        category: data.category || 'proceso',
        hasExplicitElectricalLink: electricalLinkedNodeIds.has(node.id),
        installedKw,
        loadFactorPct,
        operatingKw,
        kwhPerDay,
        kwhPerTon,
        voltage: inp.voltage || '480 V',
        missingPower: installedKw === null,
      };
    });

  const totalInstalledKw = electricalItems.reduce((a, b) => a + (b.installedKw || 0), 0);
  const totalOperatingKw = electricalItems.reduce((a, b) => a + (b.operatingKw || 0), 0);
  const totalKwhPerDay = totalOperatingKw * operatingHours;
  const specificEnergyKwhPerTon = freshFeedTms > 0 ? totalOperatingKw / freshFeedTms : null;

  const completeStreams = solvedStreams.filter((s) => s.isComplete).length;
  const totalStreams = solvedStreams.length;
  const completionPct = totalStreams > 0 ? Math.round((completeStreams / totalStreams) * 100) : 0;

  return {
    streams: solvedStreams,
    nodeChecks,
    reagentLines,
    reagentTotals,
    electricalItems,
    waterByEquipment,
    diagnostics,
    summary: {
      totalStreams,
      completeStreams,
      completionPct,
      freshFeedTms,
      freshFeedTpd: freshFeedTms * operatingHours,
      freshWaterM3h,
      freshWaterM3d: freshWaterM3h * operatingHours,
      reclaimWaterM3h,
      waterConsumptionM3PerTon: freshFeedTms > 0 ? freshWaterM3h / freshFeedTms : null,
      concentrateTms,
      tailingsTms,
      freshFeedMetal,
      concentrateMetal,
      overallRecoveryPct: freshFeedMetal > 0 ? (concentrateMetal / freshFeedMetal) * 100 : null,
      totalInstalledKw,
      totalOperatingKw,
      totalKwhPerDay,
      specificEnergyKwhPerTon,
      totalReagentKgDay,
      totalReagentDailyCostUsd,
    },
  };
}

/**
 * Available Balance Variables for Linked Cajetines on the Flowsheet
 */
export const BALANCE_CAJETIN_VARIABLES: Record<
  'mass' | 'water' | 'reagents' | 'electrical',
  { id: string; label: string; unit: string }[]
> = {
  mass: [
    { id: 'tms', label: 'Sólidos Secos', unit: 'TMS/h' },
    { id: 'tmsDay', label: 'Sólidos Diarios', unit: 'TMS/d' },
    { id: 'solidsPct', label: '% Sólidos', unit: '%' },
    { id: 'waterFlow', label: 'Cantidad de Agua', unit: 'm³/h' },
    { id: 'waterDay', label: 'Agua Diaria', unit: 'm³/d' },
    { id: 'slurryMass', label: 'Pulpa Total', unit: 't/h' },
    { id: 'slurryDensity', label: 'Densidad Pulpa', unit: 't/m³' },
    { id: 'slurryVolume', label: 'Caudal Vol. Pulpa', unit: 'm³/h' },
    { id: 'sg', label: 'Gravedad Esp. (SG)', unit: 't/m³' },
    { id: 'waterPerTon', label: 'Ratio Agua/Sól.', unit: 'm³/t' },
    { id: 'grade', label: 'Ley Metal', unit: '% / g/t' },
    { id: 'metalContent', label: 'Fino Metal', unit: 't/h o kg/h' },
    { id: 'recoveryPct', label: 'Recuperación', unit: '%' },
  ],
  water: [
    { id: 'waterFlow', label: 'Cantidad de Agua', unit: 'm³/h' },
    { id: 'waterDay', label: 'Agua Diaria', unit: 'm³/d' },
    { id: 'solidsPct', label: '% Sólidos', unit: '%' },
    { id: 'waterPerTon', label: 'Ratio Agua/Sól.', unit: 'm³/t' },
    { id: 'slurryMass', label: 'Pulpa Total', unit: 't/h' },
    { id: 'slurryDensity', label: 'Densidad Pulpa', unit: 't/m³' },
    { id: 'slurryVolume', label: 'Caudal Vol. Pulpa', unit: 'm³/h' },
    { id: 'tms', label: 'Sólidos Secos', unit: 'TMS/h' },
  ],
  reagents: [
    { id: 'dosageGt', label: 'Dosificación', unit: 'g/t' },
    { id: 'kgPerHour', label: 'Consumo Hora', unit: 'kg/h' },
    { id: 'kgPerDay', label: 'Consumo Día', unit: 'kg/d' },
    { id: 'concentrationPct', label: 'Concentración', unit: '%' },
    { id: 'solutionLph', label: 'Solución', unit: 'L/h' },
  ],
  electrical: [
    { id: 'installedKw', label: 'Pot. Instalada', unit: 'kW' },
    { id: 'loadFactorPct', label: 'Factor Carga', unit: '%' },
    { id: 'operatingKw', label: 'Pot. Operativa', unit: 'kW' },
    { id: 'kwhPerDay', label: 'Energía Día', unit: 'kWh/d' },
    { id: 'kwhPerTon', label: 'Cons. Espec.', unit: 'kWh/t' },
  ],
};

/**
 * Evaluate a single live Balance variable for a specific stream, reagent line, or electrical item.
 */
export function resolveBalanceVariableValue(
  solved: SolvedMassBalance,
  balanceState: MassBalanceState,
  mode: 'mass' | 'water' | 'reagents' | 'electrical',
  targetId: string,
  varId: string
): string {
  const hours = balanceState.operatingHoursPerDay || 24;

  if (mode === 'mass' || mode === 'water') {
    const s = solved.streams.find((st) => st.edgeId === targetId);
    if (!s) return '—';
    if (varId === 'tms') return s.tms !== null ? `${s.tms.toFixed(1)} t/h` : 'Falta';
    if (varId === 'tmsDay') return s.tms !== null ? `${(s.tms * hours).toFixed(0)} t/d` : 'Falta';
    if (varId === 'solidsPct') return s.solidsPct !== null ? `${s.solidsPct.toFixed(1)} %` : 'Falta';
    if (varId === 'waterFlow') return s.waterFlow !== null ? `${s.waterFlow.toFixed(1)} m³/h` : 'Falta';
    if (varId === 'waterDay') return s.waterFlow !== null ? `${(s.waterFlow * hours).toFixed(0)} m³/d` : 'Falta';
    if (varId === 'waterPerTon')
      return s.waterFlow !== null && s.tms && s.tms > 0 ? `${(s.waterFlow / s.tms).toFixed(2)} m³/t` : '—';
    if (varId === 'sg') return `${s.sg.toFixed(2)}`;
    if (varId === 'slurryMass') return s.slurryMass !== null ? `${s.slurryMass.toFixed(1)} t/h` : '—';
    if (varId === 'slurryDensity') return s.slurryDensity !== null ? `${s.slurryDensity.toFixed(3)} t/m³` : '—';
    if (varId === 'slurryVolume') return s.slurryVolume !== null ? `${s.slurryVolume.toFixed(1)} m³/h` : '—';
    if (varId === 'grade')
      return s.grade !== null ? `${s.grade.toFixed(2)} ${balanceState.metalUnit}` : '—';
    if (varId === 'metalContent')
      return s.metalContent !== null
        ? `${s.metalContent.toFixed(2)} ${balanceState.metalUnit === '%' ? 't/h' : 'kg/h'}`
        : '—';
    if (varId === 'recoveryPct') return s.recoveryPct !== null ? `${s.recoveryPct.toFixed(1)} %` : '—';
    return '—';
  }

  if (mode === 'reagents') {
    const rl = solved.reagentLines.find((r) => r.edgeId === targetId);
    if (!rl) return '—';
    if (varId === 'dosageGt') return rl.dosageGt !== null ? `${rl.dosageGt.toFixed(1)} g/t` : 'Falta';
    if (varId === 'kgPerHour') return rl.kgPerHour !== null ? `${rl.kgPerHour.toFixed(2)} kg/h` : 'Falta';
    if (varId === 'kgPerDay') return rl.kgPerDay !== null ? `${rl.kgPerDay.toFixed(1)} kg/d` : 'Falta';
    if (varId === 'concentrationPct')
      return rl.concentrationPct !== null ? `${rl.concentrationPct.toFixed(1)} %` : '—';
    if (varId === 'solutionLph') return rl.solutionLph !== null ? `${rl.solutionLph.toFixed(1)} L/h` : '—';
    return '—';
  }

  if (mode === 'electrical') {
    const el = solved.electricalItems.find((e) => e.nodeId === targetId);
    if (!el) return '—';
    if (varId === 'installedKw') return el.installedKw !== null ? `${el.installedKw.toFixed(1)} kW` : 'Falta';
    if (varId === 'loadFactorPct') return `${el.loadFactorPct.toFixed(0)} %`;
    if (varId === 'operatingKw') return el.operatingKw !== null ? `${el.operatingKw.toFixed(1)} kW` : 'Falta';
    if (varId === 'kwhPerDay') return el.kwhPerDay !== null ? `${el.kwhPerDay.toFixed(0)} kWh/d` : '—';
    if (varId === 'kwhPerTon') return el.kwhPerTon !== null ? `${el.kwhPerTon.toFixed(2)} kWh/t` : '—';
    return '—';
  }

  return '—';
}

/**
 * Compute live cell data & per-cell bindings for a Cajetín linked to Mass/Water/Reagents/Electrical Balance.
 */
export function buildLinkedCajetinData(
  solved: SolvedMassBalance,
  balanceState: MassBalanceState,
  mode: 'mass' | 'water' | 'reagents' | 'electrical',
  targetId: string,
  variables: string[]
): {
  title: string;
  rows: number;
  cols: number;
  data: Record<string, string>;
  cellBindings: Record<string, TableCellBinding>;
} | null {
  const vars =
    variables.length > 0
      ? variables
      : mode === 'water'
      ? ['waterFlow', 'waterDay', 'solidsPct']
      : mode === 'reagents'
      ? ['dosageGt', 'kgPerHour', 'kgPerDay']
      : mode === 'electrical'
      ? ['installedKw', 'operatingKw', 'kwhPerDay']
      : ['tms', 'solidsPct', 'waterFlow', 'slurryMass', 'slurryDensity'];

  const varMeta = BALANCE_CAJETIN_VARIABLES[mode];
  const data: Record<string, string> = {};
  const cellBindings: Record<string, TableCellBinding> = {};

  if (mode === 'mass' || mode === 'water') {
    const s = solved.streams.find((st) => st.edgeId === targetId);
    if (!s) return null;
    vars.forEach((vid, i) => {
      const r = i + 1;
      const meta = varMeta.find((v) => v.id === vid);
      data[`A${r}`] = meta ? `${meta.label}` : vid;
      data[`B${r}`] = resolveBalanceVariableValue(solved, balanceState, mode, targetId, vid);
      cellBindings[`B${r}`] = { mode, targetId, varId: vid };
    });
    return {
      title: `${s.code} · ${s.label}`,
      rows: vars.length,
      cols: 2,
      data,
      cellBindings,
    };
  }

  if (mode === 'reagents') {
    const rl = solved.reagentLines.find((r) => r.edgeId === targetId);
    if (!rl) return null;
    vars.forEach((vid, i) => {
      const r = i + 1;
      const meta = varMeta.find((v) => v.id === vid);
      data[`A${r}`] = meta ? meta.label : vid;
      data[`B${r}`] = resolveBalanceVariableValue(solved, balanceState, mode, targetId, vid);
      cellBindings[`B${r}`] = { mode, targetId, varId: vid };
    });
    return {
      title: `Reactivo: ${rl.reagentName} → ${rl.targetTag}`,
      rows: vars.length,
      cols: 2,
      data,
      cellBindings,
    };
  }

  if (mode === 'electrical') {
    const el = solved.electricalItems.find((e) => e.nodeId === targetId);
    if (!el) return null;
    vars.forEach((vid, i) => {
      const r = i + 1;
      const meta = varMeta.find((v) => v.id === vid);
      data[`A${r}`] = meta ? meta.label : vid;
      data[`B${r}`] = resolveBalanceVariableValue(solved, balanceState, mode, targetId, vid);
      cellBindings[`B${r}`] = { mode, targetId, varId: vid };
    });
    return {
      title: `Potencia: ${el.tag}`,
      rows: vars.length,
      cols: 2,
      data,
      cellBindings,
    };
  }

  return null;
}

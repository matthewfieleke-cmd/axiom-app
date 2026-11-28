import React from 'react';
import type { WidgetConfig } from '../../types/curriculum';
import { CoordinateGraphWidget } from './CoordinateGraphWidget';
import { AlgorithmTraceWidget } from './AlgorithmTraceWidget';
import { LogicGateWidget } from './LogicGateWidget';
import { CircuitSandboxWidget } from './CircuitSandboxWidget';
import { PhysicsSimWidget } from './PhysicsSimWidget';
import { ChemistryLabWidget } from './ChemistryLabWidget';
import { BioSystemWidget } from './BioSystemWidget';
import { CosmicTimelineWidget } from './CosmicTimelineWidget';

interface WidgetRendererProps {
  config: WidgetConfig;
  accentColor: string;
}

export const WidgetRenderer: React.FC<WidgetRendererProps> = ({ config, accentColor }) => {
  switch (config.type) {
    case 'coordinate-graph':
      return <CoordinateGraphWidget config={config} accentColor={accentColor} />;
    case 'algorithm-trace':
      return <AlgorithmTraceWidget config={config} accentColor={accentColor} />;
    case 'logic-gate':
      return <LogicGateWidget config={config} accentColor={accentColor} />;
    case 'circuit-sandbox':
      return <CircuitSandboxWidget config={config} accentColor={accentColor} />;
    case 'physics-sim':
      return <PhysicsSimWidget config={config} accentColor={accentColor} />;
    case 'chemistry-lab':
      return <ChemistryLabWidget config={config} accentColor={accentColor} />;
    case 'bio-system':
      return <BioSystemWidget config={config} accentColor={accentColor} />;
    case 'cosmic-timeline':
      return <CosmicTimelineWidget config={config} accentColor={accentColor} />;
  }
};

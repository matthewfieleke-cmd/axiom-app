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
import { PaperFoldWidget } from './explorer/PaperFoldWidget';
import { CaesarCipherWidget } from './explorer/CaesarCipherWidget';
import { VaultLockWidget } from './explorer/VaultLockWidget';
import { LedResistorWidget } from './explorer/LedResistorWidget';
import { MarsLanderWidget } from './explorer/MarsLanderWidget';
import { IceLatticeWidget } from './explorer/IceLatticeWidget';
import { CreatureEvoWidget } from './explorer/CreatureEvoWidget';
import { CosmicCalendarWidget } from './explorer/CosmicCalendarWidget';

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
    case 'paper-fold':
      return <PaperFoldWidget config={config} accentColor={accentColor} />;
    case 'caesar-cipher':
      return <CaesarCipherWidget config={config} accentColor={accentColor} />;
    case 'vault-lock':
      return <VaultLockWidget config={config} accentColor={accentColor} />;
    case 'led-resistor':
      return <LedResistorWidget config={config} accentColor={accentColor} />;
    case 'mars-lander':
      return <MarsLanderWidget config={config} accentColor={accentColor} />;
    case 'ice-lattice':
      return <IceLatticeWidget config={config} accentColor={accentColor} />;
    case 'creature-evo':
      return <CreatureEvoWidget config={config} accentColor={accentColor} />;
    case 'cosmic-calendar':
      return <CosmicCalendarWidget config={config} accentColor={accentColor} />;
  }
};

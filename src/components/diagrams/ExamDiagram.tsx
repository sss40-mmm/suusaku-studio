import React from 'react';
import { DiagramSpec } from '../../types/test';
import {
  BoxPlotSvg,
  FrequencyTableView,
  HistogramSvg,
  PieChartSvg,
  ProbabilitySvg,
} from './StatsDiagrams';
import { FunctionGraphSvg, InverseTableView } from './FunctionDiagrams';
import {
  ConstructionSvg,
  PlaneAngleSvg,
  ProofFigureSvg,
  PythagoreanSvg,
  Solid3DSvg,
} from './GeometrySolidDiagrams';

interface ExamDiagramProps {
  spec: DiagramSpec;
  label?: string; // e.g. '図 1', '表'
  showSolution?: boolean;
  diagramId?: string; // Used in Step 4 for Word(.docx) high-res PNG capture
}

export const ExamDiagram: React.FC<ExamDiagramProps> = ({
  spec,
  label,
  showSolution = false,
  diagramId,
}) => {
  const isTable =
    spec.kind === 'frequency_table' || spec.kind === 'inverse_table';
  const resolvedLabel = label ?? (isTable ? '表' : '図');

  return (
    <div
      data-diagram-id={diagramId}
      className="inline-flex flex-col items-start max-w-full"
    >
      {resolvedLabel && (
        <div className="font-exam-gothic font-bold text-[12.5px] text-black mb-1 leading-none">
          {resolvedLabel}
        </div>
      )}

      {spec.kind === 'boxplot' && <BoxPlotSvg spec={spec} />}
      {spec.kind === 'histogram' && <HistogramSvg spec={spec} />}
      {spec.kind === 'frequency_table' && <FrequencyTableView spec={spec} />}
      {spec.kind === 'pie_chart' && <PieChartSvg spec={spec} />}
      {spec.kind === 'probability' && <ProbabilitySvg spec={spec} />}
      {spec.kind === 'function_graph' && <FunctionGraphSvg spec={spec} />}
      {spec.kind === 'inverse_table' && <InverseTableView spec={spec} />}
      {spec.kind === 'plane_angle' && <PlaneAngleSvg spec={spec} />}
      {spec.kind === 'construction' && (
        <ConstructionSvg spec={spec} showSolution={showSolution} />
      )}
      {spec.kind === 'proof_figure' && <ProofFigureSvg spec={spec} />}
      {spec.kind === 'pythagorean' && <PythagoreanSvg spec={spec} />}
      {spec.kind === 'solid_3d' && <Solid3DSvg spec={spec} />}
    </div>
  );
};

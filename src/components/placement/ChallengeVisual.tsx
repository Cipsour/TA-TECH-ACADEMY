import React from 'react';
import type { ChallengeVisual as Visual } from '../../data/placementChallenges';
import { ScratchBlocks } from './ScratchBlocks';
import { PythonSnippet } from './PythonSnippet';
import { RobotGrid } from './RobotGrid';
import { StepList } from './StepList';
import { NumberSequence } from './NumberSequence';

/** Chọn đúng hình minh họa theo loại thử thách. */
export const ChallengeVisual: React.FC<{ visual: Visual }> = ({ visual }) => {
  switch (visual.kind) {
    case 'scratch':
      return <ScratchBlocks blocks={visual.blocks} />;
    case 'code':
      return <PythonSnippet lines={visual.lines} />;
    case 'robot':
      return <RobotGrid size={visual.size} start={visual.start} commands={visual.commands} />;
    case 'steps':
      return <StepList steps={visual.steps} />;
    case 'numbers':
      return <NumberSequence numbers={visual.numbers} />;
  }
};

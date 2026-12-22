import { ToolGuideContent } from '../types/platform';
import { TOOL_LANDING_A } from './toolLandingA';
import { TOOL_LANDING_B } from './toolLandingB';

export const TOOL_LANDING_CONTENT: Record<string, ToolGuideContent> = {
  ...TOOL_LANDING_A,
  ...TOOL_LANDING_B,
};

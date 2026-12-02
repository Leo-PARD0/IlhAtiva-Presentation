import { createContext, useContext } from "react";

const StageAnimationContext = createContext(true);

export function useStageAnimationsEnabled() {
  return useContext(StageAnimationContext);
}

export default StageAnimationContext;

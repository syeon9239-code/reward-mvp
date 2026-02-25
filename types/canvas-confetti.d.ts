declare module "canvas-confetti" {
  type CreateTypes = {
    particleCount?: number;
    spread?: number;
    origin?: { x?: number; y?: number };
    ticks?: number;
  };

  type ConfettiFn = (options?: CreateTypes) => Promise<null> | null;

  const confetti: ConfettiFn;
  export default confetti;
}

import { cn } from "cn";

// The app icon in whichever theme is active.
export const LoopyIcon = ({ size, className }: { size: number; className?: string }) => (
  <>
    <img src="/brand/loopy-icon-light.svg" alt="" width={size} height={size} className={cn("dark:hidden", className)} />
    <img src="/brand/loopy-icon-dark.svg" alt="" width={size} height={size} className={cn("hidden dark:block", className)} />
  </>
);

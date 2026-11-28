import { cn } from "@/lib/utils";

export const BentoGrid = ({ className, children }: { className?: string; children?: React.ReactNode }) => {
  return (
    <div className={cn("mx-auto grid max-w-6xl grid-cols-1 gap-4 md:auto-rows-[24rem] md:grid-cols-3", className)}>
      {children}
    </div>
  );
};

export const BentoGridItem = ({
  className,
  title,
  description,
  header,
  icon,
}: {
  className?: string;
  title?: string | React.ReactNode;
  description?: string | React.ReactNode;
  header?: React.ReactNode;
  icon?: React.ReactNode;
}) => {
  return (
    <div
      className={cn(
        "flex h-full flex-col justify-between gap-5 overflow-hidden rounded-lg bg-card p-5 ring-1 ring-white/10 transition-shadow duration-200 hover:ring-white/20",
        className,
      )}
    >
      {header}
      <div className="px-1 pb-1">
        {icon}
        <div className="mb-1.5 text-lg font-semibold tracking-tight text-navy">{title}</div>
        <div className="text-[15px] leading-snug text-navy-soft">{description}</div>
      </div>
    </div>
  );
};

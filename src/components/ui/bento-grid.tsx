import { cn } from "@/lib/utils";

export const BentoGrid = ({
  className,
  children,
}: {
  className?: string;
  children?: React.ReactNode;
}) => {
  return (
    <div
      className={cn(
        "mx-auto grid max-w-6xl grid-cols-1 gap-5 md:auto-rows-[24rem] md:grid-cols-3",
        className,
      )}
    >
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
        "group/bento row-span-1 flex flex-col justify-between gap-5 overflow-hidden rounded-3xl bg-card p-5 ring-1 ring-navy/8 transition duration-300 hover:shadow-[0_20px_50px_-24px_rgb(24_42_58/0.35)]",
        className,
      )}
    >
      {header}
      <div className="px-1 pb-1">
        {icon}
        <div className="mb-1.5 text-lg font-extrabold text-navy">
          {title}
        </div>
        <div className="text-[15px] leading-snug font-medium text-navy-soft">
          {description}
        </div>
      </div>
    </div>
  );
};

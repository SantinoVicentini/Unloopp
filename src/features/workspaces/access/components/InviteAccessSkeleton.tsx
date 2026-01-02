import clsx from "clsx";

type InviteAccessSkeletonProps = {
  className?: string;
  text: string;
};

export function InviteAccessSkeleton({
  className,
  text,
}: InviteAccessSkeletonProps) {
  return (
    <div
      className={clsx(
        "rounded-3xl border border-white/10 bg-white/5 p-5 text-sm text-white/70",
        className
      )}
    >
      <div className="mb-3 h-4 w-40 rounded-full bg-white/10" />
      <div className="h-3 w-64 rounded-full bg-white/10" />
      <p className="mt-4 text-xs text-white/50">{text}</p>
    </div>
  );
}

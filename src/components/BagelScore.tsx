import { cn } from "@/lib/utils";

function scoreClasses(score: number) {
  if (score >= 90) {
    return "border-amber-500 bg-amber-400 text-amber-950 shadow-[0_12px_30px_rgba(212,135,42,0.28)]";
  }

  if (score >= 75) {
    return "border-emerald-600 bg-emerald-500 text-emerald-950 shadow-[0_10px_24px_rgba(16,185,129,0.22)]";
  }

  if (score >= 60) {
    return "border-yellow-500 bg-yellow-300 text-yellow-950 shadow-[0_10px_24px_rgba(250,204,21,0.2)]";
  }

  return "border-rose-600 bg-rose-500 text-rose-50 shadow-[0_10px_24px_rgba(244,63,94,0.2)]";
}

type BagelScoreProps = {
  score: number;
  large?: boolean;
};

export function BagelScore({ score, large = false }: BagelScoreProps) {
  return (
    <div
      className={cn(
        "inline-flex items-center justify-center rounded-2xl border font-semibold",
        scoreClasses(score),
        large ? "h-28 w-28 text-4xl" : "h-12 w-12 text-lg",
      )}
    >
      {score}
    </div>
  );
}

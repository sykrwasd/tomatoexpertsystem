import { useId } from "react";
import type { LeafVariant } from "@/lib/knowledge";

const LEAF = "M60 110 C 22 94, 10 50, 60 10 C 110 50, 98 94, 60 110 Z";
const VEINS = "M60 108 L60 16 M60 40 L40 30 M60 40 L80 30 M60 60 L34 50 M60 60 L86 50 M60 80 L36 72 M60 80 L84 72";

function Leaf({ id, fill = "#5f9e4f", children }: { id: string; fill?: string; children?: React.ReactNode }) {
  return (
    <>
      <defs>
        <clipPath id={`clip-${id}`}>
          <path d={LEAF} />
        </clipPath>
      </defs>
      <path d={LEAF} fill={fill} />
      <g clipPath={`url(#clip-${id})`}>{children}</g>
      <path d={VEINS} stroke="#2f5d28" strokeOpacity={0.55} strokeWidth={1.6} fill="none" strokeLinecap="round" />
      <path d={LEAF} fill="none" stroke="#2b5a26" strokeWidth={2} />
    </>
  );
}

function Tomato({ children }: { children?: React.ReactNode }) {
  return (
    <>
      <circle cx="60" cy="66" r="40" fill="#d63f2a" />
      <ellipse cx="46" cy="52" rx="10" ry="6" fill="#fff" opacity={0.25} />
      {children}
      <path d="M60 28 l-14 -6 l10 10 l-14 4 l16 2 l2 12 l4 -12 l16 -2 l-14 -4 l10 -10 z" fill="#3d7a36" />
      <path d="M60 28 q2 -10 8 -14" stroke="#2b5a26" strokeWidth={3} fill="none" strokeLinecap="round" />
    </>
  );
}

export function LeafArt({ variant, className }: { variant: LeafVariant; className?: string }) {
  const id = useId().replace(/:/g, "");
  let content: React.ReactNode;

  switch (variant) {
    case "healthy":
      content = <Leaf id={id} />;
      break;
    case "concentric":
      content = (
        <Leaf id={id}>
          {[
            [44, 62, 9], [74, 48, 7], [70, 84, 10], [48, 92, 6], [56, 34, 5],
          ].map(([cx, cy, r]) => (
            <g key={`${cx}-${cy}`}>
              <circle cx={cx} cy={cy} r={r + 5} fill="#d9c84a" opacity={0.7} />
              <circle cx={cx} cy={cy} r={r} fill="#6b4a2b" />
              <circle cx={cx} cy={cy} r={r * 0.65} fill="none" stroke="#3a2614" strokeWidth={1.2} />
              <circle cx={cx} cy={cy} r={r * 0.3} fill="none" stroke="#3a2614" strokeWidth={1.2} />
            </g>
          ))}
        </Leaf>
      );
      break;
    case "yellowing":
      content = (
        <>
          <defs>
            <linearGradient id={`g-${id}`} x1="0" y1="1" x2="0" y2="0">
              <stop offset="0" stopColor="#e3c443" />
              <stop offset="0.55" stopColor="#c7c24a" />
              <stop offset="1" stopColor="#5f9e4f" />
            </linearGradient>
          </defs>
          <Leaf id={id} fill={`url(#g-${id})`} />
        </>
      );
      break;
    case "onesided":
      content = (
        <Leaf id={id}>
          <rect x="0" y="0" width="60" height="120" fill="#dcc246" />
          <rect x="0" y="70" width="60" height="50" fill="#b89a35" opacity={0.6} />
        </Leaf>
      );
      break;
    case "blotch":
      content = (
        <Leaf id={id}>
          <path d="M30 50 q10 -14 26 -6 q14 8 6 24 q-10 14 -26 8 q-14 -8 -6 -26z" fill="#3b3a26" opacity={0.85} />
          <path d="M68 70 q12 -8 20 4 q6 14 -8 20 q-14 4 -18 -8 q-2 -10 6 -16z" fill="#4a4128" opacity={0.85} />
          <path d="M28 52 q10 -18 30 -8" stroke="#8fa86a" strokeWidth={3} fill="none" opacity={0.6} />
        </Leaf>
      );
      break;
    case "fuzz":
      content = (
        <Leaf id={id} fill="#7bab6a">
          <path d="M30 50 q10 -14 26 -6 q14 8 6 24 q-10 14 -26 8 q-14 -8 -6 -26z" fill="#4a4a30" opacity={0.75} />
          {Array.from({ length: 40 }).map((_, i) => {
            const a = (i / 40) * Math.PI * 2;
            const r = 24 + (i % 3) * 3;
            return <circle key={i} cx={46 + Math.cos(a) * r} cy={62 + Math.sin(a) * r * 0.85} r={2.4} fill="#fff" opacity={0.9} />;
          })}
        </Leaf>
      );
      break;
    case "powder":
      content = (
        <Leaf id={id}>
          {[
            [42, 50, 12], [74, 44, 9], [66, 78, 14], [42, 86, 9], [58, 26, 6],
          ].map(([cx, cy, r]) => (
            <g key={`${cx}-${cy}`}>
              <circle cx={cx} cy={cy} r={r} fill="#f4f4ee" opacity={0.85} />
              <circle cx={cx} cy={cy} r={r + 4} fill="#f4f4ee" opacity={0.35} />
            </g>
          ))}
        </Leaf>
      );
      break;
    case "mosaic":
      content = (
        <Leaf id={id} fill="#4f8e40">
          {[
            "M20 40 L50 30 L56 56 L28 64 Z",
            "M64 20 L90 36 L80 54 L62 46 Z",
            "M64 62 L96 66 L84 92 L62 86 Z",
            "M30 76 L54 70 L56 100 L34 96 Z",
          ].map((d) => (
            <path key={d} d={d} fill="#b7d77f" opacity={0.9} />
          ))}
        </Leaf>
      );
      break;
    case "curl":
      content = (
        <>
          <path
            d="M60 110 C 44 96, 52 84, 40 72 C 30 60, 46 50, 40 38 C 36 26, 56 18, 60 8 C 64 18, 84 26, 80 38 C 74 50, 90 60, 80 72 C 68 84, 76 96, 60 110 Z"
            fill="#7fae5e"
            stroke="#2b5a26"
            strokeWidth={2}
          />
          <path d="M60 108 Q56 60 60 12" stroke="#2f5d28" strokeOpacity={0.6} strokeWidth={1.6} fill="none" />
          <path d="M44 50 q8 4 16 -2 M76 70 q-8 4 -16 -2" stroke="#b7d77f" strokeWidth={3} fill="none" />
        </>
      );
      break;
    case "wilt":
      content = (
        <>
          <path d="M20 110 H100" stroke="#8a6a44" strokeWidth={4} strokeLinecap="round" />
          <path d="M60 110 V58 Q60 30 82 28" stroke="#5d8a3e" strokeWidth={4} fill="none" strokeLinecap="round" />
          <path d="M60 80 Q40 74 30 92 Q44 96 60 80Z" fill="#8fae5a" stroke="#2b5a26" strokeWidth={1.5} />
          <path d="M60 64 Q80 60 92 80 Q74 84 60 64Z" fill="#8fae5a" stroke="#2b5a26" strokeWidth={1.5} />
          <path d="M82 28 Q96 34 96 54 Q84 46 82 28Z" fill="#9db462" stroke="#2b5a26" strokeWidth={1.5} />
          <path d="M60 50 Q44 46 36 62 Q50 66 60 50Z" fill="#a3b562" stroke="#2b5a26" strokeWidth={1.5} />
          <path d="M18 24 q4 6 0 10 q-4 -4 0 -10z M30 14 q4 6 0 10 q-4 -4 0 -10z" fill="#6aa3c9" />
        </>
      );
      break;
    case "stem":
      content = (
        <>
          <rect x="38" y="8" width="44" height="104" rx="18" fill="#9cc27a" stroke="#2b5a26" strokeWidth={2} />
          <rect x="48" y="14" width="24" height="92" rx="10" fill="#e8ecd0" />
          <path d="M54 16 V104 M60 16 V104 M66 16 V104" stroke="#7a4a22" strokeWidth={2.6} strokeDasharray="14 6" />
        </>
      );
      break;
    case "ooze":
      content = (
        <>
          <path d="M28 40 H92 L86 112 H34 Z" fill="#d9eef7" stroke="#6b97ad" strokeWidth={2} />
          <path d="M30 56 H90" stroke="#6b97ad" strokeWidth={1.5} />
          <rect x="54" y="6" width="12" height="64" rx="5" fill="#7fae5e" stroke="#2b5a26" strokeWidth={2} />
          <path d="M60 70 C 56 82, 64 90, 58 100 C 54 106, 62 108, 60 110" stroke="#fdfcf5" strokeWidth={5} fill="none" strokeLinecap="round" />
          <path d="M60 70 C 56 82, 64 90, 58 100" stroke="#e7e2cc" strokeWidth={1.5} fill="none" />
        </>
      );
      break;
    case "gray":
      content = (
        <Tomato>
          {Array.from({ length: 70 }).map((_, i) => {
            const a = i * 2.39996;
            const r = 4 + Math.sqrt(i) * 3;
            return <circle key={i} cx={74 + Math.cos(a) * r} cy={80 + Math.sin(a) * r * 0.8} r={2.6} fill="#9a9a94" opacity={0.85} />;
          })}
          <circle cx="74" cy="80" r="16" fill="#7a5a3a" opacity={0.35} />
        </Tomato>
      );
      break;
    case "fruitHealthy":
      content = <Tomato />;
      break;
    case "fruit":
      content = (
        <Tomato>
          <path d="M40 42 q20 -10 40 2 q10 16 -6 26 q-18 6 -30 -4 q-10 -10 -4 -24z" fill="#5a3a20" opacity={0.85} />
          <ellipse cx="54" cy="50" rx="8" ry="3" fill="#fff" opacity={0.3} />
        </Tomato>
      );
      break;
  }

  return (
    <svg viewBox="0 0 120 120" className={className} role="img" aria-hidden="true">
      {content}
    </svg>
  );
}

export function TomatoLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
      <path d="M38 22 Q60 6 84 20" stroke="#3d7a36" strokeWidth={4} fill="none" strokeLinecap="round" />
      <path d="M50 14 Q30 4 18 16 Q34 24 50 14Z" fill="#5f9e4f" stroke="#2b5a26" strokeWidth={1.5} />
      <path d="M74 14 Q92 2 106 14 Q90 24 74 14Z" fill="#5f9e4f" stroke="#2b5a26" strokeWidth={1.5} />
      <g>
        <circle cx="42" cy="74" r="28" fill="#d63f2a" />
        <ellipse cx="32" cy="64" rx="7" ry="4" fill="#fff" opacity={0.3} />
        <path d="M42 46 l-9 -4 l6 7 l-9 3 l11 1 l1 8 l3 -8 l11 -1 l-9 -3 l6 -7 z" fill="#3d7a36" />
        <path d="M42 46 Q40 32 44 22" stroke="#3d7a36" strokeWidth={3} fill="none" />
      </g>
      <g>
        <circle cx="84" cy="82" r="24" fill="#c73826" />
        <ellipse cx="76" cy="73" rx="6" ry="3.5" fill="#fff" opacity={0.3} />
        <path d="M84 58 l-8 -3 l5 6 l-8 3 l10 1 l1 7 l3 -7 l10 -1 l-8 -3 l5 -6 z" fill="#3d7a36" />
        <path d="M84 58 Q84 36 78 22" stroke="#3d7a36" strokeWidth={3} fill="none" />
      </g>
    </svg>
  );
}

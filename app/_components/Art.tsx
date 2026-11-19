import { useId } from "react";
import type { ArtVariant } from "@/lib/knowledge";

const LEAF = "M60 110 C 22 94, 10 50, 60 10 C 110 50, 98 94, 60 110 Z";
const VEINS = "M60 108 L60 16 M60 40 L40 30 M60 40 L80 30 M60 60 L34 50 M60 60 L86 50 M60 80 L36 72 M60 80 L84 72";

function Leaf({ id, fill = "#5f9e4f", children, over }: { id: string; fill?: string; children?: React.ReactNode; over?: React.ReactNode }) {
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
      {over}
    </>
  );
}

function Tomato({ children, over }: { children?: React.ReactNode; over?: React.ReactNode }) {
  return (
    <>
      <circle cx="60" cy="66" r="40" fill="#d63f2a" />
      <ellipse cx="46" cy="52" rx="10" ry="6" fill="#fff" opacity={0.25} />
      {children}
      <path d="M60 28 l-14 -6 l10 10 l-14 4 l16 2 l2 12 l4 -12 l16 -2 l-14 -4 l10 -10 z" fill="#3d7a36" />
      <path d="M60 28 q2 -10 8 -14" stroke="#2b5a26" strokeWidth={3} fill="none" strokeLinecap="round" />
      {over}
    </>
  );
}

const Soil = () => <path d="M8 96 H112 V116 H8 Z" fill="#8a6a44" opacity={0.85} />;

function Fly({ x, y, s = 1, body = "#3a2e1e", wing = "#cfe6f2" }: { x: number; y: number; s?: number; body?: string; wing?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="-6" cy="-4" rx="8" ry="4" fill={wing} opacity={0.9} transform="rotate(-25)" />
      <ellipse cx="6" cy="-4" rx="8" ry="4" fill={wing} opacity={0.9} transform="rotate(25)" />
      <ellipse cx="0" cy="2" rx="3.5" ry="7" fill={body} />
      <circle cx="0" cy="-5" r="2.6" fill={body} />
    </g>
  );
}

function Caterpillar({ d, color = "#7fa64a" }: { d: string; color?: string }) {
  return (
    <>
      <path d={d} stroke="#3f5a22" strokeWidth={13} fill="none" strokeLinecap="round" />
      <path d={d} stroke={color} strokeWidth={10} fill="none" strokeLinecap="round" strokeDasharray="5 2" />
    </>
  );
}

export function LeafArt({ variant, className }: { variant: ArtVariant; className?: string }) {
  const id = useId().replace(/:/g, "");
  let content: React.ReactNode;

  switch (variant) {
    case "healthy":
      content = <Leaf id={id} />;
      break;
    case "concentric":
      content = (
        <Leaf id={id}>
          {[[44, 62, 9], [74, 48, 7], [70, 84, 10], [48, 92, 6], [56, 34, 5]].map(([cx, cy, r]) => (
            <g key={`${cx}-${cy}`}>
              <circle cx={cx} cy={cy} r={r + 5} fill="#d9c84a" opacity={0.7} />
              <circle cx={cx} cy={cy} r={r} fill="#4a3220" />
              <circle cx={cx} cy={cy} r={r * 0.65} fill="none" stroke="#1f140a" strokeWidth={1.2} />
              <circle cx={cx} cy={cy} r={r * 0.3} fill="none" stroke="#1f140a" strokeWidth={1.2} />
            </g>
          ))}
        </Leaf>
      );
      break;
    case "septoria":
      content = (
        <Leaf id={id} fill="#86ad5c">
          {[[40, 50], [52, 70], [70, 44], [78, 66], [44, 86], [64, 92], [58, 30], [30, 68], [86, 80], [70, 80], [48, 40]].map(([cx, cy]) => (
            <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={4.2} fill="#c9c6bb" stroke="#5a3a1f" strokeWidth={1.8} />
          ))}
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
    case "onesided":
      content = (
        <Leaf id={id}>
          <rect x="0" y="0" width="60" height="120" fill="#dcc246" />
          <rect x="0" y="70" width="60" height="50" fill="#b89a35" opacity={0.6} />
        </Leaf>
      );
      break;
    case "leafmold":
      content = (
        <Leaf id={id}>
          {[[42, 52, 12, 9], [74, 46, 10, 8], [66, 80, 13, 10], [42, 88, 9, 7]].map(([cx, cy, rx, ry]) => (
            <g key={`${cx}-${cy}`}>
              <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#e8de7a" />
              {Array.from({ length: 6 }).map((_, i) => (
                <circle key={i} cx={cx + Math.cos(i) * rx * 0.5} cy={cy + Math.sin(i * 1.7) * ry * 0.5} r={1.8} fill="#7d6a8c" />
              ))}
            </g>
          ))}
        </Leaf>
      );
      break;
    case "mosaic":
      content = (
        <Leaf id={id} fill="#4f8e40">
          {["M20 40 L50 30 L56 56 L28 64 Z", "M64 20 L90 36 L80 54 L62 46 Z", "M64 62 L96 66 L84 92 L62 86 Z", "M30 76 L54 70 L56 100 L34 96 Z"].map((d) => (
            <path key={d} d={d} fill="#b7d77f" opacity={0.9} />
          ))}
        </Leaf>
      );
      break;
    case "yellowcurl":
      content = (
        <>
          <path d="M60 110 C 30 98, 22 62, 34 36 C 40 22, 52 14, 60 10 C 68 14, 80 22, 86 36 C 98 62, 90 98, 60 110 Z" fill="#7ea64f" stroke="#2b5a26" strokeWidth={2} />
          <path d="M34 36 C 44 50, 46 80, 60 104 C 74 80, 76 50, 86 36" stroke="#e1c642" strokeWidth={9} fill="none" strokeLinecap="round" />
          <path d="M60 106 L60 16" stroke="#2f5d28" strokeOpacity={0.55} strokeWidth={1.6} />
          <path d="M34 36 Q 60 46 86 36" stroke="#2b5a26" strokeWidth={2} fill="none" />
        </>
      );
      break;
    case "powder":
      content = (
        <Leaf id={id}>
          {[[42, 50, 12], [74, 44, 9], [66, 78, 14], [42, 86, 9], [58, 26, 6]].map(([cx, cy, r]) => (
            <g key={`${cx}-${cy}`}>
              <circle cx={cx} cy={cy} r={r} fill="#f4f4ee" opacity={0.85} />
              <circle cx={cx} cy={cy} r={r + 4} fill="#f4f4ee" opacity={0.35} />
            </g>
          ))}
        </Leaf>
      );
      break;
    case "scorch":
      content = (
        <Leaf id={id} fill="#7ea64f">
          <path d={LEAF} fill="none" stroke="#8a5a2b" strokeWidth={18} />
          <path d={LEAF} fill="none" stroke="#c9a14a" strokeWidth={26} opacity={0.35} />
        </Leaf>
      );
      break;
    case "whitefly":
      content = (
        <Leaf id={id} over={[[40, 50], [72, 42], [62, 74], [44, 86], [80, 70]].map(([x, y]) => <Fly key={`${x}-${y}`} x={x} y={y} s={0.75} body="#f2f0e4" wing="#ffffff" />)} />
      );
      break;
    case "aphid":
      content = (
        <Leaf
          id={id}
          over={[[50, 60], [56, 64], [46, 66], [54, 70], [70, 50], [74, 56], [66, 56], [62, 84], [68, 88], [58, 90]].map(([x, y], i) => (
            <g key={i}>
              <ellipse cx={x} cy={y} rx={3.2} ry={4.4} fill="#b8d65a" stroke="#5f7d22" strokeWidth={0.8} transform={`rotate(${i * 37} ${x} ${y})`} />
            </g>
          ))}
        />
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
    case "stem":
      content = (
        <>
          <rect x="38" y="8" width="44" height="104" rx="18" fill="#9cc27a" stroke="#2b5a26" strokeWidth={2} />
          <rect x="48" y="14" width="24" height="92" rx="10" fill="#e8ecd0" />
          <path d="M54 16 V104 M60 16 V104 M66 16 V104" stroke="#9cc27a" strokeWidth={2.6} />
        </>
      );
      break;
    case "seedling":
      content = (
        <>
          <Soil />
          <path d="M40 96 Q40 70 70 60" stroke="#8fbf5a" strokeWidth={4} fill="none" strokeLinecap="round" />
          <path d="M70 60 Q84 48 96 58 Q84 66 70 60Z M70 60 Q78 74 94 74 Q86 62 70 60Z" fill="#9cc36a" stroke="#2b5a26" strokeWidth={1.5} />
          <path d="M37 86 Q40 92 43 86" stroke="#4a2c16" strokeWidth={6} fill="none" />
          <path d="M20 96 Q20 60 26 34" stroke="#8fbf5a" strokeWidth={4} fill="none" strokeLinecap="round" />
          <path d="M26 34 Q16 22 8 30 Q16 38 26 34Z M26 34 Q34 20 44 26 Q36 36 26 34Z" fill="#9cc36a" stroke="#2b5a26" strokeWidth={1.5} />
        </>
      );
      break;
    case "cutworm":
      content = (
        <>
          <Soil />
          <path d="M44 96 V40" stroke="#6f9f45" strokeWidth={5} strokeLinecap="round" />
          <path d="M44 50 Q28 40 22 52 Q34 58 44 50Z M44 40 Q60 28 70 38 Q58 46 44 40Z" fill="#8fb85a" stroke="#2b5a26" strokeWidth={1.5} />
          <path d="M40 94 L48 90" stroke="#f5f1e6" strokeWidth={3} />
          <path d="M66 104 a14 12 0 1 1 26 -4" stroke="#57483a" strokeWidth={11} fill="none" strokeLinecap="round" />
          <path d="M66 104 a14 12 0 1 1 26 -4" stroke="#8b7a66" strokeWidth={8} fill="none" strokeLinecap="round" strokeDasharray="4 2" />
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
        </>
      );
      break;
    case "gray":
      content = (
        <Tomato>
          <circle cx="74" cy="80" r="16" fill="#7a5a3a" opacity={0.35} />
          {Array.from({ length: 70 }).map((_, i) => {
            const a = i * 2.39996;
            const r = 4 + Math.sqrt(i) * 3;
            return <circle key={i} cx={74 + Math.cos(a) * r} cy={80 + Math.sin(a) * r * 0.8} r={2.6} fill="#9a9a94" opacity={0.85} />;
          })}
        </Tomato>
      );
      break;
    case "bacterialspot":
      content = (
        <Tomato>
          {[[44, 60], [70, 52], [80, 76], [54, 84], [66, 96], [38, 80], [86, 92]].map(([cx, cy]) => (
            <g key={`${cx}-${cy}`}>
              <circle cx={cx} cy={cy} r={4.5} fill="#f2e8b8" opacity={0.6} />
              <circle cx={cx} cy={cy} r={3} fill="#3a2614" />
            </g>
          ))}
        </Tomato>
      );
      break;
    case "blossomEnd":
      content = (
        <Tomato>
          <ellipse cx="60" cy="98" rx="22" ry="8" fill="#2e1f14" />
          <ellipse cx="60" cy="96" rx="14" ry="4" fill="#4a3220" />
        </Tomato>
      );
      break;
    case "sunscald":
      content = (
        <Tomato>
          <path d="M66 40 q22 2 26 22 q-4 14 -22 10 q-14 -6 -14 -18 q2 -12 10 -14z" fill="#f4ecd2" />
          <path d="M70 48 q12 2 14 12 q-6 6 -14 2z" fill="#fffaf0" opacity={0.8} />
        </Tomato>
      );
      break;
    case "fruitworm":
      content = (
        <Tomato over={<Caterpillar d="M62 74 Q 76 66 84 78 Q 92 90 104 84" />}>
          <circle cx="60" cy="76" r="8" fill="#3a2614" />
          <circle cx="42" cy="60" r="4" fill="#3a2614" />
        </Tomato>
      );
      break;
    case "fruitfly":
      content = (
        <Tomato over={<Fly x={72} y={58} s={1.3} body="#b0742a" wing="#e6f2f7" />}>
          {[[44, 72], [52, 88], [74, 90], [40, 92]].map(([cx, cy]) => (
            <g key={`${cx}-${cy}`}>
              <circle cx={cx} cy={cy} r={5} fill="#a8321f" />
              <circle cx={cx} cy={cy} r={1.4} fill="#2e1f14" />
            </g>
          ))}
        </Tomato>
      );
      break;
    case "fruitHealthy":
      content = <Tomato />;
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

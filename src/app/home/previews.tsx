import { isDedicatedPreview } from "./preview-kind";

const SANS =
  "-apple-system, BlinkMacSystemFont, 'SF Pro Text', system-ui, sans-serif";

/**
 * A drawn miniature of each prototype, so the index reads as a set of
 * objects rather than a list of titles. Tokens keep the light and dark
 * themes in step. The usage widget stays dark, the way that experiment is built.
 */
export function ExperimentPreview({ slug }: { slug: string }) {
  if (!isDedicatedPreview(slug)) {
    return (
      <Stage>
        <Plate />
      </Stage>
    );
  }

  switch (slug) {
    case "workflow-canvas":
      return (
        <Stage>
          <WorkflowCanvas />
        </Stage>
      );
    case "usage-widget":
      return (
        <Stage ink>
          <UsageWidget />
        </Stage>
      );
    case "translation-trust":
      return (
        <Stage>
          <TranslationTrust />
        </Stage>
      );
    case "state-comments":
      return (
        <Stage>
          <StateComments />
        </Stage>
      );
    case "draft-review":
      return (
        <Stage>
          <DraftReview />
        </Stage>
      );
    case "quiet-approvals":
      return (
        <Stage>
          <QuietApprovals />
        </Stage>
      );
    case "absence-coverage":
      return (
        <Stage>
          <AbsenceCoverage />
        </Stage>
      );
    case "sourced-answers":
      return (
        <Stage>
          <SourcedAnswers />
        </Stage>
      );
    case "silent-approvals":
      return (
        <Stage>
          <SilentApprovals />
        </Stage>
      );
    case "agent-hud":
      return (
        <Stage>
          <AgentHud />
        </Stage>
      );
    case "approval-triage":
      return (
        <Stage>
          <ApprovalTriage />
        </Stage>
      );
    case "knowledge-atlas":
      return (
        <Stage>
          <KnowledgeAtlas />
        </Stage>
      );
    case "keyword-tracker":
      return (
        <Stage>
          <KeywordTracker />
        </Stage>
      );
    case "permission-rings":
      return (
        <Stage>
          <PermissionRings />
        </Stage>
      );
    default: {
      const _exhaustive: never = slug;
      return _exhaustive;
    }
  }
}

function Stage({ ink = false, children }: { ink?: boolean; children: React.ReactNode }) {
  return (
    <div
      aria-hidden="true"
      className={ink ? "specimen-stage specimen-stage--ink" : "specimen-stage"}
    >
      {children}
    </div>
  );
}

function Frame({ children, id }: { children: React.ReactNode; id: string }) {
  return (
    <svg
      viewBox="0 0 640 400"
      className="block h-full w-full"
      aria-hidden="true"
      focusable="false"
      data-preview={id}
      style={{ fontFamily: SANS }}
    >
      {children}
    </svg>
  );
}

function Plate() {
  return (
    <Frame id="plate">
      <rect x="156" y="78" width="328" height="244" rx="18" fill="var(--surface)" stroke="var(--border)" />
      <rect x="188" y="122" width="180" height="12" rx="6" fill="var(--surface-strong)" />
      <rect x="188" y="150" width="264" height="12" rx="6" fill="var(--surface-strong)" />
      <rect x="188" y="178" width="220" height="12" rx="6" fill="var(--surface-strong)" />
      <rect x="188" y="206" width="140" height="12" rx="6" fill="var(--border)" />
    </Frame>
  );
}

function WorkflowCanvas() {
  return (
    <Frame id="workflow-canvas">
      <defs>
        <pattern id="wf-dots" width="16" height="16" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="1.05" fill="var(--fg-muted)" opacity="0.45" />
        </pattern>
        <filter id="wf-shadow" x="-20%" y="-30%" width="140%" height="170%">
          <feDropShadow dx="0" dy="1" stdDeviation="1.2" floodOpacity="0.16" />
        </filter>
      </defs>
      <rect width="640" height="400" fill="url(#wf-dots)" />
      <line x1="320" y1="108" x2="320" y2="132" stroke="var(--fg-muted)" strokeWidth="1.5" opacity="0.55" />
      <line x1="320" y1="218" x2="320" y2="242" stroke="var(--fg-muted)" strokeWidth="1.5" opacity="0.55" />

      <g filter="url(#wf-shadow)">
        <rect
          x="168"
          y="22"
          width="304"
          height="86"
          rx="16"
          fill="color-mix(in srgb, var(--accent) 10%, var(--surface))"
          stroke="var(--border)"
        />
        <rect x="168" y="132" width="304" height="86" rx="16" fill="var(--surface)" stroke="var(--border)" />
        <rect
          x="168"
          y="242"
          width="304"
          height="136"
          rx="16"
          fill="var(--surface)"
          stroke="var(--accent)"
          strokeWidth="1.5"
        />
      </g>

      <text x="188" y="52" fill="var(--fg-muted)" fontSize="13" fontWeight="500">
        Trigger
      </text>
      <text x="188" y="78" fill="var(--fg)" fontSize="18" fontWeight="560">
        Ticket arrives
      </text>

      <text x="188" y="162" fill="var(--fg-muted)" fontSize="13" fontWeight="500">
        Condition
      </text>
      <text x="188" y="188" fill="var(--fg)" fontSize="18" fontWeight="560">
        Channel is email
      </text>

      <text x="188" y="272" fill="var(--fg-muted)" fontSize="13" fontWeight="500">
        AI step
      </text>
      <text x="448" y="276" fill="var(--accent)" fontSize="22" fontWeight="620" textAnchor="end">
        62%
      </text>
      <text x="188" y="300" fill="var(--fg)" fontSize="16" fontWeight="560">
        Waiting for you
      </text>

      <rect x="188" y="322" width="132" height="32" rx="16" fill="var(--surface-strong)" stroke="var(--border)" />
      <text x="254" y="343" fill="var(--fg)" fontSize="13" fontWeight="500" textAnchor="middle">
        Billing dispute
      </text>
      <rect x="328" y="322" width="112" height="32" rx="16" fill="var(--surface-strong)" stroke="var(--border)" />
      <text x="384" y="343" fill="var(--fg)" fontSize="13" fontWeight="500" textAnchor="middle">
        Integration
      </text>

      <circle cx="320" cy="108" r="3.5" fill="var(--surface)" stroke="var(--fg-muted)" />
      <circle cx="320" cy="218" r="3.5" fill="var(--surface)" stroke="var(--fg-muted)" />
    </Frame>
  );
}

const USAGE_ROWS = [
  { name: "Opus", status: "18m early", tone: "#FF9F0A", used: 0.73, meta: "5h 73%" },
  { name: "Sonnet", status: "3h 4m left", tone: "#34C759", used: 0.21, meta: "5h 21%" },
  { name: "Haiku", status: "1h 36m left", tone: "#34C759", used: 0.52, meta: "5h 52%" },
] as const;

const USAGE_SPARK = [
  0.12, 0.15, 0.18, 0.22, 0.28, 0.35, 0.42, 0.48, 0.55, 0.58, 0.62, 0.65, 0.68, 0.7, 0.71,
  0.72, 0.73, 0.73, 0.74, 0.74, 0.73, 0.73, 0.73, 0.73,
];

function UsageWidget() {
  const chart = chartPoints(USAGE_SPARK, 108, 534, 248, 286);
  const fill = `${chart} 534,286 108,286`;

  return (
    <Frame id="usage-widget">
      <defs>
        <filter id="usage-blur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="32" />
        </filter>
        <filter id="usage-shadow" x="-30%" y="-30%" width="160%" height="180%">
          <feDropShadow dx="0" dy="16" stdDeviation="14" floodColor="#000000" floodOpacity="0.38" />
        </filter>
      </defs>
      <rect width="640" height="400" fill="#08090c" />
      <g filter="url(#usage-blur)">
        <circle cx="110" cy="60" r="120" fill="#1e3a8a" opacity="0.7" />
        <circle cx="540" cy="48" r="100" fill="#0e7490" opacity="0.55" />
        <circle cx="300" cy="390" r="140" fill="#6d28d9" opacity="0.45" />
        <circle cx="590" cy="340" r="70" fill="#b45309" opacity="0.4" />
      </g>

      <g filter="url(#usage-shadow)">
        <rect x="72" y="22" width="496" height="356" rx="26" fill="rgba(32,32,36,0.86)" stroke="rgba(255,255,255,0.12)" />
      </g>

      {USAGE_ROWS.map((row, index) => {
        const cy = 64 + index * 58;
        return (
          <g key={row.name}>
            <MiniRing cx={118} cy={cy} used={row.used} color={row.tone} />
            <text x="150" y={cy - 10} fill="rgba(255,255,255,0.92)" fontSize="16" fontWeight="560">
              {row.name}
            </text>
            <text x="150" y={cy + 12} fill={row.tone} fontSize="14" fontWeight="500">
              {row.status}
            </text>
            <text
              x="540"
              y={cy - 2}
              fill="rgba(255,255,255,0.42)"
              fontSize="12"
              textAnchor="end"
            >
              {row.meta}
            </text>
            {index < USAGE_ROWS.length - 1 ? (
              <line
                x1="108"
                x2="540"
                y1={cy + 30}
                y2={cy + 30}
                stroke="rgba(255,255,255,0.1)"
              />
            ) : null}
          </g>
        );
      })}

      <text x="108" y="232" fill="rgba(255,255,255,0.42)" fontSize="12">
        Last 24 hours
      </text>
      <polygon points={fill} fill="#FF9F0A" opacity="0.18" />
      <polyline
        points={chart}
        fill="none"
        stroke="#FF9F0A"
        strokeWidth="2"
        strokeLinejoin="round"
        strokeLinecap="round"
      />

      <text x="108" y="316" fill="rgba(255,255,255,0.45)" fontSize="12">
        Effort
      </text>
      <rect x="392" y="298" width="148" height="26" rx="8" fill="rgba(255,255,255,0.08)" />
      <text x="416" y="315" fill="rgba(255,255,255,0.7)" fontSize="12" textAnchor="middle">
        Low
      </text>
      <text x="458" y="315" fill="rgba(255,255,255,0.7)" fontSize="12" textAnchor="middle">
        Medium
      </text>
      <rect x="492" y="301" width="44" height="20" rx="6" fill="rgba(255,255,255,0.2)" />
      <text x="514" y="315" fill="rgba(255,255,255,0.95)" fontSize="12" textAnchor="middle">
        High
      </text>

      <text x="108" y="350" fill="rgba(255,255,255,0.45)" fontSize="13">
        Medium effort would last past the reset.
      </text>
    </Frame>
  );
}

function MiniRing({ cx, cy, used, color }: { cx: number; cy: number; used: number; color: string }) {
  const r = 16;
  const circumference = 2 * Math.PI * r;
  const dash = Math.max(used, 0.04) * circumference;
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth="4.5" />
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill="none"
        stroke={color}
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeDasharray={`${dash} ${circumference - dash}`}
        transform={`rotate(-90 ${cx} ${cy})`}
      />
      <g transform={`translate(${cx - 6.5} ${cy - 6.5}) scale(${13 / 24})`} stroke="rgba(255,255,255,0.85)" fill="none" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="3" r="1" fill="rgba(255,255,255,0.85)" stroke="none" />
        <line x1="12" y1="4" x2="12" y2="6.5" />
        <rect x="4.5" y="6.5" width="15" height="12" rx="4" />
        <circle cx="9.5" cy="12.5" r="1.4" fill="rgba(255,255,255,0.85)" stroke="none" />
        <circle cx="14.5" cy="12.5" r="1.4" fill="rgba(255,255,255,0.85)" stroke="none" />
      </g>
    </g>
  );
}

function chartPoints(data: readonly number[], x0: number, x1: number, yTop: number, yBottom: number): string {
  return data
    .map((value, index) => {
      const x = x0 + (index / (data.length - 1)) * (x1 - x0);
      const y = yBottom - value * (yBottom - yTop);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
}

function TranslationTrust() {
  return (
    <Frame id="translation-trust">
      <rect x="48" y="28" width="544" height="344" rx="20" fill="var(--surface)" stroke="var(--border)" />
      <text x="76" y="68" fill="var(--fg)" fontSize="16" fontWeight="600">
        What they would read
      </text>
      <text x="564" y="68" fill="var(--accent)" fontSize="14" fontWeight="500" textAnchor="end">
        Show original
      </text>
      <line x1="76" x2="564" y1="88" y2="88" stroke="var(--border)" />

      <text x="76" y="122" fontSize="14">
        <tspan fill="var(--fg)" fontWeight="620">
          1
        </tspan>
        <tspan fill="var(--fg-muted)"> softened</tspan>
        <tspan fill="var(--fg)" fontWeight="620">
          {"  "}1
        </tspan>
        <tspan fill="var(--fg-muted)"> left out</tspan>
        <tspan fill="var(--fg)" fontWeight="620">
          {"  "}1
        </tspan>
        <tspan fill="var(--fg-muted)"> unsure</tspan>
      </text>

      <text x="76" y="176" fill="var(--fg)" fontSize="17">
        a little later than planned
      </text>
      <line
        x1="76"
        x2="292"
        y1="184"
        y2="184"
        stroke="var(--fg-muted)"
        strokeWidth="1.25"
        strokeDasharray="1.5 3.5"
        strokeLinecap="round"
      />

      <rect
        x="76"
        y="206"
        width="92"
        height="30"
        rx="8"
        fill="none"
        stroke="var(--fg-muted)"
        strokeDasharray="3 3"
      />
      <text x="122" y="226" fill="var(--fg-muted)" fontSize="14" textAnchor="middle">
        Left out
      </text>

      <text x="76" y="278" fill="var(--fg)" fontSize="17">
        contact us if Friday is essential
      </text>
      <line x1="76" x2="352" y1="286" y2="286" stroke="var(--accent)" strokeWidth="1.25" />

      <line x1="76" x2="564" y1="314" y2="314" stroke="var(--border)" />
      <text x="76" y="342" fill="var(--fg-muted)" fontSize="12" fontWeight="560">
        Original
      </text>
      <text x="140" y="342" fill="var(--fg)" fontSize="14">
        The parts will be late.
      </text>
    </Frame>
  );
}

function QuietApprovals() {
  const rows = [
    { title: "Visible to others", meta: "8", y: 28 },
    { title: "Costs money", meta: "$778", y: 120 },
    { title: "Reversible", meta: "18", y: 212 },
  ] as const;

  return (
    <Frame id="quiet-approvals">
      {rows.map((row) => (
        <g key={row.title}>
          <rect
            x="48"
            y={row.y}
            width="544"
            height="84"
            rx="16"
            fill="var(--surface)"
            stroke="var(--border)"
          />
          <text x="72" y={row.y + 34} fill="var(--fg)" fontSize="16" fontWeight="600">
            {row.title}
          </text>
          <text x="568" y={row.y + 34} fill="var(--fg-muted)" fontSize="14" textAnchor="end">
            {row.meta}
          </text>
          <rect x="72" y={row.y + 48} width="92" height="24" rx="12" fill="var(--fg)" />
          <text
            x="118"
            y={row.y + 64}
            fill="var(--bg)"
            fontSize="12"
            fontWeight="500"
            textAnchor="middle"
          >
            Approve
          </text>
        </g>
      ))}
      <rect
        x="48"
        y="304"
        width="544"
        height="72"
        rx="16"
        fill="var(--surface)"
        stroke="var(--accent)"
      />
      <text x="72" y="332" fill="var(--fg-muted)" fontSize="13" fontWeight="500">
        Pulled out
      </text>
      <text x="72" y="356" fill="var(--fg)" fontSize="15" fontWeight="560">
        Delete the week-12 packing list
      </text>
    </Frame>
  );
}

const HUD_ROWS = [
  { name: "Quill", meta: "Needs you · 11m", left: "73% left", wait: true },
  { name: "Mote", meta: "Needs you · 6m", left: "41% left", wait: true },
  { name: "Keel", meta: "Working · 18m", left: "62% left", wait: false },
  { name: "Bramble", meta: "Working · 42m", left: "28% left", wait: false },
] as const;

function AgentHud() {
  return (
    <Frame id="agent-hud">
      <defs>
        <clipPath id="agent-hud-clip">
          <rect x="36" y="28" width="568" height="344" rx="18" />
        </clipPath>
      </defs>
      <rect x="36" y="28" width="568" height="344" rx="18" fill="var(--surface)" stroke="var(--border)" />
      <g clipPath="url(#agent-hud-clip)">
      {HUD_ROWS.map((row, index) => {
        const y = 28 + index * 86;
        return (
          <g key={row.name}>
            {index > 0 ? (
              <line x1="36" x2="604" y1={y} y2={y} stroke="var(--border)" />
            ) : null}
            {row.wait ? <rect x="36" y={y} width="4" height="86" fill="var(--accent)" /> : null}
            <circle cx="68" cy={y + 32} r="5" fill={row.wait ? "var(--accent)" : "var(--fg)"} />
            <text x="86" y={y + 28} fill="var(--fg)" fontSize="16" fontWeight="600">
              {row.name}
            </text>
            <text x="86" y={y + 50} fill="var(--fg-muted)" fontSize="13">
              {row.meta}
            </text>
            <text x="580" y={y + 36} fill="var(--fg)" fontSize="14" fontWeight="560" textAnchor="end">
              {row.left}
            </text>
            <rect x="86" y={y + 62} width="470" height="6" rx="3" fill="var(--surface-strong)" />
            <rect
              x="86"
              y={y + 62}
              width={470 * (Number.parseInt(row.left, 10) / 100)}
              height="6"
              rx="3"
              fill="var(--accent)"
            />
          </g>
        );
      })}
      </g>
    </Frame>
  );
}

function SilentApprovals() {
  const rows = [
    { index: "01", title: "Someone would be told", count: "8", y: 24 },
    { index: "02", title: "Money would move", count: "10", y: 136 },
    { index: "03", title: "Only the record changes", count: "18", y: 248 },
  ] as const;

  return (
    <Frame id="silent-approvals">
      {rows.map((row) => (
        <g key={row.index}>
          <rect x="28" y={row.y} width="392" height="100" fill="var(--surface)" stroke="var(--border)" />
          <rect x="28" y={row.y} width="3" height="100" fill="var(--fg)" />
          <text
            x="44"
            y={row.y + 26}
            fill="var(--fg-muted)"
            fontSize="12"
            fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
          >
            {row.index}
          </text>
          <text x="72" y={row.y + 26} fill="var(--fg)" fontSize="15" fontWeight="600">
            {row.title}
          </text>
          <text x="404" y={row.y + 28} fill="var(--fg)" fontSize="20" fontWeight="600" textAnchor="end">
            {row.count}
          </text>
          {[0, 1, 2, 3, 4].map((edge) => (
            <line
              key={edge}
              x1="44"
              x2={300 - edge * 14}
              y1={row.y + 46 + edge * 4}
              y2={row.y + 46 + edge * 4}
              stroke="var(--fg)"
              strokeOpacity={0.45 - edge * 0.06}
            />
          ))}
          <rect x="44" y={row.y + 70} width="128" height="20" fill="var(--fg)" />
          <text x="108" y={row.y + 84} fill="var(--bg)" fontSize="11" fontWeight="500" textAnchor="middle">
            Approve these {row.count}
          </text>
        </g>
      ))}
      <rect x="436" y="24" width="176" height="324" fill="var(--surface-strong)" stroke="var(--border)" />
      <rect x="436" y="24" width="3" height="324" fill="var(--accent)" />
      <text x="452" y="52" fill="var(--fg-muted)" fontSize="12" fontWeight="600">
        Set aside
      </text>
      <text x="452" y="88" fill="var(--fg)" fontSize="14" fontWeight="600">
        Erase the member roll
      </text>
      <text x="452" y="112" fill="var(--fg-muted)" fontSize="12">
        The only copy
      </text>
    </Frame>
  );
}

function KnowledgeAtlas() {
  return (
    <Frame id="knowledge-atlas">
      <text x="40" y="40" fill="var(--fg-muted)" fontSize="13" fontWeight="560">
        Meetings
      </text>
      <text x="372" y="40" fill="var(--fg-muted)" fontSize="13" fontWeight="560">
        Design work
      </text>
      <text x="40" y="262" fill="var(--fg-muted)" fontSize="13" fontWeight="560">
        Unsorted
      </text>

      <Note x={36} y={54} title="Monday sync" width={196} />
      <Note x={58} y={142} title="1:1 notes" width={188} />

      <Note x={368} y={54} title="Palette" width={210} />
      <Note x={392} y={142} title="Type scale" width={196} />

      <rect
        x="36"
        y="278"
        width="200"
        height="78"
        rx="12"
        fill="none"
        stroke="var(--fg-muted)"
        strokeDasharray="4 4"
        opacity="0.7"
      />
      <Note x={292} y={278} title="Studio visit" width={210} accent />
    </Frame>
  );
}

function Note({
  x,
  y,
  title,
  width,
  accent = false,
}: {
  x: number;
  y: number;
  title: string;
  width: number;
  accent?: boolean;
}) {
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={width}
        height="78"
        rx="12"
        fill="var(--surface)"
        stroke={accent ? "var(--accent)" : "var(--border)"}
        strokeWidth={accent ? 1.5 : 1}
      />
      <text x={x + 16} y={y + 32} fill="var(--fg)" fontSize="15" fontWeight="560">
        {title}
      </text>
      <rect x={x + 16} y={y + 44} width={width - 52} height="8" rx="4" fill="var(--surface-strong)" />
      <rect x={x + 16} y={y + 58} width={Math.max(48, width - 96)} height="8" rx="4" fill="var(--border)" />
    </g>
  );
}

const KEYWORD_DAYS = ["Thu", "Fri", "Sat", "Sun", "Mon"] as const;

const KEYWORD_ROWS = [
  { label: "cleanser", ranks: [15, 14, 12, 11, 9] },
  { label: "serum", ranks: [48, 36, 27, 18, 11] },
  { label: "cream", ranks: [4, 4, 6, 8, 7] },
] as const;

function KeywordTracker() {
  const cellW = 64;
  const cellH = 64;
  const gap = 10;
  const originX = 186;
  const originY = 88;

  return (
    <Frame id="keyword-tracker">
      <rect x="28" y="22" width="584" height="356" rx="18" fill="var(--surface)" stroke="var(--border)" />
      <text x="52" y="64" fill="var(--fg-muted)" fontSize="13" fontWeight="560">
        Keyword
      </text>
      {KEYWORD_DAYS.map((day, index) => (
        <text
          key={day}
          x={originX + index * (cellW + gap) + cellW / 2}
          y="64"
          fill="var(--fg-muted)"
          fontSize="13"
          fontWeight="560"
          textAnchor="middle"
        >
          {day}
        </text>
      ))}
      {KEYWORD_ROWS.map((row, rowIndex) => {
        const y = originY + rowIndex * (cellH + 14);
        return (
          <g key={row.label}>
            <text x="52" y={y + 38} fill="var(--fg)" fontSize="16" fontWeight="520">
              {row.label}
            </text>
            {row.ranks.map((rank, column) => {
              const x = originX + column * (cellW + gap);
              return (
                <g key={`${row.label}-${column}`}>
                  <rect x={x} y={y} width={cellW} height={cellH} rx="9" fill={rankFill(rank)} />
                  <text
                    x={x + cellW / 2}
                    y={y + cellH / 2}
                    fill="var(--fg)"
                    fontSize="15"
                    fontWeight="560"
                    textAnchor="middle"
                    dominantBaseline="middle"
                  >
                    {rank}
                  </text>
                </g>
              );
            })}
          </g>
        );
      })}
    </Frame>
  );
}

/** Lower rank reads as a stronger cell, so the table is the chart. */
function rankFill(rank: number): string {
  const strength = Math.round((1 - Math.min(rank, 50) / 50) * 46);
  return `color-mix(in srgb, var(--accent) ${strength}%, var(--surface-strong))`;
}

const RING_CENTER = { x: 228, y: 214 };

function PermissionRings() {
  return (
    <Frame id="permission-rings">
      <circle
        cx={RING_CENTER.x}
        cy={RING_CENTER.y}
        r="132"
        fill="none"
        stroke="var(--fg-muted)"
        strokeWidth="12"
        opacity="0.35"
      />
      <circle
        cx={RING_CENTER.x}
        cy={RING_CENTER.y}
        r="86"
        fill="none"
        stroke="color-mix(in srgb, var(--accent) 55%, var(--fg-muted))"
        strokeWidth="12"
      />
      <circle
        cx={RING_CENTER.x}
        cy={RING_CENTER.y}
        r="42"
        fill="color-mix(in srgb, var(--accent) 16%, var(--surface))"
        stroke="var(--accent)"
        strokeWidth="12"
      />

      <RingDots count={8} radius={132} selected={2} />
      <RingDots count={5} radius={86} />
      <RingDots count={3} radius={42} />

      <Legend swatch="var(--accent)" label="Any time" y={128} />
      <Legend
        swatch="color-mix(in srgb, var(--accent) 55%, var(--fg-muted))"
        label="Open hours"
        y={172}
      />
      <Legend swatch="var(--fg-muted)" label="Ask first" y={216} muted />

      <text x="430" y="286" fill="var(--fg)" fontSize="14" fontWeight="560">
        Asks you first
      </text>
      <text x="430" y="308" fill="var(--fg-muted)" fontSize="13">
        One person, on the outer ring
      </text>
    </Frame>
  );
}

function RingDots({ count, radius, selected }: { count: number; radius: number; selected?: number }) {
  return (
    <g>
      {Array.from({ length: count }, (_, index) => {
        const angle = (-Math.PI / 2 + (Math.PI * 2 * index) / count);
        const cx = RING_CENTER.x + Math.cos(angle) * radius;
        const cy = RING_CENTER.y + Math.sin(angle) * radius;
        const isSelected = index === selected;
        return (
          <circle
            key={index}
            cx={cx}
            cy={cy}
            r={isSelected ? 8 : 5.5}
            fill="var(--surface)"
            stroke={isSelected ? "var(--accent)" : "var(--fg)"}
            strokeWidth={isSelected ? 2.5 : 1.5}
          />
        );
      })}
    </g>
  );
}

function Legend({
  swatch,
  label,
  y,
  muted = false,
}: {
  swatch: string;
  label: string;
  y: number;
  muted?: boolean;
}) {
  return (
    <g>
      <rect x="430" y={y - 10} width="18" height="6" rx="3" fill={swatch} opacity={muted ? 0.55 : 1} />
      <text x="458" y={y} fill="var(--fg)" fontSize="14" fontWeight="500">
        {label}
      </text>
    </g>
  );
}

const MONO = "ui-monospace, SFMono-Regular, Menlo, monospace";

/** The note about the clipped picker, next to the frame it puts back: step 2, picker open, 360 px. */
function StateComments() {
  const times = ["09:30", "10:30", "11:00", "14:30"] as const;
  return (
    <Frame id="state-comments">
      <defs>
        <clipPath id="state-comments-screen">
          <rect x="60" y="66" width="208" height="292" rx="16" />
        </clipPath>
      </defs>
      <rect x="52" y="24" width="224" height="342" rx="24" fill="var(--fg)" />
      <text x="72" y="50" fill="var(--bg)" fontSize="12" fontFamily={MONO}>
        2 / 3
      </text>
      <text x="256" y="50" fill="var(--bg)" fontSize="12" fontFamily={MONO} textAnchor="end">
        360 px
      </text>
      <g clipPath="url(#state-comments-screen)">
        <rect x="60" y="66" width="208" height="292" fill="var(--surface)" />
        <text x="80" y="100" fill="var(--fg-muted)" fontSize="13">
          Step 2
        </text>
        <text x="80" y="126" fill="var(--fg)" fontSize="18" fontWeight="600">
          When should it be?
        </text>
        {times.map((time, index) => (
          <g key={time}>
            <rect
              x={80 + index * 66}
              y="150"
              width="58"
              height="38"
              rx="10"
              fill={index === 1 ? "var(--fg)" : "var(--surface-strong)"}
              stroke="var(--border)"
            />
            <text
              x={109 + index * 66}
              y="174"
              fill={index === 1 ? "var(--bg)" : "var(--fg)"}
              fontSize="13"
              fontWeight="500"
              textAnchor="middle"
            >
              {time}
            </text>
          </g>
        ))}
        <rect x="80" y="300" width="92" height="34" rx="17" fill="var(--fg)" />
        <text x="126" y="322" fill="var(--bg)" fontSize="13" fontWeight="500" textAnchor="middle">
          Continue
        </text>
      </g>

      <path d="M276 169 H318" stroke="var(--accent)" strokeWidth="1.5" strokeDasharray="3 4" />
      <circle cx="268" cy="169" r="7" fill="var(--accent)" stroke="var(--surface)" strokeWidth="2" />

      <rect x="318" y="106" width="286" height="126" rx="16" fill="var(--surface)" stroke="var(--accent)" strokeWidth="1.5" />
      <text x="340" y="140" fill="var(--fg)" fontSize="16" fontWeight="560">
        The picker clipped while
      </text>
      <text x="340" y="162" fill="var(--fg)" fontSize="16" fontWeight="560">
        open at 360 px.
      </text>
      <rect x="340" y="182" width="232" height="28" rx="14" fill="var(--surface-strong)" />
      <text x="354" y="200" fill="var(--fg-muted)" fontSize="11.5" fontFamily={MONO}>
        Step 2 · picker open · 360 px
      </text>

      <rect x="318" y="248" width="286" height="78" rx="16" fill="var(--surface)" stroke="var(--border)" />
      <rect x="340" y="270" width="196" height="10" rx="5" fill="var(--surface-strong)" />
      <rect x="340" y="292" width="128" height="10" rx="5" fill="var(--border)" />
    </Frame>
  );
}

/** The draft counts its own decisions. The underline says which one it is unsure about. */
function DraftReview() {
  return (
    <Frame id="draft-review">
      <rect x="48" y="28" width="544" height="344" rx="20" fill="var(--surface)" stroke="var(--border)" />
      <text x="76" y="68" fill="var(--fg-muted)" fontSize="13" fontWeight="560">
        Draft reply
      </text>
      <text x="76" y="98" fill="var(--fg)" fontSize="19" fontWeight="600">
        I made 6 decisions for you.
      </text>
      <text x="76" y="124" fill="var(--fg)" fontSize="19" fontWeight="600">
        I&apos;m not sure about 3.
      </text>
      <line x1="76" x2="564" y1="148" y2="148" stroke="var(--border)" />

      <text x="76" y="184" fill="var(--fg)" fontSize="16">
        Hi Tomas,
      </text>
      <text x="76" y="218" fill="var(--fg)" fontSize="16">
        Friday the 14th is too early for us, but I can
      </text>
      <line
        x1="76"
        x2="400"
        y1="227"
        y2="227"
        stroke="var(--fg)"
        strokeWidth="2"
        strokeDasharray="1.5 4"
        strokeLinecap="round"
      />
      <text x="76" y="250" fill="var(--fg)" fontSize="16">
        send the report on Wednesday 19 March.
      </text>
      <line
        x1="76"
        x2="372"
        y1="259"
        y2="259"
        stroke="var(--fg)"
        strokeWidth="2"
        strokeDasharray="1.5 4"
        strokeLinecap="round"
      />

      <line x1="76" x2="564" y1="292" y2="292" stroke="var(--border)" />
      <DraftKey x={76} label="I'm not sure" dash="1.5 4" stroke="var(--fg)" />
      <DraftKey x={224} label="Not looked at" dash="5 4" stroke="var(--fg-muted)" />
      <DraftKey x={384} label="Changed by you" stroke="var(--accent)" />
    </Frame>
  );
}

function DraftKey({ x, label, stroke, dash }: { x: number; label: string; stroke: string; dash?: string }) {
  return (
    <g>
      <text x={x} y="328" fill="var(--fg-muted)" fontSize="14">
        {label}
      </text>
      <line x1={x} x2={x + label.length * 7} y1="338" y2="338" stroke={stroke} strokeWidth="2" strokeDasharray={dash} strokeLinecap="round" />
    </g>
  );
}

const COVERAGE_ROWS = ["Answer from your notes", "Move your meetings", "Pass a message to its owner"] as const;

/** Friday sets the limits; Monday is the other half of the switch. */
function AbsenceCoverage() {
  return (
    <Frame id="absence-coverage">
      <rect x="76" y="28" width="488" height="52" rx="26" fill="var(--surface-strong)" stroke="var(--border)" />
      <rect x="80" y="32" width="240" height="44" rx="22" fill="var(--surface)" stroke="var(--border)" />
      <text x="200" y="59" fontSize="14" textAnchor="middle">
        <tspan fill="var(--fg)" fontWeight="600">
          Friday
        </tspan>
        <tspan fill="var(--fg-muted)"> · before you leave</tspan>
      </text>
      <text x="442" y="59" fill="var(--fg-muted)" fontSize="14" textAnchor="middle">
        Monday · when you are back
      </text>

      <rect x="76" y="100" width="488" height="176" rx="18" fill="var(--surface)" stroke="var(--border)" />
      <text x="100" y="132" fill="var(--fg-muted)" fontSize="13" fontWeight="560">
        What it may do
      </text>
      {COVERAGE_ROWS.map((row, index) => {
        const y = 150 + index * 38;
        return (
          <g key={row}>
            <rect x="100" y={y} width="22" height="22" rx="6" fill="var(--accent)" />
            <path
              d={`M105.5 ${y + 11.5} l4 4 l7.5 -8.5`}
              fill="none"
              stroke="var(--surface)"
              strokeWidth="2.25"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <text x="136" y={y + 17} fill="var(--fg)" fontSize="16" fontWeight="500">
              {row}
            </text>
          </g>
        );
      })}

      <rect x="76" y="292" width="488" height="80" rx="18" fill="var(--surface)" stroke="var(--border)" />
      <text x="100" y="320" fill="var(--fg-muted)" fontSize="13" fontWeight="560">
        Where it stops
      </text>
      <rect x="101" y="335" width="20" height="20" rx="6" fill="none" stroke="var(--fg-muted)" strokeWidth="1.5" />
      <text x="136" y="351" fill="var(--fg)" fontSize="16" fontWeight="500">
        Also for people outside the company
      </text>
    </Frame>
  );
}

const SOURCED_ROWS = [
  { text: "The limit is €160 a night.", note: "Travel and expenses policy · 3.2", kind: "said" },
  { text: "Your line manager can approve up to €200.", note: "Worked out from 2 passages", kind: "worked" },
  { text: "Approval usually takes a day or two.", note: "No source. This is a guess.", kind: "guess" },
] as const;

const SOURCED_DASH = { said: undefined, worked: "8 5", guess: "2 6" } as const;

/** One rule per kind of sentence: solid is quoted, dashed is worked out, dotted has no source. */
function SourcedAnswers() {
  return (
    <Frame id="sourced-answers">
      <rect x="48" y="24" width="544" height="48" rx="16" fill="var(--surface)" stroke="var(--fg)" strokeWidth="1.5" />
      <text x="70" y="54" fill="var(--fg)" fontSize="15" fontWeight="500">
        Can I book a hotel over the nightly limit?
      </text>
      <rect x="48" y="88" width="544" height="288" rx="20" fill="var(--surface)" stroke="var(--border)" />
      {SOURCED_ROWS.map((row, index) => {
        const y = 112 + index * 86;
        return (
          <g key={row.kind}>
            <line
              x1="74"
              x2="74"
              y1={y}
              y2={y + 60}
              stroke={row.kind === "said" ? "var(--fg)" : "var(--fg-muted)"}
              strokeWidth="4"
              strokeDasharray={SOURCED_DASH[row.kind]}
            />
            <text
              x="94"
              y={y + 24}
              fill={row.kind === "guess" ? "var(--fg-muted)" : "var(--fg)"}
              fontSize="18"
              fontWeight="500"
              fontStyle={row.kind === "guess" ? "italic" : undefined}
            >
              {row.text}
            </text>
            <text x="94" y={y + 48} fill="var(--fg-muted)" fontSize="13.5">
              {row.note}
            </text>
          </g>
        );
      })}
    </Frame>
  );
}

/** The risk colours of approval-triage.module.css, light and dark. */
const TRIAGE_RISK = [
  { label: "High risk", count: 5, tone: "light-dark(#b42318, #ff8a7a)" },
  { label: "Medium risk", count: 9, tone: "light-dark(#b54708, #f5b14c)" },
  { label: "Low risk", count: 26, tone: "light-dark(#3b7a4b, #7cc98f)" },
] as const;

/** Forty runs, split by risk: fourteen are read one by one, twenty-six share three decisions. */
function ApprovalTriage() {
  let offset = 40;
  return (
    <Frame id="approval-triage">
      <text x="40" y="54" fill="var(--fg)" fontSize="19" fontWeight="600">
        40 runs are waiting for a person
      </text>
      {TRIAGE_RISK.map((risk, index) => {
        const x = offset;
        const width = (risk.count / 40) * 560;
        offset += width;
        return (
          <g key={risk.label}>
            <rect x={x} y="76" width={width - 3} height="16" fill={risk.tone} />
            <rect x={40 + index * 164} y="110" width="10" height="10" fill={risk.tone} />
            <text x={58 + index * 164} y="120" fill="var(--fg-muted)" fontSize="14">
              {risk.label} {risk.count}
            </text>
          </g>
        );
      })}

      <rect x="40" y="146" width="560" height="104" fill="var(--surface)" stroke="var(--border)" />
      <rect x="40" y="146" width="5" height="104" fill={TRIAGE_RISK[0].tone} />
      <text x="66" y="178" fill="var(--fg-muted)" fontSize="13" fontWeight="560">
        Read one by one · 14
      </text>
      <text x="66" y="208" fill="var(--fg)" fontSize="18" fontWeight="600">
        Change a vendor&apos;s bank account
      </text>
      <text x="66" y="232" fill="var(--fg-muted)" fontSize="14">
        3 runs
      </text>

      <rect x="40" y="266" width="560" height="104" fill="var(--surface)" stroke="var(--border)" />
      <rect x="40" y="266" width="5" height="104" fill={TRIAGE_RISK[2].tone} />
      <text x="66" y="298" fill="var(--fg-muted)" fontSize="13" fontWeight="560">
        One yes per decision · 26
      </text>
      <text x="66" y="332" fill="var(--fg)" fontSize="18" fontWeight="600">
        26 runs share 3 decisions
      </text>
      <rect x="466" y="302" width="110" height="34" fill="var(--fg)" />
      <text x="521" y="324" fill="var(--bg)" fontSize="14" fontWeight="500" textAnchor="middle">
        Approve
      </text>
    </Frame>
  );
}

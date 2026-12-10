import type { CSSProperties } from "react";
import { formatBlueprintPreview } from "../lib/hairline-scenarios";
import type { BlueprintRegion, ScenarioId } from "../types/brief";

interface BlueprintFigureProps {
  scenarioId: ScenarioId;
  activeRegion: BlueprintRegion | null;
  filledFeatures: number;
  projectName: string;
  ariaLabel: string;
  onEnterRegion: (region: BlueprintRegion) => void;
  onLeaveRegion: (region: BlueprintRegion) => void;
  onClearHover: () => void;
  onSelectRegion: (region: BlueprintRegion) => void;
}

const TRANSITION_STYLE: CSSProperties = {
  transition:
    "stroke 160ms ease, fill 160ms ease, stroke-opacity 160ms ease, fill-opacity 160ms ease, opacity 160ms ease"
};

function strokeColor(active: boolean, filled = true): string {
  if (active) return "var(--ink)";
  return filled ? "var(--muted)" : "var(--line)";
}

function strokeOpacity(active: boolean, filled = true): number {
  if (active) return 1;
  return filled ? 0.55 : 0.9;
}

function highlightFillOpacity(active: boolean, baseOpacity = 0): number {
  return active ? Math.max(baseOpacity, 0.045) : baseOpacity;
}

export function BlueprintFigure({
  scenarioId,
  activeRegion,
  filledFeatures,
  projectName,
  ariaLabel,
  onEnterRegion,
  onLeaveRegion,
  onClearHover,
  onSelectRegion
}: BlueprintFigureProps) {
  const preview = formatBlueprintPreview(projectName, scenarioId);
  const hasProjectName = projectName.trim().length > 0;

  const is = (region: BlueprintRegion) => activeRegion === region;

  const regionHandlers = (region: BlueprintRegion) => ({
    onMouseEnter: (e: React.MouseEvent) => {
      e.stopPropagation();
      onEnterRegion(region);
    },
    onMouseLeave: (e: React.MouseEvent) => {
      e.stopPropagation();
      onLeaveRegion(region);
    },
    onClick: (e: React.MouseEvent) => {
      e.stopPropagation();
      onSelectRegion(region);
    },
    style: { cursor: "pointer" }
  });

  const isGuardrail = is("guardrail");
  const isShell = is("shell");
  const isIdentity = is("identity");
  const isContext = is("context");
  const isFeatures = is("features");
  const isAcceptance = is("acceptance");

  return (
    <svg
      viewBox="0 0 420 300"
      role="img"
      aria-label={ariaLabel}
      onMouseLeave={onClearHover}
      className="mx-auto block aspect-[420/300] w-full max-w-[460px] select-none"
    >
      <defs>
        <clipPath id="bp-web-url-clip">
          <rect x="114" y="42" width="192" height="20" rx="10" />
        </clipPath>
        <clipPath id="bp-desktop-title-clip">
          <rect x="92" y="36" width="236" height="24" />
        </clipPath>
        <clipPath id="bp-desktop-sidebar-clip">
          <path d="M44 62 H112 V222 H52 A8 8 0 0 1 44 214 Z" />
        </clipPath>
        <clipPath id="bp-cli-title-clip">
          <rect x="80" y="36" width="286" height="26" />
        </clipPath>
        <clipPath id="bp-cli-cmd-clip">
          <rect x="64" y="75" width="248" height="28" />
        </clipPath>
        <clipPath id="bp-general-title-clip">
          <rect x="112" y="46" width="196" height="24" />
        </clipPath>
      </defs>

      {/* 1. 外围范围护栏 (nonGoals -> guardrail) */}
      <g {...regionHandlers("guardrail")}>
        <rect
          x="20"
          y="16"
          width="380"
          height="268"
          rx="14"
          fill="var(--ink)"
          fillOpacity={isGuardrail ? 0.025 : 0}
          stroke={isGuardrail ? "var(--ink)" : "var(--line)"}
          strokeOpacity={isGuardrail ? 0.9 : 0.9}
          strokeWidth={1}
          strokeDasharray="4 4"
          vectorEffect="non-scaling-stroke"
          style={TRANSITION_STYLE}
        />
        {/* 透明护栏描边热区，仅捕获外围边框悬停/点击 */}
        <rect
          x="20"
          y="16"
          width="380"
          height="268"
          rx="14"
          fill="none"
          stroke="transparent"
          strokeWidth={22}
        />
      </g>

      {/* ===================================================================== */}
      {/* 场景 1: 网页应用 (web)                                                 */}
      {/* ===================================================================== */}
      {scenarioId === "web" && (
        <g>
          {/* 应用窗口外框 (appearance -> shell) */}
          <g {...regionHandlers("shell")}>
            <rect
              x="44"
              y="34"
              width="332"
              height="198"
              rx="10"
              fill="var(--surface)"
              stroke={strokeColor(isShell)}
              strokeOpacity={strokeOpacity(isShell)}
              strokeWidth={1}
              vectorEffect="non-scaling-stroke"
              style={TRANSITION_STYLE}
            />
            {isShell && (
              <rect
                x="44"
                y="34"
                width="332"
                height="198"
                rx="10"
                fill="var(--ink)"
                fillOpacity={0.035}
                pointerEvents="none"
              />
            )}
          </g>

          {/* 顶部浏览器栏 + 居中网址栏 (projectName / summary -> identity) */}
          <g {...regionHandlers("identity")}>
            <path
              d="M44 44 A10 10 0 0 1 54 34 H366 A10 10 0 0 1 376 44 V70 H44 Z"
              fill="var(--ink)"
              fillOpacity={highlightFillOpacity(isIdentity, 0)}
              style={TRANSITION_STYLE}
            />
            <line
              x1="44"
              y1="70"
              x2="376"
              y2="70"
              stroke={isIdentity ? "var(--ink)" : "var(--line)"}
              strokeWidth={1}
              vectorEffect="non-scaling-stroke"
              style={TRANSITION_STYLE}
            />
            {/* 3 个极简窗口圆点 */}
            {[58, 67, 76].map((cx) => (
              <circle
                key={cx}
                cx={cx}
                cy={52}
                r={2.5}
                fill="none"
                stroke={strokeColor(isIdentity)}
                strokeOpacity={isIdentity ? 0.95 : 0.45}
                strokeWidth={1}
                vectorEffect="non-scaling-stroke"
                style={TRANSITION_STYLE}
              />
            ))}
            {/* 居中圆角网址栏 */}
            <rect
              x="108"
              y="42"
              width="204"
              height="20"
              rx="10"
              fill="var(--surface)"
              stroke={strokeColor(isIdentity)}
              strokeOpacity={isIdentity ? 1 : 0.45}
              strokeWidth={1}
              vectorEffect="non-scaling-stroke"
              style={TRANSITION_STYLE}
            />
            <g clipPath="url(#bp-web-url-clip)">
              <text
                x="210"
                y="55.5"
                textAnchor="middle"
                fontSize="10"
                fontFamily="var(--font-mono)"
                style={TRANSITION_STYLE}
              >
                <tspan
                  fill={isIdentity ? "var(--ink)" : "var(--muted)"}
                  fillOpacity={isIdentity ? 0.7 : 0.75}
                >
                  https://
                </tspan>
                <tspan
                  fill={isIdentity ? "var(--ink)" : "var(--muted)"}
                  fillOpacity={isIdentity ? 1 : hasProjectName ? 0.95 : 0.5}
                  fontWeight={isIdentity ? 500 : 400}
                >
                  {preview.title}
                </tspan>
              </text>
            </g>
          </g>

          {/* 极简左侧边栏 (audience / painPoint -> context) */}
          <g {...regionHandlers("context")}>
            <rect
              x="54"
              y="80"
              width="62"
              height="142"
              rx="6"
              fill="var(--ink)"
              fillOpacity={highlightFillOpacity(isContext, 0)}
              stroke={strokeColor(isContext)}
              strokeOpacity={isContext ? 1 : 0.36}
              strokeWidth={1}
              vectorEffect="non-scaling-stroke"
              style={TRANSITION_STYLE}
            />
            <circle
              cx="69"
              cy="97"
              r="4"
              fill="none"
              stroke={strokeColor(isContext)}
              strokeOpacity={isContext ? 1 : 0.55}
              strokeWidth={1}
              vectorEffect="non-scaling-stroke"
              style={TRANSITION_STYLE}
            />
            <line
              x1="78"
              y1="97"
              x2="104"
              y2="97"
              stroke={strokeColor(isContext)}
              strokeOpacity={isContext ? 1 : 0.55}
              strokeWidth={1}
              vectorEffect="non-scaling-stroke"
              style={TRANSITION_STYLE}
            />
            {[116, 130, 144].map((y, idx) => (
              <line
                key={y}
                x1="64"
                y1={y}
                x2={idx === 2 ? 96 : 104}
                y2={y}
                stroke={strokeColor(isContext)}
                strokeOpacity={isContext ? 0.85 : 0.35}
                strokeWidth={1}
                vectorEffect="non-scaling-stroke"
                style={TRANSITION_STYLE}
              />
            ))}
          </g>

          {/* 右侧 3 张网格卡片 (features) */}
          <g {...regionHandlers("features")}>
            <rect
              x="126"
              y="80"
              width="240"
              height="142"
              rx="6"
              fill="transparent"
            />
            {[0, 1, 2].map((idx) => {
              const filled = idx < filledFeatures;
              const x = 126 + idx * 83;
              const cardStroke = isFeatures
                ? "var(--ink)"
                : filled
                  ? "var(--muted)"
                  : "var(--line)";
              const cardStrokeOpacity = isFeatures
                ? filled
                  ? 1
                  : 0.45
                : filled
                  ? 0.62
                  : 0.95;

              return (
                <g key={idx}>
                  <rect
                    x={x}
                    y="80"
                    width="74"
                    height="142"
                    rx="6"
                    fill="var(--ink)"
                    fillOpacity={isFeatures && filled ? 0.045 : 0}
                    stroke={cardStroke}
                    strokeOpacity={cardStrokeOpacity}
                    strokeWidth={1}
                    strokeDasharray={filled ? undefined : "3 3"}
                    vectorEffect="non-scaling-stroke"
                    style={TRANSITION_STYLE}
                  />
                  <text
                    x={x + 11}
                    y="99"
                    fontSize="9.5"
                    fontFamily="var(--font-mono)"
                    fill={isFeatures && filled ? "var(--ink)" : "var(--muted)"}
                    fillOpacity={filled ? (isFeatures ? 1 : 0.85) : 0.4}
                    style={TRANSITION_STYLE}
                  >
                    0{idx + 1}
                  </text>
                  {[116, 130, 144].map((ly, li) => (
                    <line
                      key={ly}
                      x1={x + 11}
                      y1={ly}
                      x2={x + (li === 2 ? 46 : 60)}
                      y2={ly}
                      stroke={cardStroke}
                      strokeOpacity={
                        isFeatures && filled
                          ? li === 0
                            ? 0.95
                            : 0.6
                          : filled
                            ? li === 0
                              ? 0.65
                              : 0.35
                            : 0.45
                      }
                      strokeWidth={1}
                      strokeDasharray={filled ? undefined : "2.5 2.5"}
                      vectorEffect="non-scaling-stroke"
                      style={TRANSITION_STYLE}
                    />
                  ))}
                  <rect
                    x={x + 11}
                    y="164"
                    width="52"
                    height="44"
                    rx="4"
                    fill="none"
                    stroke={cardStroke}
                    strokeOpacity={filled ? (isFeatures ? 0.7 : 0.32) : 0.4}
                    strokeWidth={1}
                    strokeDasharray={filled ? undefined : "2.5 2.5"}
                    vectorEffect="non-scaling-stroke"
                    style={TRANSITION_STYLE}
                  />
                </g>
              );
            })}
          </g>
        </g>
      )}

      {/* ===================================================================== */}
      {/* 场景 2: 桌面软件 (desktop)                                             */}
      {/* ===================================================================== */}
      {scenarioId === "desktop" && (
        <g>
          {/* 应用窗口外框 + 底部贴边本地离线存储底座 (appearance -> shell) */}
          <g {...regionHandlers("shell")}>
            <rect
              x="44"
              y="34"
              width="332"
              height="188"
              rx="8"
              fill="var(--surface)"
              stroke={strokeColor(isShell)}
              strokeOpacity={strokeOpacity(isShell)}
              strokeWidth={1}
              vectorEffect="non-scaling-stroke"
              style={TRANSITION_STYLE}
            />
            {isShell && (
              <rect
                x="44"
                y="34"
                width="332"
                height="188"
                rx="8"
                fill="var(--ink)"
                fillOpacity={0.035}
                pointerEvents="none"
              />
            )}
            {/* 窗口底部贴边「本地离线存储」底座线与小图标 */}
            <path
              d="M126 222 V231 A4 4 0 0 0 130 235 H290 A4 4 0 0 0 294 231 V222"
              fill="var(--surface)"
              stroke={strokeColor(isShell)}
              strokeOpacity={isShell ? 0.95 : 0.45}
              strokeWidth={1}
              vectorEffect="non-scaling-stroke"
              style={TRANSITION_STYLE}
            />
            {/* 极简数据库圆柱小图标 */}
            <ellipse
              cx="166"
              cy="226.5"
              rx="4.2"
              ry="1.7"
              fill="none"
              stroke={isShell ? "var(--ink)" : "var(--muted)"}
              strokeOpacity={isShell ? 1 : 0.7}
              strokeWidth={1}
              vectorEffect="non-scaling-stroke"
              style={TRANSITION_STYLE}
            />
            <path
              d="M161.8 226.5 V230.8 C161.8 231.8 170.2 231.8 170.2 230.8 V226.5"
              fill="none"
              stroke={isShell ? "var(--ink)" : "var(--muted)"}
              strokeOpacity={isShell ? 1 : 0.7}
              strokeWidth={1}
              vectorEffect="non-scaling-stroke"
              style={TRANSITION_STYLE}
            />
            <text
              x="176"
              y="231.5"
              fontSize="9"
              fontFamily="var(--font-mono)"
              fill={isShell ? "var(--ink)" : "var(--muted)"}
              fillOpacity={isShell ? 1 : 0.85}
              style={TRANSITION_STYLE}
            >
              本地离线存储
            </text>
          </g>

          {/* 顶部原生标题栏：左上 3 圆点 + 居中应用标题 (identity) */}
          <g {...regionHandlers("identity")}>
            <path
              d="M44 42 A8 8 0 0 1 52 34 H368 A8 8 0 0 1 376 42 V62 H44 Z"
              fill="var(--ink)"
              fillOpacity={highlightFillOpacity(isIdentity, 0)}
              style={TRANSITION_STYLE}
            />
            <line
              x1="44"
              y1="62"
              x2="376"
              y2="62"
              stroke={isIdentity ? "var(--ink)" : "var(--line)"}
              strokeWidth={1}
              vectorEffect="non-scaling-stroke"
              style={TRANSITION_STYLE}
            />
            {[56, 65, 74].map((cx) => (
              <circle
                key={cx}
                cx={cx}
                cy={48}
                r={2.5}
                fill="none"
                stroke={strokeColor(isIdentity)}
                strokeOpacity={isIdentity ? 0.95 : 0.45}
                strokeWidth={1}
                vectorEffect="non-scaling-stroke"
                style={TRANSITION_STYLE}
              />
            ))}
            <g clipPath="url(#bp-desktop-title-clip)">
              <text
                x="210"
                y="51.5"
                textAnchor="middle"
                fontSize="10.5"
                fontWeight={isIdentity ? 600 : 500}
                fill={isIdentity ? "var(--ink)" : "var(--muted)"}
                fillOpacity={isIdentity ? 1 : hasProjectName ? 0.95 : 0.55}
                style={TRANSITION_STYLE}
              >
                {preview.title}
              </text>
            </g>
          </g>

          {/* 三栏布局 1：左侧较窄导航栏（带轻微底纹区分）(context) */}
          <g {...regionHandlers("context")}>
            <g clipPath="url(#bp-desktop-sidebar-clip)">
              <rect
                x="44"
                y="62"
                width="68"
                height="160"
                fill="var(--ink)"
                fillOpacity={isContext ? 0.065 : 0.03}
                style={TRANSITION_STYLE}
              />
            </g>
            <line
              x1="112"
              y1="62"
              x2="112"
              y2="222"
              stroke={isContext ? "var(--ink)" : "var(--line)"}
              strokeWidth={1}
              vectorEffect="non-scaling-stroke"
              style={TRANSITION_STYLE}
            />
            {isContext && (
              <rect
                x="44"
                y="62"
                width="68"
                height="160"
                fill="none"
                stroke="var(--ink)"
                strokeWidth={1}
                vectorEffect="non-scaling-stroke"
              />
            )}
            {[82, 102, 122, 142].map((y, idx) => (
              <g key={y}>
                <rect
                  x="55"
                  y={y - 3}
                  width="6"
                  height="6"
                  rx="1.5"
                  fill="none"
                  stroke={strokeColor(isContext)}
                  strokeOpacity={isContext ? 0.95 : idx === 0 ? 0.65 : 0.4}
                  strokeWidth={1}
                  vectorEffect="non-scaling-stroke"
                  style={TRANSITION_STYLE}
                />
                <line
                  x1="67"
                  y1={y}
                  x2={idx === 2 ? 93 : 100}
                  y2={y}
                  stroke={strokeColor(isContext)}
                  strokeOpacity={isContext ? 0.95 : idx === 0 ? 0.7 : 0.4}
                  strokeWidth={1}
                  vectorEffect="non-scaling-stroke"
                  style={TRANSITION_STYLE}
                />
              </g>
            ))}
          </g>

          {/* 三栏布局 2+3：中间 3 行列表栏 + 右侧大面积主详情画布 (features) */}
          <g {...regionHandlers("features")}>
            <rect
              x="112"
              y="62"
              width="264"
              height="160"
              fill="var(--ink)"
              fillOpacity={isFeatures ? 0.035 : 0}
              style={TRANSITION_STYLE}
            />
            <line
              x1="216"
              y1="62"
              x2="216"
              y2="222"
              stroke={isFeatures ? "var(--ink)" : "var(--line)"}
              strokeWidth={1}
              vectorEffect="non-scaling-stroke"
              style={TRANSITION_STYLE}
            />
            {/* 中间列表栏：3 行条目随功能数实线点亮 */}
            {[0, 1, 2].map((idx) => {
              const filled = idx < filledFeatures;
              const y = 74 + idx * 46;
              const rowStroke = isFeatures
                ? "var(--ink)"
                : filled
                  ? "var(--muted)"
                  : "var(--line)";
              const rowOpacity = isFeatures
                ? filled
                  ? 1
                  : 0.45
                : filled
                  ? 0.6
                  : 0.95;

              return (
                <g key={idx}>
                  <rect
                    x="122"
                    y={y}
                    width="84"
                    height="36"
                    rx="4"
                    fill="var(--ink)"
                    fillOpacity={isFeatures && filled ? 0.045 : 0}
                    stroke={rowStroke}
                    strokeOpacity={rowOpacity}
                    strokeWidth={1}
                    strokeDasharray={filled ? undefined : "3 3"}
                    vectorEffect="non-scaling-stroke"
                    style={TRANSITION_STYLE}
                  />
                  <line
                    x1="131"
                    y1={y + 13}
                    x2="174"
                    y2={y + 13}
                    stroke={rowStroke}
                    strokeOpacity={filled ? (isFeatures ? 0.95 : 0.7) : 0.45}
                    strokeWidth={1}
                    strokeDasharray={filled ? undefined : "2.5 2.5"}
                    vectorEffect="non-scaling-stroke"
                    style={TRANSITION_STYLE}
                  />
                  <line
                    x1="131"
                    y1={y + 23}
                    x2="195"
                    y2={y + 23}
                    stroke={rowStroke}
                    strokeOpacity={filled ? (isFeatures ? 0.65 : 0.35) : 0.35}
                    strokeWidth={1}
                    strokeDasharray={filled ? undefined : "2.5 2.5"}
                    vectorEffect="non-scaling-stroke"
                    style={TRANSITION_STYLE}
                  />
                </g>
              );
            })}

            {/* 右侧大面积主详情画布 */}
            <line
              x1="232"
              y1="84"
              x2="314"
              y2="84"
              stroke={strokeColor(isFeatures)}
              strokeOpacity={isFeatures ? 1 : 0.65}
              strokeWidth={1}
              vectorEffect="non-scaling-stroke"
              style={TRANSITION_STYLE}
            />
            <line
              x1="232"
              y1="98"
              x2="360"
              y2="98"
              stroke={isFeatures ? "var(--ink)" : "var(--line)"}
              strokeOpacity={isFeatures ? 0.45 : 1}
              strokeWidth={1}
              vectorEffect="non-scaling-stroke"
              style={TRANSITION_STYLE}
            />
            {[114, 128, 142, 156].map((y, idx) => (
              <line
                key={y}
                x1="232"
                y1={y}
                x2={idx === 3 ? 320 : 356}
                y2={y}
                stroke={strokeColor(isFeatures)}
                strokeOpacity={isFeatures ? 0.8 : 0.35}
                strokeWidth={1}
                vectorEffect="non-scaling-stroke"
                style={TRANSITION_STYLE}
              />
            ))}
            <rect
              x="232"
              y="174"
              width="128"
              height="32"
              rx="4"
              fill="none"
              stroke={isFeatures ? "var(--ink)" : "var(--line)"}
              strokeOpacity={isFeatures ? 0.8 : 1}
              strokeWidth={1}
              vectorEffect="non-scaling-stroke"
              style={TRANSITION_STYLE}
            />
          </g>
        </g>
      )}

      {/* ===================================================================== */}
      {/* 场景 3: 命令行工具 (cli)                                               */}
      {/* ===================================================================== */}
      {scenarioId === "cli" && (
        <g>
          {/* 终端窗口外框：与网页/桌面一致的通透底色 (appearance -> shell) */}
          <g {...regionHandlers("shell")}>
            <rect
              x="44"
              y="34"
              width="332"
              height="198"
              rx="8"
              fill="var(--surface)"
              stroke={strokeColor(isShell)}
              strokeOpacity={strokeOpacity(isShell)}
              strokeWidth={1}
              vectorEffect="non-scaling-stroke"
              style={TRANSITION_STYLE}
            />
            {isShell && (
              <rect
                x="44"
                y="34"
                width="332"
                height="198"
                rx="8"
                fill="var(--ink)"
                fillOpacity={0.035}
                pointerEvents="none"
              />
            )}
          </g>

          {/* 顶部极简终端栏：左上 >_ 线框图标 + 实时标题/命令名 + 1px 底部分隔线 (identity) */}
          <g {...regionHandlers("identity")}>
            <path
              d="M44 42 A8 8 0 0 1 52 34 H368 A8 8 0 0 1 376 42 V62 H44 Z"
              fill="var(--ink)"
              fillOpacity={highlightFillOpacity(isIdentity, 0)}
              style={TRANSITION_STYLE}
            />
            <line
              x1="44"
              y1="62"
              x2="376"
              y2="62"
              stroke={isIdentity ? "var(--ink)" : "var(--line)"}
              strokeWidth={1}
              vectorEffect="non-scaling-stroke"
              style={TRANSITION_STYLE}
            />
            <path
              d="M57 44 L62 48 L57 52 M65 52 H71"
              fill="none"
              stroke={isIdentity ? "var(--ink)" : "var(--muted)"}
              strokeOpacity={isIdentity ? 1 : 0.78}
              strokeWidth={1.2}
              strokeLinecap="round"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
              style={TRANSITION_STYLE}
            />
            <g clipPath="url(#bp-cli-title-clip)">
              <text
                x="80"
                y="51.5"
                fontSize="10.5"
                fontFamily="var(--font-mono)"
                fontWeight={isIdentity ? 600 : 400}
                fill={isIdentity ? "var(--ink)" : "var(--muted)"}
                fillOpacity={isIdentity ? 1 : hasProjectName ? 0.95 : 0.55}
                style={TRANSITION_STYLE}
              >
                {preview.title}
              </text>
            </g>
          </g>

          {/* 正文高留白命令提示行：$ <命令名> + 精致细光标 (audience / painPoint -> context) */}
          <g {...regionHandlers("context")}>
            <rect
              x="58"
              y="76"
              width="304"
              height="28"
              rx="5"
              fill="var(--ink)"
              fillOpacity={highlightFillOpacity(isContext, 0)}
              stroke={isContext ? "var(--ink)" : "transparent"}
              strokeOpacity={isContext ? 0.55 : 0}
              strokeWidth={1}
              vectorEffect="non-scaling-stroke"
              style={TRANSITION_STYLE}
            />
            <line
              x1="58"
              y1="108"
              x2="362"
              y2="108"
              stroke={isContext ? "var(--ink)" : "var(--line)"}
              strokeOpacity={isContext ? 0.55 : 0.75}
              strokeWidth={1}
              strokeDasharray="2 3"
              vectorEffect="non-scaling-stroke"
              style={TRANSITION_STYLE}
            />
            <g clipPath="url(#bp-cli-cmd-clip)">
              <text
                x="64"
                y="94"
                fontSize="11"
                fontFamily="var(--font-mono)"
                style={TRANSITION_STYLE}
              >
                <tspan
                  fill={isContext ? "var(--ink)" : "var(--muted)"}
                  fillOpacity={isContext ? 1 : 0.8}
                >
                  ${" "}
                </tspan>
                <tspan
                  fill="var(--ink)"
                  fillOpacity={isContext ? 1 : hasProjectName ? 0.88 : 0.45}
                  fontWeight={500}
                >
                  {preview.command}
                </tspan>
                <tspan
                  fill={isContext ? "var(--ink)" : "var(--muted)"}
                  fillOpacity={isContext ? 0.9 : 0.55}
                  fontWeight={300}
                >
                  {" "}
                  │
                </tspan>
              </text>
            </g>
            <text
              x="356"
              y="93.5"
              textAnchor="end"
              fontSize="9"
              fontFamily="var(--font-mono)"
              fill={isContext ? "var(--ink)" : "var(--muted)"}
              fillOpacity={isContext ? 0.85 : 0.55}
              style={TRANSITION_STYLE}
            >
              --help
            </text>
          </g>

          {/* 下方 3 行简洁子命令输出行 (› 01 / › 02 / › 03) (features) */}
          <g {...regionHandlers("features")}>
            <rect
              x="58"
              y="118"
              width="304"
              height="102"
              rx="5"
              fill="transparent"
            />
            {[0, 1, 2].map((idx) => {
              const filled = idx < filledFeatures;
              const y = 120 + idx * 34;
              const rowStroke = isFeatures
                ? "var(--ink)"
                : filled
                  ? "var(--muted)"
                  : "var(--line)";
              const rowOpacity = isFeatures
                ? filled
                  ? 1
                  : 0.45
                : filled
                  ? 0.45
                  : 0.85;
              const lineEndX = idx === 0 ? 256 : idx === 1 ? 228 : 244;
              const tagEndX = idx === 1 ? 344 : 352;

              return (
                <g key={idx}>
                  <rect
                    x="58"
                    y={y}
                    width="304"
                    height="26"
                    rx="4"
                    fill="var(--ink)"
                    fillOpacity={
                      isFeatures && filled ? 0.045 : filled ? 0.015 : 0
                    }
                    stroke={rowStroke}
                    strokeOpacity={rowOpacity}
                    strokeWidth={1}
                    strokeDasharray={filled ? undefined : "3 3"}
                    vectorEffect="non-scaling-stroke"
                    style={TRANSITION_STYLE}
                  />
                  <text
                    x="68"
                    y={y + 16.5}
                    fontSize="9.5"
                    fontFamily="var(--font-mono)"
                    fill={isFeatures && filled ? "var(--ink)" : "var(--muted)"}
                    fillOpacity={filled ? (isFeatures ? 1 : 0.85) : 0.4}
                    style={TRANSITION_STYLE}
                  >
                    › 0{idx + 1}
                  </text>
                  <line
                    x1="102"
                    y1={y + 13}
                    x2={lineEndX}
                    y2={y + 13}
                    stroke={filled ? "var(--ink)" : "var(--line)"}
                    strokeOpacity={filled ? (isFeatures ? 0.9 : 0.45) : 0.7}
                    strokeWidth={1}
                    strokeDasharray={filled ? undefined : "2.5 2.5"}
                    vectorEffect="non-scaling-stroke"
                    style={TRANSITION_STYLE}
                  />
                  <line
                    x1="316"
                    y1={y + 13}
                    x2={tagEndX}
                    y2={y + 13}
                    stroke={rowStroke}
                    strokeOpacity={filled ? (isFeatures ? 0.6 : 0.3) : 0.45}
                    strokeWidth={1}
                    strokeDasharray={filled ? undefined : "2.5 2.5"}
                    vectorEffect="non-scaling-stroke"
                    style={TRANSITION_STYLE}
                  />
                </g>
              );
            })}
          </g>
        </g>
      )}

      {/* ===================================================================== */}
      {/* 场景 4: 还不确定 (general)                                             */}
      {/* ===================================================================== */}
      {scenarioId === "general" && (
        <g>
          {/* 干净的虚线草图外框 + 极淡中心十字参考线 (appearance -> shell) */}
          <g {...regionHandlers("shell")}>
            <rect
              x="44"
              y="34"
              width="332"
              height="198"
              rx="10"
              fill="var(--surface)"
              stroke={strokeColor(isShell)}
              strokeOpacity={isShell ? 1 : 0.55}
              strokeWidth={1}
              strokeDasharray={isShell ? undefined : "5 4"}
              vectorEffect="non-scaling-stroke"
              style={TRANSITION_STYLE}
            />
            {isShell && (
              <rect
                x="44"
                y="34"
                width="332"
                height="198"
                rx="10"
                fill="var(--ink)"
                fillOpacity={0.035}
                pointerEvents="none"
              />
            )}
            {/* 极淡中心十字参考线 */}
            <line
              x1="210"
              y1="38"
              x2="210"
              y2="228"
              stroke={isShell ? "var(--muted)" : "var(--line)"}
              strokeOpacity={isShell ? 0.35 : 0.9}
              strokeWidth={1}
              strokeDasharray="2 4"
              vectorEffect="non-scaling-stroke"
              pointerEvents="none"
            />
            <line
              x1="48"
              y1="146"
              x2="372"
              y2="146"
              stroke={isShell ? "var(--muted)" : "var(--line)"}
              strokeOpacity={isShell ? 0.35 : 0.9}
              strokeWidth={1}
              strokeDasharray="2 4"
              vectorEffect="non-scaling-stroke"
              pointerEvents="none"
            />
            <path
              d="M206 146 H214 M210 142 V150"
              stroke={isShell ? "var(--ink)" : "var(--muted)"}
              strokeOpacity={isShell ? 0.6 : 0.3}
              strokeWidth={1}
              vectorEffect="non-scaling-stroke"
              pointerEvents="none"
            />
          </g>

          {/* 顶部草图标题条 (identity) */}
          <g {...regionHandlers("identity")}>
            <rect
              x="104"
              y="46"
              width="212"
              height="24"
              rx="5"
              fill="var(--ink)"
              fillOpacity={highlightFillOpacity(isIdentity, 0)}
              stroke={strokeColor(isIdentity)}
              strokeOpacity={isIdentity ? 1 : 0.45}
              strokeWidth={1}
              strokeDasharray={isIdentity ? undefined : "3 3"}
              vectorEffect="non-scaling-stroke"
              style={TRANSITION_STYLE}
            />
            <g clipPath="url(#bp-general-title-clip)">
              <text
                x="210"
                y="61.5"
                textAnchor="middle"
                fontSize="10.5"
                fontWeight={isIdentity ? 600 : 400}
                fill={isIdentity ? "var(--ink)" : "var(--muted)"}
                fillOpacity={isIdentity ? 1 : hasProjectName ? 0.9 : 0.5}
                style={TRANSITION_STYLE}
              >
                {preview.title}
              </text>
            </g>
          </g>

          {/* 居中轻量化用户与场景槽 (context) */}
          <g {...regionHandlers("context")}>
            <rect
              x="128"
              y="80"
              width="164"
              height="20"
              rx="10"
              fill="var(--ink)"
              fillOpacity={highlightFillOpacity(isContext, 0)}
              stroke={strokeColor(isContext)}
              strokeOpacity={isContext ? 1 : 0.4}
              strokeWidth={1}
              strokeDasharray={isContext ? undefined : "3 3"}
              vectorEffect="non-scaling-stroke"
              style={TRANSITION_STYLE}
            />
            <circle
              cx="144"
              cy="90"
              r="3.5"
              fill="none"
              stroke={strokeColor(isContext)}
              strokeOpacity={isContext ? 1 : 0.6}
              strokeWidth={1}
              vectorEffect="non-scaling-stroke"
              style={TRANSITION_STYLE}
            />
            <line
              x1="154"
              y1="90"
              x2="274"
              y2="90"
              stroke={strokeColor(isContext)}
              strokeOpacity={isContext ? 0.9 : 0.4}
              strokeWidth={1}
              vectorEffect="non-scaling-stroke"
              style={TRANSITION_STYLE}
            />
          </g>

          {/* 中间 3 块简洁几何功能块 (features) */}
          <g {...regionHandlers("features")}>
            <rect
              x="74"
              y="114"
              width="272"
              height="98"
              rx="6"
              fill="transparent"
            />
            {[0, 1, 2].map((idx) => {
              const filled = idx < filledFeatures;
              const x = 74 + idx * 100;
              const blockStroke = isFeatures
                ? "var(--ink)"
                : filled
                  ? "var(--muted)"
                  : "var(--line)";
              const blockOpacity = isFeatures
                ? filled
                  ? 1
                  : 0.45
                : filled
                  ? 0.62
                  : 0.95;

              return (
                <g key={idx}>
                  <rect
                    x={x}
                    y="114"
                    width="72"
                    height="98"
                    rx="6"
                    fill="var(--ink)"
                    fillOpacity={isFeatures && filled ? 0.045 : 0}
                    stroke={blockStroke}
                    strokeOpacity={blockOpacity}
                    strokeWidth={1}
                    strokeDasharray={filled ? undefined : "3 3"}
                    vectorEffect="non-scaling-stroke"
                    style={TRANSITION_STYLE}
                  />
                  {/* 几何标志：圆 / 方 / 菱 */}
                  {idx === 0 && (
                    <circle
                      cx={x + 36}
                      cy="144"
                      r="9"
                      fill="none"
                      stroke={blockStroke}
                      strokeOpacity={filled ? (isFeatures ? 1 : 0.7) : 0.45}
                      strokeWidth={1}
                      strokeDasharray={filled ? undefined : "2.5 2.5"}
                      vectorEffect="non-scaling-stroke"
                      style={TRANSITION_STYLE}
                    />
                  )}
                  {idx === 1 && (
                    <rect
                      x={x + 27}
                      y="135"
                      width="18"
                      height="18"
                      rx="3"
                      fill="none"
                      stroke={blockStroke}
                      strokeOpacity={filled ? (isFeatures ? 1 : 0.7) : 0.45}
                      strokeWidth={1}
                      strokeDasharray={filled ? undefined : "2.5 2.5"}
                      vectorEffect="non-scaling-stroke"
                      style={TRANSITION_STYLE}
                    />
                  )}
                  {idx === 2 && (
                    <polygon
                      points={`${x + 36},134 ${x + 46},144 ${x + 36},154 ${x + 26},144`}
                      fill="none"
                      stroke={blockStroke}
                      strokeOpacity={filled ? (isFeatures ? 1 : 0.7) : 0.45}
                      strokeWidth={1}
                      strokeDasharray={filled ? undefined : "2.5 2.5"}
                      vectorEffect="non-scaling-stroke"
                      style={TRANSITION_STYLE}
                    />
                  )}
                  <line
                    x1={x + 16}
                    y1="176"
                    x2={x + 56}
                    y2="176"
                    stroke={blockStroke}
                    strokeOpacity={filled ? (isFeatures ? 0.9 : 0.55) : 0.4}
                    strokeWidth={1}
                    strokeDasharray={filled ? undefined : "2.5 2.5"}
                    vectorEffect="non-scaling-stroke"
                    style={TRANSITION_STYLE}
                  />
                  <line
                    x1={x + 21}
                    y1="188"
                    x2={x + 51}
                    y2="188"
                    stroke={blockStroke}
                    strokeOpacity={filled ? (isFeatures ? 0.6 : 0.32) : 0.35}
                    strokeWidth={1}
                    strokeDasharray={filled ? undefined : "2.5 2.5"}
                    vectorEffect="non-scaling-stroke"
                    style={TRANSITION_STYLE}
                  />
                </g>
              );
            })}
          </g>
        </g>
      )}

      {/* ===================================================================== */}
      {/* 底部验收状态条（带 ✓） (acceptance)                                    */}
      {/* ===================================================================== */}
      <g {...regionHandlers("acceptance")}>
        <rect
          x="44"
          y="248"
          width="332"
          height="22"
          rx="6"
          fill="var(--ink)"
          fillOpacity={highlightFillOpacity(isAcceptance, 0)}
          stroke={isAcceptance ? "var(--ink)" : "var(--line)"}
          strokeOpacity={isAcceptance ? 1 : 0.95}
          strokeWidth={1}
          strokeDasharray={isAcceptance ? undefined : "3 3"}
          vectorEffect="non-scaling-stroke"
          style={TRANSITION_STYLE}
        />
        <circle
          cx="60"
          cy="259"
          r="5"
          fill="none"
          stroke={isAcceptance ? "var(--ink)" : "var(--muted)"}
          strokeOpacity={isAcceptance ? 1 : 0.5}
          strokeWidth={1}
          vectorEffect="non-scaling-stroke"
          style={TRANSITION_STYLE}
        />
        <polyline
          points="57.4,259 59.3,260.9 62.6,257.3"
          fill="none"
          stroke={isAcceptance ? "var(--ink)" : "var(--muted)"}
          strokeOpacity={isAcceptance ? 1 : 0.65}
          strokeWidth={1.15}
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
          style={TRANSITION_STYLE}
        />
        <line
          x1="74"
          y1="259"
          x2="298"
          y2="259"
          stroke={isAcceptance ? "var(--ink)" : "var(--muted)"}
          strokeOpacity={isAcceptance ? 0.85 : 0.3}
          strokeWidth={1}
          vectorEffect="non-scaling-stroke"
          style={TRANSITION_STYLE}
        />
        <text
          x="362"
          y="262"
          textAnchor="end"
          fontSize="9"
          fontFamily="var(--font-mono)"
          fill={isAcceptance ? "var(--ink)" : "var(--muted)"}
          fillOpacity={isAcceptance ? 1 : 0.65}
          style={TRANSITION_STYLE}
        >
          验收标准
        </text>
      </g>
    </svg>
  );
}

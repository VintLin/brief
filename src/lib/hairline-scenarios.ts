import type { BlueprintRegion, ScenarioId } from "../types/brief";

export function formatBlueprintPreview(
  projectName: string,
  scenarioId: ScenarioId
): { title: string; command: string } {
  const trimmed = projectName.trim();
  const cmdMatch = trimmed.match(/命令名[:：]\s*([a-zA-Z0-9_-]+)/i);
  const cleanTitle = trimmed.replace(/\s*[/|｜]\s*命令名[:：].*$/i, "").trim();

  const truncate = (text: string, max: number) =>
    text.length > max ? `${text.slice(0, max - 1)}…` : text;

  const fallbackTitle =
    scenarioId === "web"
      ? "web-app"
      : scenarioId === "desktop"
        ? "桌面应用"
        : scenarioId === "cli"
          ? "cli-tool"
          : "未定型原型";

  const title = cleanTitle ? truncate(cleanTitle, 14) : fallbackTitle;
  const command = cmdMatch
    ? truncate(cmdMatch[1], 16)
    : cleanTitle
      ? truncate(cleanTitle, 14)
      : "mytool";

  return { title, command };
}

export function getRegionMeta(
  region: BlueprintRegion | null,
  scenarioId: ScenarioId,
  filledFeatures: number
): { tag: string; hint: string } {
  switch (region) {
    case "identity":
      return {
        tag: "顶栏与定位",
        hint: scenarioId === "web" ? "浏览器网址栏与项目定位" : "顶部标题栏与项目定位"
      };
    case "context":
      return {
        tag: "用户与痛点",
        hint: scenarioId === "cli" ? "终端 $ prompt 入口与使用场景" : "左侧导航入口与使用痛点"
      };
    case "features":
      return {
        tag: `核心功能 · ${filledFeatures}/3`,
        hint: scenarioId === "cli" ? "3 行子命令输出" : "主画布核心功能模块"
      };
    case "guardrail":
      return {
        tag: "范围边界",
        hint: "外围虚线护栏（第一版不做）"
      };
    case "shell":
      return {
        tag: "视觉壳层",
        hint: "整体应用窗口外框与质感"
      };
    case "acceptance":
      return {
        tag: "验收闭环",
        hint: "底部验收状态条"
      };
    case "morphology":
    default: {
      const morphologyMap: Record<ScenarioId, { tag: string; hint: string }> = {
        web: {
          tag: "网页应用",
          hint: "经典浏览器窗口与 3 卡片网格"
        },
        desktop: {
          tag: "桌面软件",
          hint: "三栏桌面窗口与本地离线存储"
        },
        cli: {
          tag: "命令行工具",
          hint: "终端命令行与子命令输出"
        },
        general: {
          tag: "还不确定",
          hint: "极简虚线草图画布"
        }
      };
      return morphologyMap[scenarioId];
    }
  }
}

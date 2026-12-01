import * as React from "react";
import {
  IconBarbellFilled,
  IconHomeFilled,
  IconTrophyFilled,
  IconUserFilled,
} from "@tabler/icons-react";

import {
  mergeSectionMetricCssVars,
  SectionMetricCard,
} from "./section-metric-card";
import type { DashboardStats, MonthlyChange } from "../types";

/** Real month-over-month trend for a KPI, or nothing when the API sent none. */
function monthlyTrend(change: MonthlyChange | undefined): {
  percentChange?: number;
  isPositive?: boolean;
  comparisonText: string;
} {
  if (!change) return { comparisonText: "" };
  const text = `${change.thisMonth.toLocaleString()} new this month`;
  if (change.changePercent === null) {
    return { comparisonText: `${text} (none last month)` };
  }
  return {
    percentChange: Math.round(change.changePercent),
    isPositive: change.changePercent >= 0,
    comparisonText: `${text} vs last month`,
  };
}

type MetricCardTheme = {
  icon: React.ReactNode;
  iconBgVar: string;
  iconColorVar: string;
  title: string;
  value: string;
  percentChange?: number;
  isPositive?: boolean;
  comparisonText: string;
  valueColorVar: string;
  hoverShadowClass: string;
  cssVars: React.CSSProperties;
  href: string;
};

export function SectionCards({ stats }: { stats?: DashboardStats }) {
  const baseVars = {
    "--success-500": "#22c55e",
    "--error-400": "#dc5959",
    "--grey-800": "#3c3c3c",
    "--grey-500": "#959595",
  } as Record<string, string>;

  const cardThemes: MetricCardTheme[] = [
    {
      title: "Total Gyms",
      value: stats ? String(stats.totalGyms) : "0",
      ...monthlyTrend(stats?.monthlyChange?.totalGyms),
      icon: <IconHomeFilled className="size-6" />,
      iconBgVar: "var(--primary-50)",
      iconColorVar: "var(--primary-500)",
      valueColorVar: "var(--primary-500)",
      hoverShadowClass: "hover:shadow-[0_14px_30px_-20px_rgba(255,91,4,0.28)]",
      cssVars: mergeSectionMetricCssVars({
        ...baseVars,
        "--primary-50": "#ffefe6",
        "--primary-500": "#ff5b04",
      }),
      href: "/dashboard/gyms",
    },
    {
      title: "Total Members",
      value: stats ? stats.totalMembers.toLocaleString() : "0",
      ...monthlyTrend(stats?.monthlyChange?.totalMembers),
      icon: <IconUserFilled className="size-6" />,
      iconBgVar: "var(--purple-50)",
      iconColorVar: "var(--purple-500)",
      valueColorVar: "var(--purple-500)",
      hoverShadowClass:
        "hover:shadow-[0_14px_30px_-20px_rgba(126,82,255,0.26)]",
      cssVars: mergeSectionMetricCssVars({
        ...baseVars,
        "--purple-50": "#f2eeff",
        "--purple-500": "#7e52ff",
      }),
      href: "/dashboard/members",
    },
    {
      title: "Total Trainers",
      value: stats ? String(stats.totalTrainers) : "0",
      ...monthlyTrend(stats?.monthlyChange?.totalTrainers),
      icon: <IconBarbellFilled className="size-6" />,
      iconBgVar: "var(--blue-50)",
      iconColorVar: "var(--blue-500)",
      valueColorVar: "var(--blue-500)",
      hoverShadowClass: "hover:shadow-[0_14px_30px_-20px_rgba(67,66,255,0.26)]",
      cssVars: mergeSectionMetricCssVars({
        ...baseVars,
        "--blue-50": "#ececff",
        "--blue-500": "#4342ff",
      }),
      href: "/dashboard/trainers",
    },
    {
      title: "Active Challenges",
      value: stats ? String(stats.activeChallengesCount) : "0",
      comparisonText: "currently active",
      icon: <IconTrophyFilled className="size-6" />,
      iconBgVar: "var(--error-50)",
      iconColorVar: "var(--error-500)",
      valueColorVar: "var(--error-500)",
      hoverShadowClass: "hover:shadow-[0_14px_30px_-20px_rgba(211,47,47,0.22)]",
      cssVars: mergeSectionMetricCssVars({
        ...baseVars,
        "--error-50": "#fbeaea",
        "--error-500": "#d32f2f",
      }),
      href: "/dashboard/challenges",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 px-4 lg:px-6 @xl/main:grid-cols-2 @5xl/main:grid-cols-4">
      {cardThemes.map((card) => (
        <SectionMetricCard
          key={card.title}
          title={card.title}
          value={card.value}
          icon={card.icon}
          iconBgVar={card.iconBgVar}
          iconColorVar={card.iconColorVar}
          percentChange={card.percentChange}
          isPositive={card.isPositive}
          comparisonText={card.comparisonText}
          hoverShadowClass={card.hoverShadowClass}
          style={card.cssVars}
          href={card.href}
        />
      ))}
    </div>
  );
}

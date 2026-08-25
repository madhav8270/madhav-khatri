export function getScoreColor(score: number): {
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
  ringColor: string;
  barColor: string;
  label: string;
  textColor: string;
} {
  if (score >= 80) {
    return {
      badgeBg: 'bg-[#22C55E]/10 text-[#22C55E] border-[#22C55E]/30',
      badgeText: 'text-[#22C55E]',
      badgeBorder: 'border-[#22C55E]/40',
      ringColor: 'stroke-[#22C55E]',
      barColor: 'bg-[#22C55E]',
      label: 'High Match',
      textColor: 'text-[#22C55E]',
    };
  } else if (score >= 50) {
    return {
      badgeBg: 'bg-[#EAB308]/10 text-[#EAB308] border-[#EAB308]/30',
      badgeText: 'text-[#EAB308]',
      badgeBorder: 'border-[#EAB308]/40',
      ringColor: 'stroke-[#EAB308]',
      barColor: 'bg-[#EAB308]',
      label: 'Medium Match',
      textColor: 'text-[#EAB308]',
    };
  } else {
    return {
      badgeBg: 'bg-[#EF4444]/10 text-[#EF4444] border-[#EF4444]/30',
      badgeText: 'text-[#EF4444]',
      badgeBorder: 'border-[#EF4444]/40',
      ringColor: 'stroke-[#EF4444]',
      barColor: 'bg-[#EF4444]',
      label: 'Low Match',
      textColor: 'text-[#EF4444]',
    };
  }
}

export function formatSalary(min?: number, max?: number, fallback?: string): string {
  if (fallback) return fallback;
  if (min && max) {
    return `$${(min / 1000).toFixed(0)}k - $${(max / 1000).toFixed(0)}k`;
  }
  if (min) return `$${(min / 1000).toFixed(0)}k+`;
  return 'Competitive';
}

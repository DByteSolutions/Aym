import {
  BookOpen,
  Users,
  IndianRupee,
  GraduationCap,
  TrendingUp,
  CalendarCheck,
  Gift,
  ArrowUpRight,
  ArrowDownRight,
  ClipboardCheck,
  RotateCcw,
} from "lucide-react";
import type { DashboardStat } from "@/app/types/admin";
import styles from "./StatCard.module.css";

const iconMap = {
  courses: BookOpen,
  students: Users,
  earnings: IndianRupee,
  instructors: GraduationCap,
  completion: TrendingUp,
  batches: CalendarCheck,
  free: Gift,
  underReview: ClipboardCheck,
  revisionRequired: RotateCcw,
};

export default function StatCard({ stat, onClick }: { stat: DashboardStat; onClick?: () => void }) {
  const Icon = iconMap[stat.icon];

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (onClick && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      onClick();
    }
  };

  return (
    <div className={styles.card} onClick={onClick} onKeyDown={handleKeyDown} role={onClick ? "button" : undefined} tabIndex={onClick ? 0 : undefined}>
      <div className={styles.iconWrap}>
        <Icon size={18} />
      </div>
      <div className={styles.content}>
        <span className={styles.label}>{stat.label}</span>
        <span className={styles.value}>{stat.value}</span>
        {stat.trend && (
          <span
            className={`${styles.trend} ${
              stat.trend.direction === "up" ? styles.trendUp : styles.trendDown
            }`}
          >
            {stat.trend.direction === "up" ? (
              <ArrowUpRight size={13} />
            ) : (
              <ArrowDownRight size={13} />
            )}
            {stat.trend.value}%
          </span>
        )}
      </div>
    </div>
  );
}
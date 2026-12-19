import { useEffect, useRef } from "react";
import Chart from 'chart.js/auto';
import { currency } from "../usecases/currency";
import { resolveTag } from "../usecases/resolve-tag";
import type { Category, Transaction } from "../models/transaction";
import "./SubChart.css";
import { getTransactionDirection } from "../usecases/get-transaction-direction";
import { getChartTheme, chartPalette } from "../usecases/chart-theme";
import { useTheme } from "../theme";
import type { CategorySetting } from "../models/settings";
import { useLanguage } from "../i18n";

interface SubChartProps {
  transactions: Transaction[];
  category: Category;
  categories?: readonly CategorySetting[];
  onClose: () => void;
}

export function SubChart({ transactions, category, categories = [], onClose }: SubChartProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { theme } = useTheme();
  const { t } = useLanguage();

  useEffect(() => {
    let cleanup: () => void = () => undefined;
    const frame = window.requestAnimationFrame(() => {
    const list = transactions.filter(
      t => t.category === category && getTransactionDirection(t) === "debit"
    );

    // Group by tag (or label if no tag)
    const groups = new Map<string, number>();
    list.forEach(t => {
      const key = resolveTag(t.tag, t.bankLabel);
      groups.set(key, (groups.get(key) || 0) + Math.abs(t.amount));
    });

    if (groups.size === 0) {
      return;
    }
    const chartTheme = getChartTheme();
    const categoryColor = categories.find(setting => setting.value === category)?.color;

    const chart = new Chart(canvasRef.current!, {
      type: "doughnut",
      data: {
        labels: [...groups.keys()],
        datasets: [{
          data: [...groups.values()],
          backgroundColor: chartPalette(chartTheme, categoryColor),
          borderWidth: 1,
          borderColor: chartTheme.border
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        color: chartTheme.text,
        plugins: {
          legend: { position: "right", labels: { color: chartTheme.text } },
          title: {
            display: true,
            text: category,
            font: { size: 14 },
            color: chartTheme.text,
          },
          tooltip: {
            backgroundColor: chartTheme.surface,
            titleColor: chartTheme.text,
            bodyColor: chartTheme.text,
            borderColor: chartTheme.border,
            borderWidth: 1,
            callbacks: {
              label: c => {
                const total = [...groups.values()].reduce((a, b) => a + b, 0);
                const value = Number(c.raw);
                return ` ${c.label}: ${currency(value)} — ${(value / total * 100 || 0).toFixed(1)}%`;
              }
            }
          }
        }
      }
    });
    cleanup = () => chart.destroy();
    });

    return () => { window.cancelAnimationFrame(frame); cleanup(); };
  }, [categories, category, theme, transactions]);

  const categoryTotal = transactions
    .filter(t => t.category === category && getTransactionDirection(t) === "debit")
    .reduce((sum, t) => sum + Math.abs(t.amount), 0);

  return (
    <div className="subchart-container">
      <div className="subchart-header">
        <span className="subchart-total">{t.charts.total}: {currency(categoryTotal)}</span>
        <button className="subchart-close" onClick={onClose} title={t.actions.close} aria-label={t.actions.close}>×</button>
      </div>
      <div className="chart-wrap subchart">
        <canvas ref={canvasRef} />
      </div>
    </div>
  );
}

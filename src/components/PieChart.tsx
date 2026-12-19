import { useEffect, useRef } from "react";
import Chart from "chart.js/auto";
import { currency } from "../usecases/currency";
import { resolveCategory } from "../usecases/resolve-category";
import type { Category, Transaction } from "../models/transaction";
import type { CategorySetting } from "../models/settings";
import "./PieChart.css";
import { getTransactionDirection } from "../usecases/get-transaction-direction";
import { getChartTheme } from "../usecases/chart-theme";
import { useTheme } from "../theme";

export function PieChart({
  transactions,
  onSliceClick,
  categories,
}: {
  transactions: Transaction[];
  onSliceClick?: (category: Category) => void;
  categories: CategorySetting[];
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { theme } = useTheme();

  useEffect(() => {
    let cleanup: () => void = () => undefined;
    const frame = window.requestAnimationFrame(() => {
    const list = transactions.filter(transaction => getTransactionDirection(transaction) === "debit");
    const groups = new Map<string, number>();

    list.forEach((t) => {
      const category = resolveCategory(t.category, t.kind);
      groups.set(category, (groups.get(category) ?? 0) + Math.abs(t.amount));
    });

    const labels = [...groups.keys()];
    const displayLabels = labels.map(label => categories.find(category => category.value === label)?.label ?? label);
    const values = [...groups.values()];
    const chartTheme = getChartTheme();

    const chart = new Chart(canvasRef.current!, {
      type: "doughnut",
      data: {
        labels: displayLabels,
        datasets: [{
          data: values,
          backgroundColor: labels.map(label => categories.find(category => category.value === label)?.color ?? "#9ba4b5"),
          borderWidth: 1,
          borderColor: chartTheme.border,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        color: chartTheme.text,
        onClick: (_, active) => {
          if (active.length) {
            const label = labels[active[0].index];
            if (label) onSliceClick?.(label);
          }
        },
        plugins: {
          legend: { position: "right", labels: { color: chartTheme.text } },
          tooltip: {
            backgroundColor: chartTheme.surface,
            titleColor: chartTheme.text,
            bodyColor: chartTheme.text,
            borderColor: chartTheme.border,
            borderWidth: 1,
            callbacks: {
              label: (context) => {
                const total = values.reduce((a, b) => a + b, 0);
                const value = Number(context.raw);
                const percentage = total ? (value / total) * 100 : 0;

                return ` ${context.label}: ${currency(value)} — ${percentage.toFixed(1)}%`;
              },
            },
          },
        },
      },
    });
    cleanup = () => chart.destroy();
    });

    return () => {
      window.cancelAnimationFrame(frame);
      cleanup();
    };
  }, [categories, onSliceClick, theme, transactions]);

  return (
    <div className="chart-wrap">
      <canvas ref={canvasRef} />
    </div>
  );
}
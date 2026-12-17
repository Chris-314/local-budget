import { useEffect, useRef } from "react";
import Chart from 'chart.js/auto';
import { euro } from "../main";
import type { Transaction } from "../store/types";

export function PieChart({ transactions, onSliceClick }: { transactions: Transaction[]; onSliceClick?: (category: string) => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const list = transactions.filter(t => t.kind === "expense" || t.kind === "exceptional");
    const groups = new Map<string, number>();
    list.forEach(t => groups.set(t.category, (groups.get(t.category) || 0) + t.amount));
    const chart = new Chart(canvasRef.current!, {
      type: "doughnut",
      data: {
        labels: [...groups.keys()],
        datasets: [{
          data: [...groups.values()],
          backgroundColor: ["#3867f5", "#12a87b", "#ed8b35", "#d85891", "#7d62d9", "#29a7b9", "#e2b72b", "#9ba4b5"],
          borderWidth: 2, borderColor: "#fff"
        }]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        onClick: (_, active) => {
          if (active?.length) {
            const index = active[0].index;
            const label = String(chart.data.labels?.[index]);
            onSliceClick?.(label);
          }
        },
        plugins: {
          legend: { position: "right" }, tooltip: {
            callbacks: {
              label: c => {
                const total = [...groups.values()].reduce((a, b) => a + b, 0);
                const value = Number(c.raw);
                return ` ${c.label}: ${euro(value)} — ${(value / total * 100 || 0).toFixed(1)}%`;
              }
            }
          }
        }
      }
    });
    return () => { chart.destroy(); };
  }, [transactions, onSliceClick]);
  return <div className="chart-wrap"><canvas ref={canvasRef} /></div>;
}

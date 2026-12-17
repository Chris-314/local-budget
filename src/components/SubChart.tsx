import { useEffect, useRef } from "react";
import Chart from 'chart.js/auto';
import { euro } from "../main";
import type { Transaction } from "../store/types";

interface SubChartProps {
  transactions: Transaction[];
  category: string;
  onClose: () => void;
}

export function SubChart({ transactions, category, onClose }: SubChartProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const list = transactions.filter(
      t => t.category === category && (t.kind === "expense" || t.kind === "exceptional")
    );

    // Group by tag (or label if no tag)
    const groups = new Map<string, number>();
    list.forEach(t => {
      const key = t.tag || t.label;
      groups.set(key, (groups.get(key) || 0) + t.amount);
    });

    if (groups.size === 0) {
      return;
    }

    const chart = new Chart(canvasRef.current!, {
      type: "doughnut",
      data: {
        labels: [...groups.keys()],
        datasets: [{
          data: [...groups.values()],
          backgroundColor: [
            "#5b8def", "#2ecc71", "#f39c12", "#e74c3c", "#9b59b6",
            "#1abc9c", "#34495e", "#e67e22", "#3498db", "#95a5a6"
          ],
          borderWidth: 2,
          borderColor: "#fff"
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: "right" },
          title: {
            display: true,
            text: category,
            font: { size: 14 }
          },
          tooltip: {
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
  }, [transactions, category]);

  const categoryTotal = transactions
    .filter(t => t.category === category && (t.kind === "expense" || t.kind === "exceptional"))
    .reduce((sum, t) => sum + t.amount, 0);

  return (
    <div className="subchart-container">
      <div className="subchart-header">
        <span className="subchart-total">Total: {euro(categoryTotal)}</span>
        <button className="subchart-close" onClick={onClose} title="Fermer">×</button>
      </div>
      <div className="chart-wrap subchart">
        <canvas ref={canvasRef} />
      </div>
    </div>
  );
}

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

import { Bar } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

function AnalyticsChart({ analytics }) {

  const isDarkMode =
    document.documentElement.classList.contains("dark");

  const textColor = isDarkMode ? "#ffffff" : "#374151";
  const gridColor = isDarkMode ? "#4b5563" : "#e5e7eb";

  const data = {
    labels: [
      "Resume",
      "Job Match",
      "Coding",
      "Interview",
      "Roadmap",
    ],

    datasets: [
      {
        label: "Progress",

        data: [
          analytics.resume_score,
          analytics.job_match,
          analytics.coding_completed,
          analytics.interview_prepared,
          analytics.roadmap_progress,
        ],

        backgroundColor: [
          "#3b82f6",
          "#22c55e",
          "#f59e0b",
          "#a855f7",
          "#ef4444",
        ],

        borderWidth: 1,
      },
    ],
  };

  const options = {
    responsive: true,

    scales: {
      x: {
        ticks: {
          color: textColor,
        },

        grid: {
          color: gridColor,
        },
      },

      y: {
        beginAtZero: true,

        ticks: {
          color: textColor,
        },

        grid: {
          color: gridColor,
        },
      },
    },

    plugins: {
      legend: {
        position: "top",

        labels: {
          color: textColor,
        },
      },

      title: {
        display: false,
      },

      tooltip: {
        titleColor: "#ffffff",
        bodyColor: "#ffffff",
      },
    },
  };

  return (
    <div className="w-full">
      <Bar data={data} options={options} />
    </div>
  );
}

export default AnalyticsChart;
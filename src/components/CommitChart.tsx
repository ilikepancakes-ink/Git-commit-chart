'use client';

import { useRef } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

interface CommitData {
  author: string;
  commits: number;
  percentage: number;
}

interface CommitChartProps {
  data: CommitData[];
}

export default function CommitChart({ data }: CommitChartProps) {
  const chartRef = useRef<ChartJS<'bar'>>(null);

  // Generate colors for the charts
  const generateColors = (count: number) => {
    const colors = [
      '#3B82F6', // blue-500
      '#10B981', // emerald-500
      '#F59E0B', // amber-500
      '#EF4444', // red-500
      '#8B5CF6', // violet-500
      '#06B6D4', // cyan-500
      '#F97316', // orange-500
      '#84CC16', // lime-500
      '#EC4899', // pink-500
      '#6366F1', // indigo-500
    ];
    
    const result = [];
    for (let i = 0; i < count; i++) {
      result.push(colors[i % colors.length]);
    }
    return result;
  };

  const colors = generateColors(data.length);

  const barChartData = {
    labels: data.map(item => item.author),
    datasets: [
      {
        label: 'Commits',
        data: data.map(item => item.commits),
        backgroundColor: colors.map(color => color + '80'), // Add transparency
        borderColor: colors,
        borderWidth: 2,
        borderRadius: 8,
        borderSkipped: false,
      },
    ],
  };

  const doughnutChartData = {
    labels: data.map(item => `${item.author} (${item.percentage.toFixed(1)}%)`),
    datasets: [
      {
        data: data.map(item => item.commits),
        backgroundColor: colors,
        borderColor: '#1F2937', // gray-800
        borderWidth: 3,
        hoverBorderWidth: 4,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: {
          color: '#E5E7EB', // gray-200
          font: {
            size: 12,
          },
        },
      },
      tooltip: {
        backgroundColor: '#1F2937', // gray-800
        titleColor: '#F9FAFB', // gray-50
        bodyColor: '#E5E7EB', // gray-200
        borderColor: '#374151', // gray-700
        borderWidth: 1,
      },
    },
    scales: {
      x: {
        ticks: {
          color: '#9CA3AF', // gray-400
          maxRotation: 45,
          minRotation: 0,
        },
        grid: {
          color: '#374151', // gray-700
        },
      },
      y: {
        ticks: {
          color: '#9CA3AF', // gray-400
        },
        grid: {
          color: '#374151', // gray-700
        },
      },
    },
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'right' as const,
        labels: {
          color: '#E5E7EB', // gray-200
          font: {
            size: 12,
          },
          usePointStyle: true,
          pointStyle: 'circle',
          padding: 20,
        },
      },
      tooltip: {
        backgroundColor: '#1F2937', // gray-800
        titleColor: '#F9FAFB', // gray-50
        bodyColor: '#E5E7EB', // gray-200
        borderColor: '#374151', // gray-700
        borderWidth: 1,
        callbacks: {
          label: function(context: { label: string; parsed: number }) {
            const percentage = ((context.parsed / data.reduce((sum, item) => sum + item.commits, 0)) * 100).toFixed(1);
            return `${context.label.split(' (')[0]}: ${context.parsed} commits (${percentage}%)`;
          }
        }
      },
    },
  };

  return (
    <div className="space-y-8">
      {/* Statistics Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-gray-700/50 rounded-xl p-6 text-center">
          <div className="text-3xl font-bold text-blue-400 mb-2">
            {data.reduce((sum, item) => sum + item.commits, 0)}
          </div>
          <div className="text-gray-300">Total Commits</div>
        </div>
        <div className="bg-gray-700/50 rounded-xl p-6 text-center">
          <div className="text-3xl font-bold text-green-400 mb-2">
            {data.length}
          </div>
          <div className="text-gray-300">Contributors</div>
        </div>
        <div className="bg-gray-700/50 rounded-xl p-6 text-center">
          <div className="text-3xl font-bold text-purple-400 mb-2">
            {data[0]?.author || 'N/A'}
          </div>
          <div className="text-gray-300">Top Contributor</div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Bar Chart */}
        <div className="bg-gray-700/30 rounded-xl p-6">
          <h3 className="text-xl font-semibold text-white mb-4">Commits by Author</h3>
          <div className="h-80">
            <Bar ref={chartRef} data={barChartData} options={chartOptions} />
          </div>
        </div>

        {/* Doughnut Chart */}
        <div className="bg-gray-700/30 rounded-xl p-6">
          <h3 className="text-xl font-semibold text-white mb-4">Contribution Distribution</h3>
          <div className="h-80">
            <Doughnut data={doughnutChartData} options={doughnutOptions} />
          </div>
        </div>
      </div>

      {/* Detailed Table */}
      <div className="bg-gray-700/30 rounded-xl p-6">
        <h3 className="text-xl font-semibold text-white mb-4">Detailed Statistics</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-gray-600">
                <th className="pb-3 text-gray-300 font-medium">Rank</th>
                <th className="pb-3 text-gray-300 font-medium">Author</th>
                <th className="pb-3 text-gray-300 font-medium">Commits</th>
                <th className="pb-3 text-gray-300 font-medium">Percentage</th>
                <th className="pb-3 text-gray-300 font-medium">Progress</th>
              </tr>
            </thead>
            <tbody>
              {data.map((item, index) => (
                <tr key={item.author} className="border-b border-gray-700/50">
                  <td className="py-3 text-gray-300">#{index + 1}</td>
                  <td className="py-3 text-white font-medium">{item.author}</td>
                  <td className="py-3 text-gray-300">{item.commits}</td>
                  <td className="py-3 text-gray-300">{item.percentage.toFixed(1)}%</td>
                  <td className="py-3">
                    <div className="w-full bg-gray-600 rounded-full h-2">
                      <div
                        className="h-2 rounded-full transition-all duration-500"
                        style={{
                          width: `${item.percentage}%`,
                          backgroundColor: colors[index],
                        }}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

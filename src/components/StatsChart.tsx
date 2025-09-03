'use client'

import { useEffect, useState, useCallback } from 'react'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js'
import { Bar } from 'react-chartjs-2'

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
)

interface StatsData {
  currentMonth: {
    month: string
    count: number
  }
  previousMonth: {
    month: string
    count: number
  }
}

interface StatsChartProps {
  selectedMonth: string
}

export default function StatsChart({ selectedMonth }: StatsChartProps) {
  const [stats, setStats] = useState<StatsData | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const fetchStats = useCallback(async () => {
    setIsLoading(true)
    try {
      const response = await fetch(`/api/admin/stats?month=${selectedMonth}`)
      if (response.ok) {
        const data = await response.json()
        setStats(data)
      }
    } catch (error) {
      console.error('Error fetching stats:', error)
    } finally {
      setIsLoading(false)
    }
  }, [selectedMonth])

  useEffect(() => {
    fetchStats()
  }, [fetchStats])

  if (isLoading) {
    return (
      <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
        <div className="text-gray-400 text-center">Memuat statistik...</div>
      </div>
    )
  }

  if (!stats) {
    return (
      <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
        <div className="text-gray-400 text-center">Gagal memuat statistik</div>
      </div>
    )
  }

  const data = {
    labels: [
      new Date(stats.previousMonth.month + '-01').toLocaleDateString('id-ID', { month: 'long', year: 'numeric' }),
      new Date(stats.currentMonth.month + '-01').toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })
    ],
    datasets: [
      {
        label: 'Jumlah CV Diupload',
        data: [stats.previousMonth.count, stats.currentMonth.count],
        backgroundColor: ['rgba(59, 130, 246, 0.5)', 'rgba(16, 185, 129, 0.5)'],
        borderColor: ['rgb(59, 130, 246)', 'rgb(16, 185, 129)'],
        borderWidth: 1,
      },
    ],
  }

  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          color: 'rgb(209, 213, 219)',
        },
      },
      title: {
        display: true,
        text: 'Statistik Upload CV',
        color: 'rgb(255, 255, 255)',
        font: {
          size: 16,
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          color: 'rgb(156, 163, 175)',
          stepSize: 1,
        },
        grid: {
          color: 'rgba(75, 85, 99, 0.3)',
        },
      },
      x: {
        ticks: {
          color: 'rgb(156, 163, 175)',
        },
        grid: {
          color: 'rgba(75, 85, 99, 0.3)',
        },
      },
    },
  }

  const currentChange = stats.previousMonth.count === 0 
    ? (stats.currentMonth.count > 0 ? 100 : 0)
    : Math.round(((stats.currentMonth.count - stats.previousMonth.count) / stats.previousMonth.count) * 100)

  return (
    <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <Bar data={data} options={options} />
        </div>
        <div className="space-y-4">
          <div className="bg-gray-700 rounded p-4">
            <div className="text-sm text-gray-400">Bulan Ini</div>
            <div className="text-2xl font-bold text-white">{stats.currentMonth.count}</div>
          </div>
          <div className="bg-gray-700 rounded p-4">
            <div className="text-sm text-gray-400">Bulan Lalu</div>
            <div className="text-2xl font-bold text-white">{stats.previousMonth.count}</div>
          </div>
          <div className="bg-gray-700 rounded p-4">
            <div className="text-sm text-gray-400">Perubahan</div>
            <div className={`text-2xl font-bold ${currentChange >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              {currentChange >= 0 ? '+' : ''}{currentChange}%
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
import { useEffect, useState } from "react";
import Chart from "react-apexcharts";
import axios from "axios";
import ChartTab from "../common/ChartTab";
import { ApexOptions } from "apexcharts";

interface StatsData {
  [date: string]: {
    [nama_penyakit: string]: number;
  };
}

interface SeriesItem {
  name: string;
  data: number[];
}

type TabOption = "daily" | "monthly" | "yearly";

export default function StatisticsChart() {
  const [series, setSeries] = useState<SeriesItem[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [tab, setTab] = useState<TabOption>("daily");

  // state dark mode, diperbarui setiap render dari body class
  const [isDarkMode, setIsDarkMode] = useState<boolean>(
    document.body.classList.contains("dark")
  );

  // key untuk rerender chart
  const [chartKey, setChartKey] = useState<number>(0);

  // listen perubahan dark mode lewat observer Tailwind
  useEffect(() => {
    const observer = new MutationObserver(() => {
      const dark = document.body.classList.contains("dark");
      setIsDarkMode(dark);
      setChartKey(prev => prev + 1);
    });
    observer.observe(document.body, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);

  // fetch data chart
  useEffect(() => {
    fetchStats();
  }, [tab]);

  const fetchStats = async () => {
    try {
      const res = await axios.get(`${import.meta.env.VITE_API_URL}/home/grafik`);
      const data: StatsData = res.data || {};

      const grouped: Record<string, StatsData[string]> = {};

      Object.entries(data).forEach(([date, penyakitObj]) => {
        const d = new Date(date);
        let key = "";

        if (tab === "daily") key = date;
        else if (tab === "monthly")
          key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
        else if (tab === "yearly") key = `${d.getFullYear()}`;

        if (!grouped[key]) grouped[key] = {};

        Object.entries(penyakitObj).forEach(([penyakit, value]) => {
          grouped[key][penyakit] = (grouped[key][penyakit] || 0) + value;
        });
      });

      const sortedKeys = Object.keys(grouped).sort();

      const penyakitSet = new Set<string>();
      Object.values(grouped).forEach((d) =>
        Object.keys(d).forEach((p) => penyakitSet.add(p))
      );

      const penyakitList = Array.from(penyakitSet);

      const newSeries: SeriesItem[] = penyakitList.map((penyakit) => ({
        name: penyakit,
        data: sortedKeys.map((key) => grouped[key]?.[penyakit] || 0),
      }));

      setCategories(sortedKeys);
      setSeries(newSeries);
    } catch (err) {
      console.error("Gagal fetch data grafik:", err);
      setSeries([]);
      setCategories([]);
    }
  };

  const options: ApexOptions = {
    chart: {
      fontFamily: "Outfit, sans-serif",
      height: 310,
      type: "area",
      toolbar: { show: false },
      background: isDarkMode ? "#1E1E2F" : "#fff",
      foreColor: isDarkMode ? "#f0f0f0" : "#333",
    },
    stroke: { curve: "smooth", width: 2 },
    markers: { size: 0, strokeColors: "#fff", strokeWidth: 2 },
    dataLabels: { enabled: false },
    tooltip: { enabled: true, theme: isDarkMode ? "dark" : "light" },
    legend: {
      position: "top",
      horizontalAlign: "left",
      labels: { colors: isDarkMode ? "#f0f0f0" : "#333" },
    },
    xaxis: {
      type: "category",
      categories,
      labels: { style: { colors: isDarkMode ? "#f0f0f0" : "#333" } },
      axisBorder: { show: true, color: isDarkMode ? "#555" : "#ccc" },
      axisTicks: { color: isDarkMode ? "#555" : "#ccc" },
    },
    yaxis: {
      labels: {
        style: {
          colors: Array(5).fill(isDarkMode ? "#f0f0f0" : "#333"),
          fontSize: "12px",
        },
      },
    },
    grid: { borderColor: isDarkMode ? "#444" : "#eee" },
    colors: ["#465FFF", "#9CB9FF", "#FF6B6B", "#FFD93D", "#6BCB77"],
  };

  return (
    <div
      className={`rounded-2xl border p-5 ${
        isDarkMode ? "bg-[#1E1E2F] border-[#333]" : "bg-white border-gray-200"
      }`}
    >
      <div className="flex justify-between mb-6">
        <div>
          <h3 className={`text-lg font-semibold ${isDarkMode ? "text-white" : "text-gray-800"}`}>
            Statistik
          </h3>
          <p className={`text-sm ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>
            Statistik penyakit
          </p>
        </div>

        <ChartTab selected={tab} onChange={setTab} />
      </div>

      <div className="overflow-x-auto">
        {series.length > 0 ? (
          <Chart key={chartKey} options={options} series={series} type="area" height={310} />
        ) : (
          <p className={`text-center ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>
            Tidak ada data
          </p>
        )}
      </div>
    </div>
  );
}
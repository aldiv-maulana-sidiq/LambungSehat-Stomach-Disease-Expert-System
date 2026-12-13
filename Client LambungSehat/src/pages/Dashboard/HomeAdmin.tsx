import { useEffect, useState } from "react";
import axios from "axios";
import PageMeta from "../../components/common/PageMeta";
import StatisticsChart from "../../components/ecommerce/StatisticsChart";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import { FaUserAlt, FaHeartbeat, FaVirus } from "react-icons/fa";

import penyakitAImg from "../../../images/Gatritis.png";
import penyakitBImg from "../../../images/stomach.png";
import penyakitCImg from "../../../images/GERD.png";

// ✅ TYPE DEFINISI
type PenyakitItem = {
  nama_penyakit: string;
  count: number;
};

type DashboardData = {
  pasien: number;
  gejala: number;
  penyakit: number;
  penyakitDetail: Record<string, number>;
};

export default function Home() {
  const [date, setDate] = useState<Date>(new Date());

  const [data, setData] = useState<DashboardData>({
    pasien: 0,
    gejala: 0,
    penyakit: 0,
    penyakitDetail: {},
  });

  const hariIndonesia = (tgl: Date): string => {
    const days = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
    return days[tgl.getDay()];
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await axios.get(
          `${import.meta.env.VITE_API_URL}/home/stats`
        );

        const {
          pasienCount,
          gejalaCount,
          penyakitCount,
          penyakitList,
        }: {
          pasienCount: number;
          gejalaCount: number;
          penyakitCount: number;
          penyakitList: PenyakitItem[];
        } = res.data;

        // =========================
        // NORMALISASI + GROUPING FIX
        // =========================
        const normalize = (text: string): string =>
          text.toLowerCase().replace(/\s+/g, " ").trim();

        const aliasMap: Record<string, string> = {
          "syndrome dyspepsia": "dyspepsia",
          "syndrom dyspepsia": "dyspepsia",
          "dyspepsia syndrome": "dyspepsia",
          gerd: "gerd",
          gastritis: "gastritis",
        };

        const penyakitDetail: Record<string, number> = {};

        penyakitList.forEach((item: PenyakitItem) => {
          let name = normalize(item.nama_penyakit);

          // mapping alias
          name = aliasMap[name] || name;

          if (!penyakitDetail[name]) {
            penyakitDetail[name] = 0;
          }

          penyakitDetail[name] += item.count;
        });

        setData({
          pasien: pasienCount,
          gejala: gejalaCount,
          penyakit: penyakitCount,
          penyakitDetail,
        });
      } catch (error) {
        console.error("Gagal fetch data dashboard:", error);
      }
    };

    fetchData();
  }, []);

  // =========================
  // ICON MAPPING FIX
  // =========================
  const iconMap: Record<string, string> = {
    gastritis: penyakitAImg,
    dyspepsia: penyakitBImg,
    gerd: penyakitCImg,
  };

  const getIcon = (nama: string) => {
    const key = nama.toLowerCase().trim();
    const img = iconMap[key] || penyakitCImg;

    return (
      <img
        src={img}
        alt={nama}
        className="w-16 h-16 mb-2 mx-auto rounded-full"
      />
    );
  };

  return (
    <>
      <PageMeta
        title="Dashboard Pasien"
        description="Dashboard pasien sistem pakar"
      />

      <div className="grid grid-cols-12 gap-6 mb-6">
        <div className="col-span-12 md:col-span-7 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-gradient-to-r from-blue-400 to-blue-600 text-white p-5 rounded-xl shadow-lg hover:scale-105 transform transition flex flex-col items-center">
              <FaUserAlt className="text-3xl mb-2" />
              <h3 className="text-sm font-medium">Jumlah Pasien</h3>
              <p className="text-3xl font-bold">{data.pasien}</p>
            </div>

            <div className="bg-gradient-to-r from-yellow-400 to-yellow-500 text-white p-5 rounded-xl shadow-lg hover:scale-105 transform transition flex flex-col items-center">
              <FaHeartbeat className="text-3xl mb-2" />
              <h3 className="text-sm font-medium">Jumlah Gejala</h3>
              <p className="text-3xl font-bold">{data.gejala}</p>
            </div>

            <div className="bg-gradient-to-r from-red-400 to-red-600 text-white p-5 rounded-xl shadow-lg hover:scale-105 transform transition flex flex-col items-center">
              <FaVirus className="text-3xl mb-2" />
              <h3 className="text-sm font-medium">Jumlah Penyakit</h3>
              <p className="text-3xl font-bold">{data.penyakit}</p>
            </div>
          </div>

          {/* DETAIL PENYAKIT */}
          <div className="bg-white dark:bg-slate-900 p-5 rounded-xl shadow-lg mt-4">
            <h3 className="text-gray-700 dark:text-gray-200 font-semibold mb-4">
              Detail Penyakit
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {Object.entries(data.penyakitDetail).map(
                ([key, value]: [string, number]) => (
                  <div
                    key={key}
                    className="bg-gray-50 dark:bg-slate-800 p-4 rounded-xl shadow-sm hover:shadow-md transition text-center flex flex-col items-center"
                  >
                    {getIcon(key)}
                    <p className="text-sm text-gray-400 dark:text-gray-300 capitalize">
                      {key}
                    </p>
                    <p className="text-2xl font-bold text-gray-700 dark:text-gray-100">
                      {value}
                    </p>
                  </div>
                )
              )}
            </div>
          </div>
        </div>

        {/* KALENDER */}
        <div className="col-span-12 md:col-span-5">
          <div className="bg-white dark:bg-slate-900 p-5 rounded-xl shadow-lg">
            <h3 className="text-gray-700 dark:text-gray-200 font-semibold mb-3">
              Kalender
            </h3>

            <Calendar
              onChange={(val) => setDate(val as Date)} // ✅ FIX TS
              value={date}
              className="w-full rounded-lg shadow-inner p-2 dark:bg-slate-800 dark:text-black-200"
            />

            <div className="mt-3 text-sm text-gray-600 dark:text-gray-300">
              Tanggal dipilih:{" "}
              <strong>
                {hariIndonesia(date)}, {date.toLocaleDateString("id-ID")}
              </strong>
            </div>
          </div>
        </div>
      </div>

      {/* CHART */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-xl shadow-lg mt-6">
        <h3 className="text-gray-700 dark:text-gray-200 font-semibold mb-4">
          Statistik Persentase Penyakit
        </h3>
        <StatisticsChart />
      </div>
    </>
  );
}
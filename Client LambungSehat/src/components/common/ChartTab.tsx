import React from "react";

type TabOption = "daily" | "monthly" | "yearly";

interface Props {
  selected: TabOption;
  onChange: (value: TabOption) => void;
}

const ChartTab: React.FC<Props> = ({ selected, onChange }) => {
  const getButtonClass = (option: TabOption) =>
    selected === option
      ? "shadow-theme-xs text-gray-900 dark:text-white bg-white dark:bg-gray-800"
      : "text-gray-500 dark:text-gray-400 bg-transparent";

  return (
    <div className="flex items-center gap-0.5 rounded-lg bg-gray-100 p-0.5 dark:bg-gray-900">
      <button
        onClick={() => onChange("daily")}
        className={`px-3 py-2 w-full rounded-md text-sm font-medium transition-colors ${getButtonClass(
          "daily"
        )}`}
      >
        Daily
      </button>

      <button
        onClick={() => onChange("monthly")}
        className={`px-3 py-2 w-full rounded-md text-sm font-medium transition-colors ${getButtonClass(
          "monthly"
        )}`}
      >
        Monthly
      </button>

      <button
        onClick={() => onChange("yearly")}
        className={`px-3 py-2 w-full rounded-md text-sm font-medium transition-colors ${getButtonClass(
          "yearly"
        )}`}
      >
        Yearly
      </button>
    </div>
  );
};

export default ChartTab;
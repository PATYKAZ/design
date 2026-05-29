import { type StatCard as StatCardType } from "@/data/mockData";
import {
  PencilIcon, CheckIcon, XIcon, PhoneOffIcon, ClockIcon,
} from "@/components/icons/Icons";

const iconComponents: Record<string, React.ReactNode> = {
  pencil:      <PencilIcon />,
  check:       <CheckIcon />,
  x:           <XIcon />,
  "phone-off": <PhoneOffIcon />,
  clock:       <ClockIcon />,
};

// Map icon key → top border accent color
const BORDER_ACCENT: Record<string, string> = {
  pencil:      "border-t-blue-500",
  check:       "border-t-emerald-500",
  x:           "border-t-red-500",
  "phone-off": "border-t-orange-500",
  clock:       "border-t-purple-500",
};

interface Props {
  card: StatCardType;
  value?: number;
}

export default function StatCard({ card, value }: Props) {
  const displayValue = value ?? card.value;
  const accent = BORDER_ACCENT[card.icon] ?? "border-t-gray-300";

  return (
    <div className={`bg-white rounded-xl border border-gray-100 px-5 py-5 flex items-start justify-between shadow-sm hover:shadow-md transition-all duration-200 group`}>
      <div className="flex flex-col gap-1.5">
        <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">{card.label}</p>
        <p className="text-3xl font-bold text-gray-900 leading-none tabular-nums">{displayValue}</p>
        <p className="text-xs text-gray-400">{card.sub}</p>
      </div>
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${card.iconBg} group-hover:scale-110 transition-transform duration-200`}>
        <span className={`w-5 h-5 ${card.iconColor}`}>  
          {iconComponents[card.icon]}
        </span>
      </div>
    </div>
  );
}

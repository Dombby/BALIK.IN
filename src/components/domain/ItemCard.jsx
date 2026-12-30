import { MapPin, Calendar } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { CATEGORY_MAP } from '../../data/constants';
import { formatDateShort } from '../../utils/format';
import { Card } from '../ui/Card';
import { StatusIndicator, TypeBadge } from '../ui/Badge';
import { SafeImage } from '../ui/SafeImage';

export function ItemCard({ item, layout = 'grid', showStatus = false }) {
  const navigate = useNavigate();
  const cat = CATEGORY_MAP[item.category];

  if (layout === 'list') {
    return (
      <Card
        onClick={() => navigate(`/items/${item.id}`)}
        className="flex gap-3 p-2.5 items-center"
      >
        <div className="w-24 h-24 rounded-xl overflow-hidden bg-slate-100 shrink-0 relative">
          <SafeImage
            src={item.image}
            alt={item.title}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        </div>
        <div className="min-w-0 flex-1 py-0.5">
          <div className="flex items-center gap-1.5 flex-wrap mb-1">
            <TypeBadge type={item.type} className="px-2 py-0.5 text-[10px]" />
            {showStatus && <StatusIndicator status={item.status} compact className="px-2 py-0.5 text-[10px]" />}
          </div>
          <h3 className="text-[13px] font-bold text-slate-900 line-clamp-1">{item.title}</h3>
          <p className="text-[11px] font-medium text-brand-700 mt-0.5">
            {cat?.shortLabel || item.category}
          </p>
          <div className="flex items-center gap-1 text-[11px] text-slate-500 mt-1">
            <MapPin className="w-3 h-3 shrink-0" />
            <span className="truncate">{item.area}</span>
          </div>
          <div className="flex items-center gap-1 text-[11px] text-slate-400 mt-0.5">
            <Calendar className="w-3 h-3 shrink-0" />
            <span>{formatDateShort(item.date)}</span>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card
      onClick={() => navigate(`/items/${item.id}`)}
      className="overflow-hidden flex flex-col"
    >
      <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden">
        <SafeImage
          src={item.image}
          alt={item.title}
          className="w-full h-full object-cover"
          loading="lazy"
        />
        <div className="absolute top-2 left-2">
          <TypeBadge type={item.type} className="shadow-sm" />
        </div>
      </div>
      <div className="p-2.5 flex-1 flex flex-col">
        <span className="text-[10px] font-semibold text-brand-700">
          {cat?.shortLabel || item.category}
        </span>
        <h3 className="text-[13px] font-bold text-slate-900 line-clamp-2 leading-snug mt-0.5">
          {item.title}
        </h3>
        <div className="mt-auto pt-2 space-y-0.5">
          <div className="flex items-center gap-1 text-[11px] text-slate-500">
            <MapPin className="w-3 h-3 shrink-0 text-slate-400" />
            <span className="truncate">{item.area}</span>
          </div>
          <div className="flex items-center justify-between gap-1 text-[10px] text-slate-400">
            <span>{formatDateShort(item.date)}</span>
            {showStatus && <StatusIndicator status={item.status} compact className="px-1.5 py-0 text-[9px]" />}
          </div>
        </div>
      </div>
    </Card>
  );
}

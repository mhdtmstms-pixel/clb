import React from 'react';
import { CaseItem } from '../types';
import { Clock, Phone, MapPin, CheckCircle2, AlertCircle, ArrowRight } from 'lucide-react';

interface CaseCardProps {
  item: CaseItem;
  onStatusChange: (id: string, newStatus: CaseItem['status']) => void;
  onPriorityChange: (id: string, newPriority: CaseItem['priority']) => void;
}

export const CaseCard: React.FC<CaseCardProps> = ({ item, onStatusChange, onPriorityChange }) => {
  const priorityColors = {
    low: 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-300 dark:border-emerald-800/50',
    medium: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/30 dark:text-amber-300 dark:border-amber-800/50',
    high: 'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/30 dark:text-rose-300 dark:border-rose-800/50',
  };

  const statusColors = {
    'Pending': 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
    'In Progress': 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300',
    'Resolved': 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200/80 dark:border-slate-800 p-4 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col gap-3">
      <div className="flex items-start justify-between gap-2">
        <span className="text-xs font-mono font-medium px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
          {item.id}
        </span>
        <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${statusColors[item.status]}`}>
          {item.status}
        </span>
      </div>

      <div>
        <h4 className="font-semibold text-slate-900 dark:text-slate-100 text-sm mb-1 line-clamp-1">
          {item.title}
        </h4>
        <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
          {item.description}
        </p>
      </div>

      <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
        <div className="flex items-center gap-1.5">
          <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span className="font-mono">{item.callerNumber}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span>{item.location}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span>{item.timestamp}</span>
        </div>
      </div>

      <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800 mt-1">
        <div className="flex items-center gap-1">
          <span className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">Status:</span>
          <select
            value={item.status}
            onChange={(e) => onStatusChange(item.id, e.target.value as CaseItem['status'])}
            className="text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded px-1.5 py-1 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          >
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
          </select>
        </div>

        <div className="flex items-center gap-1">
          <span className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">Move:</span>
          <select
            value={item.priority}
            onChange={(e) => onPriorityChange(item.id, e.target.value as CaseItem['priority'])}
            className="text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded px-1.5 py-1 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>
      </div>
    </div>
  );
};

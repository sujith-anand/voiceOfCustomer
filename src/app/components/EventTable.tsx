import { useState } from 'react';
import * as React from 'react';
import { Calendar, ChevronDown, ChevronRight, Pencil, Trash2, CheckCircle2, Circle, Clock, X } from 'lucide-react';
import { format, isPast } from 'date-fns';

interface Milestone {
  id: string;
  title: string;
  date: string;
  completed: boolean;
  type: 'pre' | 'event' | 'post';
}

interface Event {
  id: string;
  eventName: string;
  product: string;
  eventType: string;
  topic: string;
  plannedDate: string;
  description: string;
  milestones: Milestone[];
}

interface EventTableProps {
  events: Event[];
  onToggleMilestone: (eventId: string, milestoneId: string) => void;
  onDeleteMilestone: (eventId: string, milestoneId: string) => void;
  onEdit: (event: Event) => void;
  onDelete: (eventId: string) => void;
}

const eventTypeLabels: Record<string, string> = {
  'cwg': 'Customer Working Group (CWG)',
  'cab': 'Customer Advisory Board (CAB)',
  'discovery': 'Discovery & 1:1 Interviews',
  'design-review': 'Design Review & Usability Testing',
  'enhancement': 'Enhancement Requests & Idea Portal',
  'conference': 'Conference & Event VoC',
};

export function EventTable({ events, onToggleMilestone, onDeleteMilestone, onEdit, onDelete }: EventTableProps) {
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());

  const toggleRow = (eventId: string) => {
    setExpandedRows((prev) => {
      const next = new Set(prev);
      if (next.has(eventId)) {
        next.delete(eventId);
      } else {
        next.add(eventId);
      }
      return next;
    });
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
      <table className="w-full">
        <thead className="bg-gray-50 border-b border-gray-200">
          <tr>
            <th className="w-10 px-4 py-3"></th>
            <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Event Name</th>
            <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Product</th>
            <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Modality</th>
            <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Date</th>
            <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Progress</th>
            <th className="w-24 px-4 py-3 text-right text-sm font-semibold text-gray-900">Actions</th>
          </tr>
        </thead>
        <tbody>
          {events.map((event) => {
            const isExpanded = expandedRows.has(event.id);
            const completedCount = event.milestones.filter(m => m.completed).length;
            const totalCount = event.milestones.length;
            const progressPercent = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

            return (
              <React.Fragment key={event.id}>
                <tr className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="px-4 py-4">
                    <button
                      onClick={() => toggleRow(event.id)}
                      className="p-1 hover:bg-gray-200 rounded transition-colors"
                    >
                      {isExpanded ? (
                        <ChevronDown className="w-4 h-4 text-gray-600" />
                      ) : (
                        <ChevronRight className="w-4 h-4 text-gray-600" />
                      )}
                    </button>
                  </td>
                  <td className="px-4 py-4">
                    <div className="font-medium text-gray-900">{event.eventName}</div>
                    {event.description && (
                      <div className="text-sm text-gray-500 mt-1">{event.description}</div>
                    )}
                  </td>
                  <td className="px-4 py-4 text-sm text-gray-700">{event.product}</td>
                  <td className="px-4 py-4 text-sm text-gray-700">
                    {eventTypeLabels[event.eventType]?.split('(')[0].trim()}
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-2 text-sm text-gray-700">
                      <Calendar className="w-4 h-4 text-gray-400" />
                      {format(new Date(event.plannedDate), 'MMM dd, yyyy')}
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 bg-gray-200 rounded-full h-2 max-w-[120px]">
                        <div
                          className="bg-blue-600 h-2 rounded-full transition-all"
                          style={{ width: `${progressPercent}%` }}
                        />
                      </div>
                      <span className="text-sm text-gray-600 whitespace-nowrap">
                        {completedCount}/{totalCount}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => onEdit(event)}
                        className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
                        title="Edit event"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onDelete(event.id)}
                        className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                        title="Delete event"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
                {isExpanded && (
                  <tr className="bg-gray-50">
                    <td colSpan={7} className="px-4 py-4">
                      <div className="ml-10">
                        <h4 className="text-sm font-semibold text-gray-700 mb-3">Milestones</h4>
                        <div className="space-y-2">
                          {event.milestones.map((milestone) => {
                            const milestoneDate = new Date(milestone.date);
                            const isMilestonePast = isPast(milestoneDate);

                            return (
                              <div
                                key={milestone.id}
                                className="flex items-start gap-3 p-3 bg-white rounded-md border border-gray-200 hover:border-gray-300 transition-colors group"
                              >
                                <button
                                  className="mt-0.5"
                                  onClick={() => onToggleMilestone(event.id, milestone.id)}
                                >
                                  {milestone.completed ? (
                                    <CheckCircle2 className="w-5 h-5 text-green-600" />
                                  ) : (
                                    <Circle className="w-5 h-5 text-gray-400" />
                                  )}
                                </button>
                                <div className="flex-1 cursor-pointer" onClick={() => onToggleMilestone(event.id, milestone.id)}>
                                  <p
                                    className={`text-sm ${
                                      milestone.completed
                                        ? 'text-gray-500 line-through'
                                        : 'text-gray-900'
                                    }`}
                                  >
                                    {milestone.title}
                                  </p>
                                  <div className="flex items-center gap-1 mt-1">
                                    <Clock className="w-3 h-3 text-gray-400" />
                                    <span
                                      className={`text-xs ${
                                        isMilestonePast && !milestone.completed
                                          ? 'text-red-600 font-medium'
                                          : 'text-gray-500'
                                      }`}
                                    >
                                      {format(milestoneDate, 'MMM dd, yyyy')}
                                      {isMilestonePast && !milestone.completed && ' (Overdue)'}
                                    </span>
                                  </div>
                                </div>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onDeleteMilestone(event.id, milestone.id);
                                  }}
                                  className="opacity-0 group-hover:opacity-100 p-1 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-all"
                                  title="Delete milestone"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </React.Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

import { Calendar, CheckCircle2, Circle, Clock, Pencil, Trash2 } from 'lucide-react';
import { format, isPast, isFuture } from 'date-fns';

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

interface EventCardProps {
  event: Event;
  onToggleMilestone: (eventId: string, milestoneId: string) => void;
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

const eventTypeDetails: Record<string, string> = {
  'cwg': 'Group | 60 min • Bi-weekly/monthly • 5–7 participants',
  'cab': 'Group | 60–90 min • Quarterly • 8–15 senior participants',
  'discovery': 'Individual | 30–45 min • As needed',
  'design-review': 'Individual | 45–60 min • Per feature cycle',
  'enhancement': 'Ongoing | Async • Idea portal submissions',
  'conference': 'In-person or virtual • Events & roadshows',
};

export function EventCard({ event, onToggleMilestone, onEdit, onDelete }: EventCardProps) {
  const isEventPast = isPast(new Date(event.plannedDate));

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-900">{event.eventName}</h3>
          <p className="text-sm font-medium text-blue-600 mt-1">{eventTypeLabels[event.eventType]}</p>
          <p className="text-xs text-gray-500 mt-1">{eventTypeDetails[event.eventType]}</p>
        </div>
        <div className="flex items-center gap-3 ml-4">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Calendar className="w-4 h-4" />
            {format(new Date(event.plannedDate), 'MMM dd, yyyy')}
          </div>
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
      </div>

      {event.description && (
        <p className="text-sm text-gray-600 mb-4">{event.description}</p>
      )}

      <div className="space-y-2">
        <h4 className="text-sm font-medium text-gray-700 mb-3">Milestones</h4>
        {event.milestones.map((milestone) => {
          const milestoneDate = new Date(milestone.date);
          const isMilestonePast = isPast(milestoneDate);
          const isMilestoneFuture = isFuture(milestoneDate);

          return (
            <div
              key={milestone.id}
              className="flex items-start gap-3 p-3 rounded-md bg-gray-50 hover:bg-gray-100 transition-colors cursor-pointer"
              onClick={() => onToggleMilestone(event.id, milestone.id)}
            >
              <button className="mt-0.5">
                {milestone.completed ? (
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                ) : (
                  <Circle className="w-5 h-5 text-gray-400" />
                )}
              </button>
              <div className="flex-1">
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
                        ? 'text-red-600'
                        : isMilestoneFuture
                        ? 'text-blue-600'
                        : 'text-gray-500'
                    }`}
                  >
                    {format(milestoneDate, 'MMM dd, yyyy')}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

import { useState, useEffect } from 'react';
import { EventForm } from './EventForm';
import { EventTable } from './EventTable';
import { EditEventDialog } from './EditEventDialog';
import { DeleteConfirmDialog } from './DeleteConfirmDialog';
import { addDays, subDays, format } from 'date-fns';
import * as api from '../lib/api';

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

function generateMilestones(plannedDate: string, eventType: string): Milestone[] {
  const eventDate = new Date(plannedDate);
  const milestones: Milestone[] = [];

  // Phase 1: Prepare & Plan
  milestones.push({
    id: `milestone-${Date.now()}-1`,
    title: 'Prepare & Plan - Define VoC goals, select modality, draft session scope',
    date: format(subDays(eventDate, 21), 'yyyy-MM-dd'),
    completed: false,
    type: 'pre',
  });

  // Phase 2: Identify Participants
  milestones.push({
    id: `milestone-${Date.now()}-2`,
    title: 'Identify Participants - Pull segments, apply quotes, build shortlist',
    date: format(subDays(eventDate, 18), 'yyyy-MM-dd'),
    completed: false,
    type: 'pre',
  });

  // Phase 3: Reach Out to Customers
  milestones.push({
    id: `milestone-${Date.now()}-3`,
    title: 'Reach Out to Customers - Coordinate with SAM/CSM, send personalized invites',
    date: format(subDays(eventDate, 14), 'yyyy-MM-dd'),
    completed: false,
    type: 'pre',
  });

  // Phase 4: Schedule Sessions
  milestones.push({
    id: `milestone-${Date.now()}-4`,
    title: 'Schedule Sessions - Confirm calendar holds, send meeting reminder',
    date: format(subDays(eventDate, 7), 'yyyy-MM-dd'),
    completed: false,
    type: 'pre',
  });

  // Phase 5: Conduct VoC Sessions
  milestones.push({
    id: `milestone-${Date.now()}-5`,
    title: 'Conduct VoC Sessions - Record with correct settings, run on hypothesis',
    date: plannedDate,
    completed: false,
    type: 'event',
  });

  // Phase 6: Summarize & Analyze
  milestones.push({
    id: `milestone-${Date.now()}-6`,
    title: 'Summarize & Analyze - Extract themes, produce insights and notes',
    date: format(addDays(eventDate, 2), 'yyyy-MM-dd'),
    completed: false,
    type: 'post',
  });

  // Phase 7: Thank-You Note
  milestones.push({
    id: `milestone-${Date.now()}-7`,
    title: 'Thank-You Note - Send summary + next steps within 3 business days',
    date: format(addDays(eventDate, 3), 'yyyy-MM-dd'),
    completed: false,
    type: 'post',
  });

  // Phase 8: Internal Debrief
  milestones.push({
    id: `milestone-${Date.now()}-8`,
    title: 'Internal Debrief - Share themes, decisions, roadmap impact',
    date: format(addDays(eventDate, 5), 'yyyy-MM-dd'),
    completed: false,
    type: 'post',
  });

  // Phase 9: Share Insights with Org
  milestones.push({
    id: `milestone-${Date.now()}-9`,
    title: 'Share Insights with Org - Create monthly VoC report for product & org',
    date: format(addDays(eventDate, 7), 'yyyy-MM-dd'),
    completed: false,
    type: 'post',
  });

  return milestones;
}

export function VoCTracker() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingEvent, setEditingEvent] = useState<Event | null>(null);
  const [deletingEventId, setDeletingEventId] = useState<string | null>(null);

  useEffect(() => {
    loadEvents();
  }, []);

  async function loadEvents() {
    try {
      setLoading(true);
      const fetchedEvents = await api.getEvents();
      setEvents(fetchedEvents);
      setError(null);
    } catch (err) {
      console.error('Failed to load events:', err);
      setError('Failed to load events. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  const handleAddEvent = async (eventData: {
    eventName: string;
    product: string;
    eventType: string;
    topic: string;
    plannedDate: string;
    description: string;
  }) => {
    try {
      const eventWithMilestones = {
        ...eventData,
        milestones: generateMilestones(eventData.plannedDate, eventData.eventType),
      };

      const newEvent = await api.createEvent(eventWithMilestones);
      setEvents((prev) => [...prev, newEvent].sort((a, b) =>
        new Date(a.plannedDate).getTime() - new Date(b.plannedDate).getTime()
      ));
    } catch (err) {
      console.error('Failed to create event:', err);
      setError('Failed to create event. Please try again.');
    }
  };

  const handleToggleMilestone = async (eventId: string, milestoneId: string) => {
    try {
      const updatedEvent = await api.toggleMilestone(eventId, milestoneId);
      setEvents((prev) =>
        prev.map((event) => (event.id === updatedEvent.id ? updatedEvent : event))
      );
    } catch (err) {
      console.error('Failed to toggle milestone:', err);
      setError('Failed to update milestone. Please try again.');
    }
  };

  const handleDeleteMilestone = async (eventId: string, milestoneId: string) => {
    try {
      const updatedEvent = await api.deleteMilestone(eventId, milestoneId);
      setEvents((prev) =>
        prev.map((event) => (event.id === updatedEvent.id ? updatedEvent : event))
      );
    } catch (err) {
      console.error('Failed to delete milestone:', err);
      setError('Failed to delete milestone. Please try again.');
    }
  };

  const handleEditEvent = async (eventData: {
    id: string;
    eventName: string;
    product: string;
    eventType: string;
    topic: string;
    plannedDate: string;
    description: string;
  }) => {
    try {
      const existingEvent = events.find(e => e.id === eventData.id);
      if (!existingEvent) return;

      const updatedEvent = await api.updateEvent({
        ...eventData,
        milestones: existingEvent.milestones,
      });

      setEvents((prev) =>
        prev.map((event) => (event.id === updatedEvent.id ? updatedEvent : event))
          .sort((a, b) => new Date(a.plannedDate).getTime() - new Date(b.plannedDate).getTime())
      );
      setEditingEvent(null);
    } catch (err) {
      console.error('Failed to update event:', err);
      setError('Failed to update event. Please try again.');
    }
  };

  const handleDeleteEvent = async () => {
    if (!deletingEventId) return;

    console.log('Attempting to delete event:', deletingEventId);

    try {
      await api.deleteEvent(deletingEventId);
      console.log('Delete successful, updating state');
      setEvents((prev) => prev.filter((event) => event.id !== deletingEventId));
      setDeletingEventId(null);
    } catch (err) {
      console.error('Failed to delete event. Full error:', err);
      console.error('Error message:', err instanceof Error ? err.message : String(err));
      setError(`Failed to delete event: ${err instanceof Error ? err.message : String(err)}`);
    }
  };

  return (
    <div className="flex-1 bg-gray-50 overflow-auto">
      <div className="max-w-6xl mx-auto p-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Voice of Customer Tracker</h1>
            <p className="text-gray-600 mt-1">
              Track customer events and automatically manage milestones
            </p>
          </div>
          <EventForm onAddEvent={handleAddEvent} />
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="text-center py-16 bg-white rounded-lg border border-gray-200">
            <p className="text-gray-500">Loading events...</p>
          </div>
        ) : events.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-lg border border-gray-200">
            <p className="text-gray-500">No customer events yet. Create one to get started!</p>
          </div>
        ) : (
          <EventTable
            events={events}
            onToggleMilestone={handleToggleMilestone}
            onDeleteMilestone={handleDeleteMilestone}
            onEdit={setEditingEvent}
            onDelete={setDeletingEventId}
          />
        )}

        <EditEventDialog
          event={editingEvent}
          open={!!editingEvent}
          onClose={() => setEditingEvent(null)}
          onSave={handleEditEvent}
        />

        <DeleteConfirmDialog
          open={!!deletingEventId}
          eventName={events.find(e => e.id === deletingEventId)?.eventName || ''}
          onConfirm={handleDeleteEvent}
          onCancel={() => setDeletingEventId(null)}
        />
      </div>
    </div>
  );
}

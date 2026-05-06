import { useState, useMemo } from 'react';
import { Calendar, Plus } from 'lucide-react';
import * as Dialog from '@radix-ui/react-dialog';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Label } from './ui/Label';
import { Select } from './ui/Select';
import { format } from 'date-fns';

interface EventFormProps {
  onAddEvent: (event: {
    eventName: string;
    product: string;
    eventType: string;
    topic: string;
    plannedDate: string;
    description: string;
  }) => void;
}

const eventTypeShortNames: Record<string, string> = {
  'cwg': 'CWG',
  'cab': 'CAB',
  'discovery': 'Discovery',
  'design-review': 'Design Review',
  'enhancement': 'Enhancement',
  'conference': 'Conference',
};

export function EventForm({ onAddEvent }: EventFormProps) {
  const [open, setOpen] = useState(false);
  const [product, setProduct] = useState('');
  const [eventType, setEventType] = useState('cwg');
  const [topic, setTopic] = useState('');
  const [plannedDate, setPlannedDate] = useState('');
  const [description, setDescription] = useState('');

  const generatedEventName = useMemo(() => {
    if (!product || !topic || !plannedDate) return '';

    const modality = eventTypeShortNames[eventType];
    const monthYear = format(new Date(plannedDate), 'MMMM yyyy');
    return `[${product}] [${modality}] – ${topic} | ${monthYear}`;
  }, [product, eventType, topic, plannedDate]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!product || !topic || !plannedDate) return;

    onAddEvent({
      eventName: generatedEventName,
      product,
      eventType,
      topic,
      plannedDate,
      description,
    });

    setProduct('');
    setEventType('cwg');
    setTopic('');
    setPlannedDate('');
    setDescription('');
    setOpen(false);
  };

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <Button>
          <Plus className="w-4 h-4 mr-2" />
          Add Customer Event
        </Button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/50" />
        <Dialog.Content className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-lg shadow-xl p-6 w-full max-w-md" aria-describedby="create-event-description">
          <Dialog.Title className="text-xl mb-4">Create Customer Event</Dialog.Title>
          <Dialog.Description id="create-event-description" className="sr-only">
            Fill out the form to create a new customer event
          </Dialog.Description>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="product">Product</Label>
              <select
                id="product"
                value={product}
                onChange={(e) => setProduct(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                required
              >
                <option value="">Select a product</option>
                <option value="Alyne">Alyne</option>
                <option value="ClusterSeven">ClusterSeven</option>
                <option value="CMO">CMO</option>
                <option value="Compliance Training">Compliance Training</option>
                <option value="DSX">DSX</option>
                <option value="Integrum">Integrum</option>
                <option value="Platform">Platform</option>
                <option value="Policyhub">Policyhub</option>
                <option value="Preparis">Preparis</option>
                <option value="Prevalent">Prevalent</option>
                <option value="Syntrio Hotlines">Syntrio Hotlines</option>
              </select>
            </div>

            <div>
              <Label htmlFor="eventType">Modality (Event Type)</Label>
              <select
                id="eventType"
                value={eventType}
                onChange={(e) => setEventType(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              >
                <option value="cwg">Customer Working Group (CWG)</option>
                <option value="cab">Customer Advisory Board (CAB)</option>
                <option value="discovery">Discovery & 1:1 Interviews</option>
                <option value="design-review">Design Review & Usability Testing</option>
                <option value="enhancement">Enhancement Requests & Idea Portal</option>
                <option value="conference">Conference & Event VoC</option>
              </select>
            </div>

            <div>
              <Label htmlFor="topic">Topic</Label>
              <Input
                id="topic"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Enter event topic"
                required
              />
            </div>

            <div>
              <Label htmlFor="plannedDate">Event Date</Label>
              <Input
                id="plannedDate"
                type="date"
                value={plannedDate}
                onChange={(e) => setPlannedDate(e.target.value)}
                required
              />
            </div>

            {generatedEventName && (
              <div className="p-3 bg-blue-50 border border-blue-200 rounded-md">
                <Label htmlFor="eventName">Event Name (Auto-generated)</Label>
                <p className="text-sm font-medium text-gray-900 mt-1">{generatedEventName}</p>
              </div>
            )}

            <div>
              <Label htmlFor="description">Description (Optional)</Label>
              <textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Add event details..."
                className="w-full px-3 py-2 border border-gray-300 rounded-md min-h-[80px]"
              />
            </div>

            <div className="flex gap-3 justify-end">
              <Dialog.Close asChild>
                <button
                  type="button"
                  className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-md"
                >
                  Cancel
                </button>
              </Dialog.Close>
              <Button type="submit">Create Event</Button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

import { projectId, publicAnonKey } from '/utils/supabase/info';

const API_BASE = `https://${projectId}.supabase.co/functions/v1/make-server-96160953`;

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
  createdAt?: string;
}

async function fetchAPI(endpoint: string, options: RequestInit = {}) {
  try {
    const url = `${API_BASE}${endpoint}`;
    console.log('Fetching:', url, 'Method:', options.method || 'GET');

    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${publicAnonKey}`,
        ...options.headers,
      },
    });

    console.log('Response status:', response.status);

    if (!response.ok) {
      let errorText = await response.text();
      console.error('Error response text:', errorText);

      let error;
      try {
        error = JSON.parse(errorText);
      } catch {
        error = { error: errorText || 'API request failed' };
      }

      console.error('API Error:', error);
      throw new Error(error.error || error.message || 'API request failed');
    }

    const responseText = await response.text();
    console.log('Response text:', responseText.substring(0, 200));

    try {
      return JSON.parse(responseText);
    } catch (parseError) {
      console.error('Failed to parse response as JSON:', parseError);
      console.error('Response was:', responseText);
      throw new Error('Invalid JSON response from server');
    }
  } catch (error) {
    console.error('Fetch error:', error);
    console.error('Error details:', {
      message: error instanceof Error ? error.message : String(error),
      endpoint,
      method: options.method
    });
    throw error;
  }
}

export async function getEvents(): Promise<Event[]> {
  const data = await fetchAPI('/events');
  return data.events;
}

export async function createEvent(event: Omit<Event, 'id' | 'createdAt'>): Promise<Event> {
  const data = await fetchAPI('/events', {
    method: 'POST',
    body: JSON.stringify(event),
  });
  return data.event;
}

export async function toggleMilestone(eventId: string, milestoneId: string): Promise<Event> {
  const data = await fetchAPI(`/events/${eventId}/milestones/${milestoneId}`, {
    method: 'PATCH',
  });
  return data.event;
}

export async function deleteMilestone(eventId: string, milestoneId: string): Promise<Event> {
  const data = await fetchAPI(`/events/${eventId}/milestones/${milestoneId}`, {
    method: 'DELETE',
  });
  return data.event;
}

export async function updateEvent(event: Event): Promise<Event> {
  const data = await fetchAPI(`/events/${event.id}`, {
    method: 'PUT',
    body: JSON.stringify(event),
  });
  return data.event;
}

export async function deleteEvent(eventId: string): Promise<void> {
  await fetchAPI(`/events/${eventId}`, {
    method: 'DELETE',
  });
}

// User API functions
interface User {
  id: string;
  name: string;
  email: string;
  userType: 'Viewer' | 'Contributor' | 'Admin';
  createdAt?: string;
}

export async function getUsers(): Promise<User[]> {
  const data = await fetchAPI('/users');
  return data.users;
}

export async function createUser(user: Omit<User, 'id' | 'createdAt'>): Promise<User> {
  const data = await fetchAPI('/users', {
    method: 'POST',
    body: JSON.stringify(user),
  });
  return data.user;
}

export async function updateUser(user: User): Promise<User> {
  const data = await fetchAPI(`/users/${user.id}`, {
    method: 'PUT',
    body: JSON.stringify(user),
  });
  return data.user;
}

export async function deleteUser(userId: string): Promise<void> {
  await fetchAPI(`/users/${userId}`, {
    method: 'DELETE',
  });
}

import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import * as kv from "./kv_store.tsx";
const app = new Hono();

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
    credentials: true,
  }),
);

// Health check endpoint
app.get("/make-server-96160953/health", (c) => {
  return c.json({ status: "ok" });
});

// Event management endpoints
app.get("/make-server-96160953/events", async (c) => {
  try {
    const events = await kv.getByPrefix('event:');
    const eventList = events.sort((a: any, b: any) =>
      new Date(a.plannedDate).getTime() - new Date(b.plannedDate).getTime()
    );
    return c.json({ events: eventList });
  } catch (error) {
    console.log('Error fetching events:', error);
    return c.json({ error: 'Failed to fetch events', details: String(error) }, 500);
  }
});

app.post("/make-server-96160953/events", async (c) => {
  try {
    const body = await c.req.json();
    const { eventName, product, eventType, topic, plannedDate, description, milestones } = body;

    if (!eventName || !product || !eventType || !topic || !plannedDate) {
      return c.json({ error: 'Missing required fields' }, 400);
    }

    const eventId = `event-${Date.now()}`;
    const newEvent = {
      id: eventId,
      eventName,
      product,
      eventType,
      topic,
      plannedDate,
      description,
      milestones: milestones || [],
      createdAt: new Date().toISOString(),
    };

    await kv.set(`event:${eventId}`, newEvent);
    return c.json({ event: newEvent });
  } catch (error) {
    console.log('Error creating event:', error);
    return c.json({ error: 'Failed to create event', details: String(error) }, 500);
  }
});

app.patch("/make-server-96160953/events/:eventId/milestones/:milestoneId", async (c) => {
  try {
    const { eventId, milestoneId } = c.req.param();
    const eventKey = `event:${eventId}`;

    const event = await kv.get(eventKey);
    if (!event) {
      return c.json({ error: 'Event not found' }, 404);
    }

    const updatedEvent = {
      ...event,
      milestones: event.milestones.map((milestone: any) =>
        milestone.id === milestoneId
          ? { ...milestone, completed: !milestone.completed }
          : milestone
      ),
    };

    await kv.set(eventKey, updatedEvent);
    return c.json({ event: updatedEvent });
  } catch (error) {
    console.log('Error toggling milestone:', error);
    return c.json({ error: 'Failed to toggle milestone', details: String(error) }, 500);
  }
});

app.delete("/make-server-96160953/events/:eventId/milestones/:milestoneId", async (c) => {
  try {
    const { eventId, milestoneId } = c.req.param();
    const eventKey = `event:${eventId}`;

    const event = await kv.get(eventKey);
    if (!event) {
      return c.json({ error: 'Event not found' }, 404);
    }

    const updatedEvent = {
      ...event,
      milestones: event.milestones.filter((milestone: any) => milestone.id !== milestoneId),
    };

    await kv.set(eventKey, updatedEvent);
    return c.json({ event: updatedEvent });
  } catch (error) {
    console.log('Error deleting milestone:', error);
    return c.json({ error: 'Failed to delete milestone', details: String(error) }, 500);
  }
});

app.put("/make-server-96160953/events/:eventId", async (c) => {
  try {
    const { eventId } = c.req.param();
    const body = await c.req.json();
    const { eventName, product, eventType, topic, plannedDate, description, milestones } = body;

    if (!eventName || !product || !eventType || !topic || !plannedDate) {
      return c.json({ error: 'Missing required fields' }, 400);
    }

    const eventKey = `event:${eventId}`;
    const existingEvent = await kv.get(eventKey);

    if (!existingEvent) {
      return c.json({ error: 'Event not found' }, 404);
    }

    const updatedEvent = {
      ...existingEvent,
      eventName,
      product,
      eventType,
      topic,
      plannedDate,
      description,
      milestones: milestones || existingEvent.milestones,
    };

    await kv.set(eventKey, updatedEvent);
    return c.json({ event: updatedEvent });
  } catch (error) {
    console.log('Error updating event:', error);
    return c.json({ error: 'Failed to update event', details: String(error) }, 500);
  }
});

app.delete("/make-server-96160953/events/:eventId", async (c) => {
  try {
    const { eventId } = c.req.param();
    const eventKey = `event:${eventId}`;
    console.log('Deleting event with key:', eventKey);
    await kv.del(eventKey);
    console.log('Event deleted successfully');
    return c.json({ success: true });
  } catch (error) {
    console.log('Error deleting event:', error);
    return c.json({ error: 'Failed to delete event', details: String(error) }, 500);
  }
});

// User management endpoints
app.get("/make-server-96160953/users", async (c) => {
  try {
    const users = await kv.getByPrefix('user:');
    const userList = users.sort((a: any, b: any) => a.name.localeCompare(b.name));
    return c.json({ users: userList });
  } catch (error) {
    console.log('Error fetching users:', error);
    return c.json({ error: 'Failed to fetch users', details: String(error) }, 500);
  }
});

app.post("/make-server-96160953/users", async (c) => {
  try {
    const body = await c.req.json();
    const { name, email, userType } = body;

    if (!name || !email || !userType) {
      return c.json({ error: 'Missing required fields' }, 400);
    }

    const userId = `user-${Date.now()}`;
    const newUser = {
      id: userId,
      name,
      email,
      userType,
      createdAt: new Date().toISOString(),
    };

    await kv.set(`user:${userId}`, newUser);
    return c.json({ user: newUser });
  } catch (error) {
    console.log('Error creating user:', error);
    return c.json({ error: 'Failed to create user', details: String(error) }, 500);
  }
});

app.put("/make-server-96160953/users/:userId", async (c) => {
  try {
    const { userId } = c.req.param();
    const body = await c.req.json();
    const { name, email, userType } = body;

    if (!name || !email || !userType) {
      return c.json({ error: 'Missing required fields' }, 400);
    }

    const userKey = `user:${userId}`;
    const existingUser = await kv.get(userKey);

    if (!existingUser) {
      return c.json({ error: 'User not found' }, 404);
    }

    const updatedUser = {
      ...existingUser,
      name,
      email,
      userType,
    };

    await kv.set(userKey, updatedUser);
    return c.json({ user: updatedUser });
  } catch (error) {
    console.log('Error updating user:', error);
    return c.json({ error: 'Failed to update user', details: String(error) }, 500);
  }
});

app.delete("/make-server-96160953/users/:userId", async (c) => {
  try {
    const { userId } = c.req.param();
    const userKey = `user:${userId}`;
    await kv.del(userKey);
    return c.json({ success: true });
  } catch (error) {
    console.log('Error deleting user:', error);
    return c.json({ error: 'Failed to delete user', details: String(error) }, 500);
  }
});

Deno.serve(app.fetch);
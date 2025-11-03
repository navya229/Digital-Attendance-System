import React, { useEffect, useState } from "react";
import api from "../services/api";
import { toast } from "react-toastify";
import { format } from "date-fns";

const EventCard = ({ event, isMarked, onMarkAttendance, marking }) => {
  return (
    <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
      <h3 className="text-xl font-semibold mb-2">{event.title}</h3>
      <p className="text-gray-600 mb-2">
        📅 {format(new Date(event.date), "MMMM dd, yyyy")}
      </p>
      {event.description && (
        <p className="text-gray-500 text-sm mb-4">{event.description}</p>
      )}

      {isMarked ? (
        <div className="mt-4">
          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
            ✓ Attendance Marked
          </span>
        </div>
      ) : (
        <button
          onClick={() => onMarkAttendance(event.event_id)}
          disabled={marking}
          className="mt-4 w-full bg-primary-600 text-white px-4 py-2 rounded-md font-medium hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50"
        >
          {marking ? "Marking..." : "Mark Attendance"}
        </button>
      )}
    </div>
  );
};

const Attendance = () => {
  const [events, setEvents] = useState([]);
  const [markedEvents, setMarkedEvents] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [marking, setMarking] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [eventsRes, historyRes] = await Promise.all([
        api.get("/events?past=false"),
        api.get("/attendance/history"),
      ]);

      setEvents(eventsRes.data);
      const marked = new Set(historyRes.data.map((record) => record.event_id));
      setMarkedEvents(marked);
    } catch (error) {
      toast.error("Failed to load events");
    } finally {
      setLoading(false);
    }
  };

  const markAttendance = async (eventId) => {
    setMarking(eventId);
    try {
      const response = await api.post("/attendance/mark", {
        event_id: eventId,
      });
      toast.success(response.data.message || "Attendance marked successfully!");
      setMarkedEvents((prev) => new Set([...prev, eventId]));
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to mark attendance");
    } finally {
      setMarking(null);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Mark Attendance</h1>
        <p className="mt-2 text-gray-600">
          Select an event to mark your attendance
        </p>
      </div>

      {events.length === 0 ? (
        <div className="bg-white rounded-lg shadow-md p-8 text-center">
          <p className="text-gray-500 text-lg">No upcoming events available</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.map((event) => (
            <EventCard
              key={event.event_id}
              event={event}
              isMarked={markedEvents.has(event.event_id)}
              onMarkAttendance={markAttendance}
              marking={marking === event.event_id}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default Attendance;

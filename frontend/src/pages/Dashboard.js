import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import { format } from "date-fns";

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [recentAttendance, setRecentAttendance] = useState([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [statsRes, eventsRes, attendanceRes] = await Promise.all([
        api.get("/attendance/stats"),
        api.get("/events?past=false"),
        api.get("/attendance/history"),
      ]);

      setStats(statsRes.data);
      setUpcomingEvents(eventsRes.data.slice(0, 3));
      setRecentAttendance(attendanceRes.data.slice(0, 5));
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          Welcome back, {user?.name}!
        </h1>
        <p className="mt-2 text-gray-600">Here's your attendance overview</p>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="flex items-center">
              <div className="flex-shrink-0 bg-primary-100 rounded-md p-3">
                <span className="text-2xl">📊</span>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">
                  Total Attendance
                </p>
                <p className="text-2xl font-semibold text-gray-900">
                  {stats.total}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="flex items-center">
              <div className="flex-shrink-0 bg-green-100 rounded-md p-3">
                <span className="text-2xl">📅</span>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">
                  Months Active
                </p>
                <p className="text-2xl font-semibold text-gray-900">
                  {stats.monthsActive}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="flex items-center">
              <div className="flex-shrink-0 bg-blue-100 rounded-md p-3">
                <span className="text-2xl">⚡</span>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">
                  Last 30 Days
                </p>
                <p className="text-2xl font-semibold text-gray-900">
                  {stats.recent}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-8">
        {/* Upcoming Events */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">Upcoming Events</h2>
            <Link
              to="/attendance"
              className="text-primary-600 hover:text-primary-700 text-sm font-medium"
            >
              Mark Attendance →
            </Link>
          </div>
          {upcomingEvents.length > 0 ? (
            <div className="space-y-4">
              {upcomingEvents.map((event) => (
                <div
                  key={event.event_id}
                  className="border-l-4 border-primary-500 pl-4"
                >
                  <h3 className="font-semibold">{event.title}</h3>
                  <p className="text-sm text-gray-600">
                    {format(new Date(event.date), "MMMM dd, yyyy")}
                  </p>
                  {event.description && (
                    <p className="text-sm text-gray-500 mt-1">
                      {event.description}
                    </p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500">No upcoming events</p>
          )}
        </div>

        {/* Recent Attendance */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">Recent Attendance</h2>
            <Link
              to="/attendance/history"
              className="text-primary-600 hover:text-primary-700 text-sm font-medium"
            >
              View All →
            </Link>
          </div>
          {recentAttendance.length > 0 ? (
            <div className="space-y-4">
              {recentAttendance.map((record) => (
                <div
                  key={record.attendance_id}
                  className="flex items-center justify-between border-b pb-3 last:border-0"
                >
                  <div>
                    <h3 className="font-semibold">{record.title}</h3>
                    <p className="text-sm text-gray-600">
                      {format(new Date(record.marked_at), "MMM dd, yyyy HH:mm")}
                    </p>
                  </div>
                  <span className="bg-green-100 text-green-800 text-xs font-semibold px-2 py-1 rounded">
                    Present
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500">No attendance records yet</p>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mt-8 bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Link
            to="/attendance"
            className="bg-primary-600 text-white px-4 py-3 rounded-lg text-center font-medium hover:bg-primary-700 transition"
          >
            Mark Attendance
          </Link>
          <Link
            to="/attendance/history"
            className="bg-gray-100 text-gray-700 px-4 py-3 rounded-lg text-center font-medium hover:bg-gray-200 transition"
          >
            View History
          </Link>
          <Link
            to="/profile"
            className="bg-gray-100 text-gray-700 px-4 py-3 rounded-lg text-center font-medium hover:bg-gray-200 transition"
          >
            Edit Profile
          </Link>
          {user?.role === "admin" && (
            <Link
              to="/admin/dashboard"
              className="bg-purple-600 text-white px-4 py-3 rounded-lg text-center font-medium hover:bg-purple-700 transition"
            >
              Admin Panel
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

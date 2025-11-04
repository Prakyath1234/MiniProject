import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { timetableAPI } from '../api';
import Card from '../components/Card';

const TeacherDashboard = () => {
  const navigate = useNavigate();
  const [timetable, setTimetable] = useState([]);
  const [loading, setLoading] = useState(true);
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    loadTimetable();
  }, []);

  const loadTimetable = async () => {
    try {
      if (user.teacherId) {
        const response = await timetableAPI.getByTeacher(user.teacherId);
        setTimetable(response.data);
      } else {
        // Load all timetable if no teacherId
        const response = await timetableAPI.getAll();
        setTimetable(response.data);
      }
    } catch (error) {
      console.error('Error loading timetable:', error);
    } finally {
      setLoading(false);
    }
  };

  // Organize timetable by day
  const organizedTimetable = timetable.reduce((acc, entry) => {
    if (!acc[entry.day]) {
      acc[entry.day] = [];
    }
    acc[entry.day].push(entry);
    return acc;
  }, {});

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-800 mb-2">
              Welcome, Professor 👩‍🏫
            </h1>
            <p className="text-gray-600">View your teaching schedule</p>
          </div>
          <button
            onClick={() => navigate('/teacher/timetable')}
            className="bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 text-white px-6 py-3 rounded-xl shadow-lg transition transform hover:scale-105"
          >
            📅 View Full Timetable
          </button>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : timetable.length === 0 ? (
          <Card>
            <div className="text-center py-12">
              <div className="text-6xl mb-4">📅</div>
              <h3 className="text-2xl font-bold text-gray-800 mb-2">No Timetable Yet</h3>
              <p className="text-gray-600">Your schedule will appear here once it's generated.</p>
            </div>
          </Card>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {days.map((day) => (
              <Card key={day}>
                <h2 className="text-xl font-bold mb-4 text-center border-b pb-3">
                  {day}
                </h2>
                {organizedTimetable[day] ? (
                  <div className="space-y-3">
                    {organizedTimetable[day]
                      .sort((a, b) => a.timeSlot.localeCompare(b.timeSlot))
                      .map((entry) => (
                        <div
                          key={entry._id}
                          className="bg-gradient-to-br from-blue-50 to-purple-50 p-4 rounded-lg border-l-4 border-blue-500"
                        >
                          <div className="font-semibold text-blue-600 mb-1">
                            {entry.timeSlot}
                          </div>
                          <div className="text-gray-800 font-medium">
                            {entry.subjectName}
                          </div>
                          <div className="text-sm text-gray-600 mt-1">
                            📍 {entry.classroomName} (Capacity: {entry.capacity})
                          </div>
                        </div>
                      ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-400">
                    No classes scheduled
                  </div>
                )}
              </Card>
            ))}
          </div>
        )}

        {/* Weekly Overview */}
        {timetable.length > 0 && (
          <Card className="mt-6">
            <h2 className="text-2xl font-bold mb-4">Weekly Overview</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-blue-50 p-4 rounded-lg">
                <div className="text-3xl font-bold text-blue-600">
                  {timetable.length}
                </div>
                <div className="text-gray-600 mt-1">Total Classes</div>
              </div>
              <div className="bg-purple-50 p-4 rounded-lg">
                <div className="text-3xl font-bold text-purple-600">
                  {new Set(timetable.map((e) => e.subjectId)).size}
                </div>
                <div className="text-gray-600 mt-1">Different Subjects</div>
              </div>
              <div className="bg-green-50 p-4 rounded-lg">
                <div className="text-3xl font-bold text-green-600">
                  {new Set(timetable.map((e) => e.classroomId)).size}
                </div>
                <div className="text-gray-600 mt-1">Different Classrooms</div>
              </div>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
};

export default TeacherDashboard;


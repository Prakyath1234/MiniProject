import React, { useState, useEffect } from 'react';
import { timetableAPI } from '../api';
import Card from '../components/Card';

const TimetableView = () => {
  const [timetable, setTimetable] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTimetable();
  }, []);

  const loadTimetable = async () => {
    try {
      const response = await timetableAPI.getAll();
      setTimetable(response.data);
    } catch (error) {
      console.error('Error loading timetable:', error);
    } finally {
      setLoading(false);
    }
  };

  const timeSlots = ['09:00-10:00', '10:00-11:00', '11:00-12:00', '14:00-15:00', '15:00-16:00'];
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

  // Color mapping for subjects
  const getSubjectColor = (subjectId) => {
    const colors = [
      'bg-blue-100 border-blue-500',
      'bg-purple-100 border-purple-500',
      'bg-green-100 border-green-500',
      'bg-yellow-100 border-yellow-500',
      'bg-pink-100 border-pink-500',
      'bg-indigo-100 border-indigo-500',
      'bg-red-100 border-red-500',
    ];
    return colors[subjectId % colors.length];
  };

  const getEntryForSlot = (day, timeSlot) => {
    return timetable.find(
      (entry) => entry.day === day && entry.timeSlot === timeSlot
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-4xl font-bold text-gray-800 mb-2">📅 Full Timetable</h1>
        <p className="text-gray-600 mb-8">Complete schedule overview</p>

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : timetable.length === 0 ? (
          <Card>
            <div className="text-center py-12">
              <div className="text-6xl mb-4">📅</div>
              <h3 className="text-2xl font-bold text-gray-800 mb-2">No Timetable Available</h3>
              <p className="text-gray-600">Generate a timetable from the admin dashboard.</p>
            </div>
          </Card>
        ) : (
          <Card>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr>
                    <th className="px-4 py-3 text-left bg-gray-100 font-semibold text-gray-700">Time / Day</th>
                    {days.map((day) => (
                      <th key={day} className="px-4 py-3 text-center bg-gray-100 font-semibold text-gray-700 border-l">
                        {day}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {timeSlots.map((timeSlot) => (
                    <tr key={timeSlot} className="border-t">
                      <td className="px-4 py-3 font-semibold text-gray-700 bg-gray-50">
                        {timeSlot}
                      </td>
                      {days.map((day) => {
                        const entry = getEntryForSlot(day, timeSlot);
                        return (
                          <td
                            key={`${day}-${timeSlot}`}
                            className="px-4 py-3 border-l h-24 min-h-[6rem]"
                          >
                            {entry ? (
                              <div className={`p-3 rounded-lg border-l-4 ${getSubjectColor(entry.subjectId)}`}>
                                <div className="font-semibold text-gray-900 mb-1">
                                  {entry.subjectName}
                                </div>
                                <div className="text-sm text-gray-700 mb-1">
                                  👨‍🏫 {entry.teacherName}
                                </div>
                                <div className="text-sm text-gray-600">
                                  📍 {entry.classroomName}
                                </div>
                              </div>
                            ) : (
                              <div className="text-gray-300 text-center">-</div>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
};

export default TimetableView;



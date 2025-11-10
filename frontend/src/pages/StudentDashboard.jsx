import React, { useState, useEffect } from 'react';
import { timetableAPI, studentsAPI, breaksAPI } from '../api';
import Card from '../components/Card';

const StudentDashboard = () => {
  const [timetable, setTimetable] = useState([]);
  const [breaks, setBreaks] = useState([]);
  const [studentInfo, setStudentInfo] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [timetableRes, breaksRes, studentRes] = await Promise.all([
        timetableAPI.getMyClass(),
        breaksAPI.getMyClass(),
        studentsAPI.getMyInfo()
      ]);
      setTimetable(timetableRes.data);
      setBreaks(breaksRes.data);
      setStudentInfo(studentRes.data);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Get all unique time slots from both timetable and breaks
  const getAllTimeSlots = () => {
    const slots = new Set();
    timetable.forEach(entry => slots.add(entry.timeSlot));
    breaks.forEach(breakItem => slots.add(breakItem.timeSlot));
    
    // Default time slots if no data
    if (slots.size === 0) {
      return ['09:00-10:00', '10:00-11:00', '11:00-12:00', '12:00-13:00', '13:00-14:00', '14:00-15:00', '15:00-16:00'];
    }
    
    // Sort time slots
    return Array.from(slots).sort();
  };
  
  const timeSlots = getAllTimeSlots();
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
    // First check if there's a break for this slot
    const breakEntry = breaks.find(
      (breakItem) => breakItem.day === day && breakItem.timeSlot === timeSlot
    );
    if (breakEntry) {
      return { ...breakEntry, isBreak: true };
    }
    // Otherwise check for regular timetable entry
    const timetableEntry = timetable.find(
      (entry) => entry.day === day && entry.timeSlot === timeSlot
    );
    return timetableEntry;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            Welcome, Student 👨‍🎓
          </h1>
          {studentInfo && (
            <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
              <p className="text-gray-700">
                <span className="font-semibold">Name:</span> {studentInfo.name} | 
                <span className="font-semibold ml-4">Student ID:</span> {studentInfo.studentId} | 
                <span className="font-semibold ml-4">Branch:</span> {studentInfo.branchName ? `${studentInfo.branchCode} - ${studentInfo.branchName}` : 'N/A'} | 
                <span className="font-semibold ml-4">Class:</span> {studentInfo.className} {studentInfo.section ? `(Sec ${studentInfo.section})` : ''}
              </p>
            </div>
          )}
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : timetable.length === 0 ? (
          <Card>
            <div className="text-center py-12">
              <div className="text-6xl mb-4">📅</div>
              <h3 className="text-2xl font-bold text-gray-800 mb-2">No Timetable Available</h3>
              <p className="text-gray-600">Your class timetable hasn't been generated yet.</p>
            </div>
          </Card>
        ) : (
          <Card>
            <h2 className="text-2xl font-bold text-gray-800 mb-6">
              My Class Timetable - {studentInfo?.branchName ? `${studentInfo.branchCode} - ${studentInfo.className}` : studentInfo?.className} {studentInfo?.section ? `(Sec ${studentInfo.section})` : ''}
            </h2>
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
                              entry.isBreak ? (
                                <div className="p-3 rounded-lg border-l-4 bg-amber-50 border-amber-400">
                                  <div className="font-semibold text-amber-900 mb-1 flex items-center gap-2">
                                    <span>☕</span>
                                    <span>{entry.breakType}</span>
                                  </div>
                                  {entry.description && (
                                    <div className="text-sm text-amber-700">
                                      {entry.description}
                                    </div>
                                  )}
                                </div>
                              ) : (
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
                              )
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

export default StudentDashboard;


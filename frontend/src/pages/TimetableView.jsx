import React, { useState, useEffect } from 'react';
import { timetableAPI, classroomsAPI, branchesAPI, breaksAPI } from '../api';
import Card from '../components/Card';

const TimetableView = () => {
  const [timetable, setTimetable] = useState([]);
  const [breaks, setBreaks] = useState([]);
  const [classrooms, setClassrooms] = useState([]);
  const [branches, setBranches] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedBranch, setSelectedBranch] = useState('');
  const [loading, setLoading] = useState(true);
  const user = JSON.parse(localStorage.getItem('user') || 'null');

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (selectedBranch) {
      loadClassrooms(selectedBranch);
    } else {
      loadClassrooms();
    }
  }, [selectedBranch]);

  useEffect(() => {
    if (selectedClass) {
      loadTimetable(selectedClass);
    } else if (selectedBranch) {
      loadTimetable(null, selectedBranch);
    } else {
      loadTimetable();
    }
  }, [selectedClass, selectedBranch]);

  const loadData = async () => {
    try {
      if (user?.role === 'student') {
        // Students see only their class timetable and breaks
        const [timetableRes, breaksRes] = await Promise.all([
          timetableAPI.getMyClass(),
          breaksAPI.getMyClass()
        ]);
        setTimetable(timetableRes.data);
        setBreaks(breaksRes.data);
      } else {
        // Admin and teachers can see all or filter by branch/class
        const [timetableRes, breaksRes, classroomsRes, branchesRes] = await Promise.all([
          timetableAPI.getAll(),
          breaksAPI.getAll(),
          classroomsAPI.getAll(),
          branchesAPI.getAll()
        ]);
        setTimetable(timetableRes.data);
        setBreaks(breaksRes.data);
        setClassrooms(classroomsRes.data);
        setBranches(branchesRes.data);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadClassrooms = async (branchId = null) => {
    try {
      const response = await classroomsAPI.getAll(branchId);
      setClassrooms(response.data);
    } catch (error) {
      console.error('Error loading classrooms:', error);
    }
  };

  const loadTimetable = async (classId = null, branchId = null) => {
    try {
      setLoading(true);
      let timetableResponse, breaksResponse;
      if (classId) {
        timetableResponse = await timetableAPI.getByClass(classId);
        breaksResponse = await breaksAPI.getByClass(classId);
      } else {
        timetableResponse = await timetableAPI.getAll(classId, branchId);
        breaksResponse = await breaksAPI.getAll(classId);
      }
      setTimetable(timetableResponse.data);
      setBreaks(breaksResponse.data);
    } catch (error) {
      console.error('Error loading timetable:', error);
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

  const handleDownload = async () => {
    try {
      const response = await timetableAPI.download();
      const blob = new Blob([response.data], { type: 'text/csv;charset=utf-8;' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'timetable.csv');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Failed to download timetable:', error);
      alert('Failed to download timetable');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-end justify-between gap-4 mb-2">
          <div>
            <h1 className="text-4xl font-bold text-gray-800">📅 Timetable</h1>
            <p className="text-gray-600">
              {user?.role === 'student' 
                ? 'Your class schedule' 
                : selectedClass 
                  ? `Timetable for ${classrooms.find(c => c._id === parseInt(selectedClass))?.branchName ? `${classrooms.find(c => c._id === parseInt(selectedClass))?.branchCode} - ${classrooms.find(c => c._id === parseInt(selectedClass))?.name} (Sec ${classrooms.find(c => c._id === parseInt(selectedClass))?.section})` : classrooms.find(c => c._id === parseInt(selectedClass))?.name || 'selected class'}` 
                  : selectedBranch
                    ? `Timetable for ${branches.find(b => b._id === parseInt(selectedBranch))?.name || 'selected branch'}`
                    : 'Complete schedule overview'}
            </p>
          </div>
          <div className="flex gap-2">
            {user?.role === 'admin' && branches.length > 0 && (
              <select
                value={selectedBranch}
                onChange={(e) => {
                  setSelectedBranch(e.target.value);
                  setSelectedClass(''); // Reset class selection when branch changes
                }}
                className="px-4 py-2 border rounded-lg bg-white"
              >
                <option value="">All Branches</option>
                {branches.map(b => (
                  <option key={b._id} value={b._id}>{b.code} - {b.name}</option>
                ))}
              </select>
            )}
            {user?.role === 'admin' && classrooms.length > 0 && (
              <select
                value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value)}
                className="px-4 py-2 border rounded-lg bg-white"
              >
                <option value="">All Classes</option>
                {classrooms.map(c => (
                  <option key={c._id} value={c._id}>
                    {c.branchName ? `${c.branchCode} - ${c.name} (Sec ${c.section})` : c.name}
                  </option>
                ))}
              </select>
            )}
            {!loading && timetable.length > 0 && user?.role !== 'student' && (
              <button
                onClick={handleDownload}
                className="inline-flex items-center px-4 py-2 rounded-md bg-blue-600 text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                ⬇️ Download CSV
              </button>
            )}
          </div>
        </div>
        <div className="h-6" />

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

export default TimetableView;




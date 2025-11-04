import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { teachersAPI, subjectsAPI, classroomsAPI, timetableAPI } from '../api';
import Card from '../components/Card';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [teachers, setTeachers] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [classrooms, setClassrooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeModal, setActiveModal] = useState(null);

  // Modal state
  const [teacherForm, setTeacherForm] = useState({ name: '', department: '', email: '' });
  const [subjectForm, setSubjectForm] = useState({ name: '', credits: '', hoursPerWeek: '' });
  const [classroomForm, setClassroomForm] = useState({ name: '', capacity: '' });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [teachersRes, subjectsRes, classroomsRes] = await Promise.all([
        teachersAPI.getAll(),
        subjectsAPI.getAll(),
        classroomsAPI.getAll()
      ]);
      setTeachers(teachersRes.data);
      setSubjects(subjectsRes.data);
      setClassrooms(classroomsRes.data);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateTimetable = async () => {
    try {
      const response = await timetableAPI.generate();
      alert(response.data.message);
    } catch (error) {
      alert(error.response?.data?.error || 'Failed to generate timetable');
    }
  };

  const handleAddTeacher = async (e) => {
    e.preventDefault();
    try {
      await teachersAPI.create(teacherForm);
      setActiveModal(null);
      setTeacherForm({ name: '', department: '', email: '' });
      loadData();
      alert('Teacher added successfully!');
    } catch (error) {
      alert(error.response?.data?.error || 'Failed to add teacher');
    }
  };

  const handleAddSubject = async (e) => {
    e.preventDefault();
    try {
      await subjectsAPI.create(subjectForm);
      setActiveModal(null);
      setSubjectForm({ name: '', credits: '', hoursPerWeek: '' });
      loadData();
      alert('Subject added successfully!');
    } catch (error) {
      alert(error.response?.data?.error || 'Failed to add subject');
    }
  };

  const handleAddClassroom = async (e) => {
    e.preventDefault();
    try {
      await classroomsAPI.create(classroomForm);
      setActiveModal(null);
      setClassroomForm({ name: '', capacity: '' });
      loadData();
      alert('Classroom added successfully!');
    } catch (error) {
      alert(error.response?.data?.error || 'Failed to add classroom');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-4xl font-bold text-gray-800 mb-2">
          Welcome, Admin 👨‍💼
        </h1>
        <p className="text-gray-600 mb-8">Manage your timetable system</p>

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : (
          <>
            {/* Action Buttons */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              <button
                onClick={() => setActiveModal('teacher')}
                className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white p-6 rounded-xl shadow-lg transition transform hover:scale-105 text-left"
              >
                <div className="text-4xl mb-2">👨‍🏫</div>
                <div className="text-xl font-bold">Add Teacher</div>
                <div className="text-blue-100 text-sm mt-2">Register a new teacher</div>
              </button>

              <button
                onClick={() => setActiveModal('subject')}
                className="bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white p-6 rounded-xl shadow-lg transition transform hover:scale-105 text-left"
              >
                <div className="text-4xl mb-2">📚</div>
                <div className="text-xl font-bold">Add Subject</div>
                <div className="text-purple-100 text-sm mt-2">Create a new subject</div>
              </button>

              <button
                onClick={() => setActiveModal('classroom')}
                className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white p-6 rounded-xl shadow-lg transition transform hover:scale-105 text-left"
              >
                <div className="text-4xl mb-2">🏫</div>
                <div className="text-xl font-bold">Add Classroom</div>
                <div className="text-green-100 text-sm mt-2">Register a new room</div>
              </button>

              <button
                onClick={handleGenerateTimetable}
                className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white p-6 rounded-xl shadow-lg transition transform hover:scale-105 text-left"
              >
                <div className="text-4xl mb-2">⏰</div>
                <div className="text-xl font-bold">Generate Timetable</div>
                <div className="text-orange-100 text-sm mt-2">Auto-generate schedule</div>
              </button>

              <button
                onClick={() => navigate('/admin/timetable')}
                className="bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 text-white p-6 rounded-xl shadow-lg transition transform hover:scale-105 text-left"
              >
                <div className="text-4xl mb-2">📅</div>
                <div className="text-xl font-bold">View Timetable</div>
                <div className="text-indigo-100 text-sm mt-2">View full schedule</div>
              </button>
            </div>

            {/* Statistics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <Card>
                <h3 className="text-2xl font-bold text-blue-600">{teachers.length}</h3>
                <p className="text-gray-600 mt-1">Total Teachers</p>
              </Card>
              <Card>
                <h3 className="text-2xl font-bold text-purple-600">{subjects.length}</h3>
                <p className="text-gray-600 mt-1">Total Subjects</p>
              </Card>
              <Card>
                <h3 className="text-2xl font-bold text-green-600">{classrooms.length}</h3>
                <p className="text-gray-600 mt-1">Total Classrooms</p>
              </Card>
            </div>

            {/* Teachers Table */}
            <Card className="mb-6">
              <h2 className="text-2xl font-bold mb-4 text-gray-800">Teachers</h2>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="px-4 py-3 text-left">Name</th>
                      <th className="px-4 py-3 text-left">Department</th>
                      <th className="px-4 py-3 text-left">Email</th>
                    </tr>
                  </thead>
                  <tbody>
                    {teachers.map((teacher) => (
                      <tr key={teacher._id} className="border-t hover:bg-gray-50">
                        <td className="px-4 py-3">{teacher.name}</td>
                        <td className="px-4 py-3">{teacher.department}</td>
                        <td className="px-4 py-3">{teacher.email}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>

            {/* Subjects Table */}
            <Card className="mb-6">
              <h2 className="text-2xl font-bold mb-4 text-gray-800">Subjects</h2>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="px-4 py-3 text-left">Name</th>
                      <th className="px-4 py-3 text-left">Credits</th>
                      <th className="px-4 py-3 text-left">Hours/Week</th>
                    </tr>
                  </thead>
                  <tbody>
                    {subjects.map((subject) => (
                      <tr key={subject._id} className="border-t hover:bg-gray-50">
                        <td className="px-4 py-3">{subject.name}</td>
                        <td className="px-4 py-3">{subject.credits}</td>
                        <td className="px-4 py-3">{subject.hoursPerWeek}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>

            {/* Classrooms Table */}
            <Card>
              <h2 className="text-2xl font-bold mb-4 text-gray-800">Classrooms</h2>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="px-4 py-3 text-left">Name</th>
                      <th className="px-4 py-3 text-left">Capacity</th>
                    </tr>
                  </thead>
                  <tbody>
                    {classrooms.map((classroom) => (
                      <tr key={classroom._id} className="border-t hover:bg-gray-50">
                        <td className="px-4 py-3">{classroom.name}</td>
                        <td className="px-4 py-3">{classroom.capacity}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </>
        )}
      </div>

      {/* Teacher Modal */}
      {activeModal === 'teacher' && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-8 max-w-md w-full">
            <h2 className="text-2xl font-bold mb-4">Add Teacher</h2>
            <form onSubmit={handleAddTeacher} className="space-y-4">
              <input
                type="text"
                placeholder="Teacher Name"
                className="w-full px-4 py-2 border rounded-lg"
                value={teacherForm.name}
                onChange={(e) => setTeacherForm({ ...teacherForm, name: e.target.value })}
                required
              />
              <input
                type="text"
                placeholder="Department"
                className="w-full px-4 py-2 border rounded-lg"
                value={teacherForm.department}
                onChange={(e) => setTeacherForm({ ...teacherForm, department: e.target.value })}
                required
              />
              <input
                type="email"
                placeholder="Email"
                className="w-full px-4 py-2 border rounded-lg"
                value={teacherForm.email}
                onChange={(e) => setTeacherForm({ ...teacherForm, email: e.target.value })}
                required
              />
              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="flex-1 bg-gray-200 text-gray-800 py-2 rounded-lg font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-blue-600 text-white py-2 rounded-lg font-semibold hover:bg-blue-700"
                >
                  Add
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Subject Modal */}
      {activeModal === 'subject' && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-8 max-w-md w-full">
            <h2 className="text-2xl font-bold mb-4">Add Subject</h2>
            <form onSubmit={handleAddSubject} className="space-y-4">
              <input
                type="text"
                placeholder="Subject Name"
                className="w-full px-4 py-2 border rounded-lg"
                value={subjectForm.name}
                onChange={(e) => setSubjectForm({ ...subjectForm, name: e.target.value })}
                required
              />
              <input
                type="number"
                placeholder="Credits"
                className="w-full px-4 py-2 border rounded-lg"
                value={subjectForm.credits}
                onChange={(e) => setSubjectForm({ ...subjectForm, credits: e.target.value })}
                required
              />
              <input
                type="number"
                placeholder="Hours Per Week"
                className="w-full px-4 py-2 border rounded-lg"
                value={subjectForm.hoursPerWeek}
                onChange={(e) => setSubjectForm({ ...subjectForm, hoursPerWeek: e.target.value })}
                required
              />
              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="flex-1 bg-gray-200 text-gray-800 py-2 rounded-lg font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-purple-600 text-white py-2 rounded-lg font-semibold hover:bg-purple-700"
                >
                  Add
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Classroom Modal */}
      {activeModal === 'classroom' && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-8 max-w-md w-full">
            <h2 className="text-2xl font-bold mb-4">Add Classroom</h2>
            <form onSubmit={handleAddClassroom} className="space-y-4">
              <input
                type="text"
                placeholder="Classroom Name"
                className="w-full px-4 py-2 border rounded-lg"
                value={classroomForm.name}
                onChange={(e) => setClassroomForm({ ...classroomForm, name: e.target.value })}
                required
              />
              <input
                type="number"
                placeholder="Capacity"
                className="w-full px-4 py-2 border rounded-lg"
                value={classroomForm.capacity}
                onChange={(e) => setClassroomForm({ ...classroomForm, capacity: e.target.value })}
                required
              />
              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="flex-1 bg-gray-200 text-gray-800 py-2 rounded-lg font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-green-600 text-white py-2 rounded-lg font-semibold hover:bg-green-700"
                >
                  Add
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;


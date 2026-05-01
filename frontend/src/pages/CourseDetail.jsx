import { useEffect, useState, useContext } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { AuthContext } from '../contexts/AuthContext';
import { Play, FileText, Video, Radio, FileQuestion, Plus, Upload, Trash2, MessageSquare, CheckCircle2 } from 'lucide-react';
import DiscussionForum from '../components/DiscussionForum';

export default function CourseDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState([]);
  const { user } = useContext(AuthContext);

  const fetchCourse = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/courses/${id}`);
      setCourse(res.data.data);
      
      // Fetch user progress if student
      if (user?.role === 'student') {
        const progressRes = await axios.get(`http://localhost:5000/api/progress/course/${id}`);
        setProgress(progressRes.data.data);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load course');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourse();
  }, [id]);

  const isOwner = user?.role === 'faculty' && course?.faculty?._id === user?._id;

  const handleAddModule = async () => {
    const title = window.prompt("Enter Module Title:");
    if (!title) return;
    try {
      await axios.post(`http://localhost:5000/api/modules/${course._id}`, { title });
      toast.success('Module added');
      fetchCourse();
    } catch (err) {
      toast.error('Failed to add module');
    }
  };

  const handleUploadLecture = async (moduleId, file) => {
    if (!file) return;
    const title = window.prompt("Enter Lecture Title:");
    if (!title) return;
    
    const formData = new FormData();
    formData.append('file', file);
    formData.append('title', title);

    try {
      await axios.post(`http://localhost:5000/api/modules/${moduleId}/lectures`, formData);
      toast.success('Lecture uploaded');
      fetchCourse();
    } catch (err) {
      toast.error('Failed to upload lecture');
    }
  };

  const handleStartLive = async (moduleId) => {
    const topic = window.prompt("Enter Live Session Topic:");
    if (!topic) return;
    try {
      await axios.post(`http://localhost:5000/api/modules/${moduleId}/live`, { topic });
      toast.success('Live session started');
      fetchCourse();
    } catch (err) {
      toast.error('Failed to start live session');
    }
  };

  const handleCreateTest = (moduleId) => {
    navigate(`/test-create/${moduleId}`);
  };

  const handleDeleteModule = async (moduleId) => {
    if (!window.confirm("Are you sure you want to delete this module and all its content?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/modules/${moduleId}`);
      toast.success('Module deleted');
      fetchCourse();
    } catch (err) {
      toast.error('Failed to delete module');
    }
  };

  const handleDeleteLecture = async (lectureId) => {
    if (!window.confirm("Delete this lecture?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/modules/lectures/${lectureId}`);
      toast.success('Lecture deleted');
      fetchCourse();
    } catch (err) {
      toast.error('Failed to delete lecture');
    }
  };

  const handleDeleteLiveClass = async (sessionId) => {
    if (!window.confirm("Delete this live session?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/modules/live/${sessionId}`);
      toast.success('Live session deleted');
      fetchCourse();
    } catch (err) {
      toast.error('Failed to delete live session');
    }
  };

  const handleDeleteTest = async (testId) => {
    if (!window.confirm("Delete this test?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/tests/${testId}`);
      toast.success('Test deleted');
      fetchCourse();
    } catch (err) {
      toast.error('Failed to delete test');
    }
  };

  const handleMarkCompleted = async (lectureId) => {
    if (user?.role !== 'student') return;
    try {
      await axios.post(`http://localhost:5000/api/progress/lecture/${lectureId}`);
      // Update local progress state
      if (!progress.find(p => p.lecture === lectureId)) {
        setProgress([...progress, { lecture: lectureId, completed: true }]);
      }
    } catch (err) {
      console.error('Failed to mark as completed', err);
    }
  };

  const isCompleted = (lectureId) => {
    return progress.some(p => p.lecture === lectureId && p.completed);
  };

  const handlePrintPDF = async (testId) => {
    try {
      const res = await axios.get(`http://localhost:5000/api/tests/${testId}`);
      const test = res.data.data;
      
      const printWindow = window.open('', '_blank');
      printWindow.document.write(`
        <html>
          <head>
            <title>${test.title} - Teacher Copy</title>
            <style>
              body { font-family: 'Inter', system-ui, sans-serif; padding: 50px; color: #111; line-height: 1.5; }
              .header { text-align: center; border-bottom: 4px solid #4f46e5; padding-bottom: 20px; margin-bottom: 40px; }
              .header h1 { font-size: 32px; color: #4f46e5; margin: 0; text-transform: uppercase; letter-spacing: 1px; }
              .info { display: flex; justify-content: space-between; margin-top: 15px; font-weight: bold; color: #4b5563; font-size: 14px; }
              .q-container { margin-bottom: 30px; page-break-inside: avoid; border-left: 4px solid #e5e7eb; padding-left: 20px; }
              .q-text { font-size: 18px; font-weight: 700; margin-bottom: 12px; color: #1f2937; }
              .options-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-left: 10px; }
              .opt { font-size: 15px; color: #4b5563; }
              .ans-key { margin-top: 12px; color: #059669; font-weight: 800; font-size: 13px; background: #ecfdf5; padding: 4px 10px; border-radius: 4px; width: fit-content; }
              .footer { margin-top: 50px; text-align: center; font-size: 12px; color: #9ca3af; border-top: 1px solid #eee; padding-top: 20px; }
              @media print {
                body { padding: 20px; }
                .no-print { display: none; }
              }
            </style>
          </head>
          <body>
            <div class="header">
              <h1>${test.title}</h1>
              <div class="info">
                <span>Total Questions: ${test.questions.length}</span>
                <span>Time: ${test.duration} Minutes</span>
                <span>Neg. Marking: -${test.negativeMarking}</span>
              </div>
            </div>
            ${test.questions.map((q, i) => `
              <div class="q-container">
                <div class="q-text">${i + 1}. ${q.questionText}</div>
                <div class="options-grid">
                  ${q.options.map((opt, oi) => `
                    <div class="opt"><b>${String.fromCharCode(65 + oi)})</b> ${opt}</div>
                  `).join('')}
                </div>
                <div class="ans-key">✓ Correct Answer: ${String.fromCharCode(65 + q.correctAnswerIndex)}) ${q.options[q.correctAnswerIndex]}</div>
              </div>
            `).join('')}
            <div class="footer">
              Generated by LMS Portal | Faculty Review Copy | ${new Date().toLocaleDateString()}
            </div>
            <script>
              window.onload = () => { 
                setTimeout(() => {
                  window.print(); 
                  window.close();
                }, 500);
              };
            </script>
          </body>
        </html>
      `);
      printWindow.document.close();
    } catch (err) {
      toast.error('Failed to generate preview');
    }
  };

  if (loading) return <div className="p-10 text-center">Loading course details...</div>;
  if (!course) return <div className="p-10 text-center">Course not found or access denied.</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
      <div className="bg-indigo-600 rounded-2xl p-8 mb-8 text-white shadow-lg">
        <h1 className="text-3xl font-bold mb-2">{course.title}</h1>
        <p className="text-indigo-100 mb-4">{course.description}</p>
        <p className="text-sm font-medium bg-indigo-700 inline-block px-3 py-1 rounded-full">
          Instructor: {course.faculty?.name}
        </p>
      </div>

      <div className="space-y-6">
        <div className="flex justify-between items-center mb-4 border-b pb-2">
          <h2 className="text-2xl font-bold text-gray-900">Course Modules</h2>
          {isOwner && (
            <button onClick={handleAddModule} className="bg-indigo-600 text-white px-4 py-2 rounded flex items-center text-sm hover:bg-indigo-700">
              <Plus className="h-4 w-4 mr-2" /> Add Module
            </button>
          )}
        </div>
        {course.modules.length === 0 ? (
          <p className="text-gray-500 italic">No modules added yet.</p>
        ) : (
          course.modules.map((mod, index) => (
            <div key={mod._id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <div className="bg-gray-50 px-6 py-4 border-b border-gray-200 flex items-center justify-between">
                <div className="flex items-center">
                  <div className="bg-indigo-100 text-indigo-700 h-8 w-8 rounded-full flex items-center justify-center font-bold mr-3">
                    {index + 1}
                  </div>
                  <h3 className="text-xl font-semibold text-gray-800 mr-4">{mod.title}</h3>
                  {isOwner && (
                    <button onClick={() => handleDeleteModule(mod._id)} className="text-red-500 hover:text-red-700 bg-red-50 hover:bg-red-100 p-1.5 rounded-md transition">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
                {isOwner && (
                  <div className="flex space-x-2">
                    <label className="cursor-pointer bg-blue-100 text-blue-700 px-3 py-1 rounded text-xs font-semibold hover:bg-blue-200">
                      <Upload className="h-3 w-3 inline mr-1" /> Lecture
                      <input type="file" className="hidden" onChange={(e) => handleUploadLecture(mod._id, e.target.files[0])} />
                    </label>
                    <button onClick={() => handleStartLive(mod._id)} className="bg-red-100 text-red-700 px-3 py-1 rounded text-xs font-semibold hover:bg-red-200">
                      + Live Class
                    </button>
                    <button onClick={() => handleCreateTest(mod._id)} className="bg-green-100 text-green-700 px-3 py-1 rounded text-xs font-semibold hover:bg-green-200">
                      + Test
                    </button>
                  </div>
                )}
              </div>
              
              <div className="p-6">
                <div className="grid md:grid-cols-2 gap-8">
                  {/* Lectures */}
                  <div>
                    <h4 className="font-semibold text-gray-700 mb-3 flex items-center text-sm uppercase tracking-wider"><Video className="mr-2 h-4 w-4" /> Lectures</h4>
                    {mod.lectures.length > 0 ? (
                      <ul className="space-y-2">
                        {mod.lectures.map(lecture => (
                          <li key={lecture._id} className="flex items-center p-3 hover:bg-gray-50 rounded-lg transition border border-transparent hover:border-gray-100">
                            <div className="flex items-center flex-1 min-w-0">
                              {lecture.fileType?.includes('video') ? <Play className="h-5 w-5 text-indigo-500 mr-3 flex-shrink-0" /> : <FileText className="h-5 w-5 text-blue-500 mr-3 flex-shrink-0" />}
                              <a 
                                href={`http://localhost:5000${lecture.fileUrl}`} 
                                target="_blank" 
                                rel="noreferrer" 
                                onClick={() => handleMarkCompleted(lecture._id)}
                                className={`text-gray-700 hover:text-indigo-600 font-medium truncate ${isCompleted(lecture._id) ? 'text-gray-400' : ''}`}
                              >
                                {lecture.title}
                              </a>
                            </div>
                            {isCompleted(lecture._id) && (
                              <CheckCircle2 className="h-5 w-5 text-green-500 ml-2" />
                            )}
                            {isOwner && (
                              <button onClick={() => handleDeleteLecture(lecture._id)} className="text-gray-400 hover:text-red-500 transition ml-2">
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </li>
                        ))}
                      </ul>
                    ) : <p className="text-sm text-gray-400">No lectures.</p>}
                  </div>

                  <div>
                    {/* Live Sessions */}
                    <div className="mb-6">
                      <h4 className="font-semibold text-gray-700 mb-3 flex items-center text-sm uppercase tracking-wider"><Radio className="mr-2 h-4 w-4" /> Live Classes</h4>
                      {mod.liveSessions.length > 0 ? (
                        <ul className="space-y-2">
                          {mod.liveSessions.map(session => (
                            <li key={session._id} className="flex items-center justify-between p-3 bg-red-50 border border-red-100 rounded-lg">
                              <span className="font-medium text-red-800 flex items-center">
                                <span className={`h-2 w-2 rounded-full mr-2 ${session.isActive ? 'bg-red-500 animate-pulse' : 'bg-gray-400'}`}></span>
                                {session.topic}
                              </span>
                              {session.isActive ? (
                                <Link to={`/live/${session.roomId}`} className="text-xs bg-red-600 text-white px-3 py-1.5 rounded-md font-semibold hover:bg-red-700 transition">
                                  Join Live
                                </Link>
                              ) : (
                                <span className="text-xs text-gray-500 font-medium">Ended</span>
                              )}
                              {isOwner && (
                                <button onClick={() => handleDeleteLiveClass(session._id)} className="text-red-400 hover:text-red-600 transition ml-3">
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </li>
                          ))}
                        </ul>
                      ) : <p className="text-sm text-gray-400">No live sessions.</p>}
                    </div>

                    {/* Tests */}
                    <div>
                      <h4 className="font-semibold text-gray-700 mb-3 flex items-center text-sm uppercase tracking-wider"><FileQuestion className="mr-2 h-4 w-4" /> Assessments</h4>
                      {mod.tests.length > 0 ? (
                        <ul className="space-y-2">
                          {mod.tests.map(test => (
                            <li key={test._id} className="flex items-center justify-between p-3 border border-gray-100 rounded-lg hover:border-indigo-100 transition">
                              <span className="font-medium text-gray-700">{test.title}</span>
                              <div className="flex space-x-2">
                                {isOwner && (
                                  <Link to={`/test-results/${test._id}`} className="text-xs bg-gray-100 text-gray-700 px-3 py-1.5 rounded-md font-semibold hover:bg-gray-200 transition">
                                    Results
                                  </Link>
                                )}
                                {!isOwner && (
                                  <Link to={`/test/${test._id}`} className="text-xs bg-indigo-50 text-indigo-700 border border-indigo-200 px-3 py-1.5 rounded-md font-semibold hover:bg-indigo-100 transition">
                                    Attempt Test
                                  </Link>
                                )}
                                {isOwner && (
                                  <button onClick={() => handlePrintPDF(test._id)} className="text-xs bg-red-50 text-red-700 border border-red-200 px-3 py-1.5 rounded-md font-semibold hover:bg-red-100 transition" title="View/Download PDF Paper">
                                    <FileText className="w-3 h-3 mr-1" /> View PDF
                                  </button>
                                )}
                                {isOwner && (
                                  <button onClick={() => handleDeleteTest(test._id)} className="text-gray-400 hover:text-red-500 transition ml-1 p-1">
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                )}
                              </div>
                            </li>
                          ))}
                        </ul>
                      ) : <p className="text-sm text-gray-400">No tests.</p>}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
      <div className="mt-12">
        <DiscussionForum courseId={id} />
      </div>
    </div>
  );
}

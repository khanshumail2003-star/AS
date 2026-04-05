import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { GraduationCap, ArrowLeft, BookOpen, Calendar, ClipboardList, Users, Plus, Trash2, CheckCircle2, Circle, Loader2 } from 'lucide-react';
import { db, auth, collection, addDoc, onSnapshot, query, orderBy, deleteDoc, doc, updateDoc, Timestamp, OperationType, handleFirestoreError } from '../lib/firebase';
import { cn } from '../lib/utils';

interface Task {
  id: string;
  title: string;
  status: 'pending' | 'in-progress' | 'completed';
  createdAt: any;
}

interface StudentHubProps {
  onBack: () => void;
}

export default function StudentHub({ onBack }: StudentHubProps) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);

  useEffect(() => {
    if (!auth.currentUser) return;

    const tasksRef = collection(db, 'users', auth.currentUser.uid, 'tasks');
    const q = query(tasksRef, orderBy('createdAt', 'desc'));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const taskList = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Task[];
      setTasks(taskList);
      setIsLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, `users/${auth.currentUser?.uid}/tasks`);
    });

    return () => unsubscribe();
  }, []);

  const addTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim() || !auth.currentUser) return;

    setIsAdding(true);
    try {
      const tasksRef = collection(db, 'users', auth.currentUser.uid, 'tasks');
      await addDoc(tasksRef, {
        userId: auth.currentUser.uid,
        title: newTaskTitle.trim(),
        status: 'pending',
        createdAt: Timestamp.now()
      });
      setNewTaskTitle('');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `users/${auth.currentUser?.uid}/tasks`);
    } finally {
      setIsAdding(false);
    }
  };

  const toggleTask = async (task: Task) => {
    if (!auth.currentUser) return;
    const newStatus = task.status === 'completed' ? 'pending' : 'completed';
    try {
      const taskRef = doc(db, 'users', auth.currentUser.uid, 'tasks', task.id);
      await updateDoc(taskRef, { status: newStatus });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${auth.currentUser?.uid}/tasks/${task.id}`);
    }
  };

  const deleteTask = async (taskId: string) => {
    if (!auth.currentUser) return;
    try {
      const taskRef = doc(db, 'users', auth.currentUser.uid, 'tasks', taskId);
      await deleteDoc(taskRef);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `users/${auth.currentUser?.uid}/tasks/${taskId}`);
    }
  };

  const tools = [
    { title: 'Study Planner', icon: <Calendar className="w-6 h-6" />, color: 'bg-blue-500/20 text-blue-400' },
    { title: 'AI Note Taker', icon: <BookOpen className="w-6 h-6" />, color: 'bg-purple-500/20 text-purple-400' },
    { title: 'Study Groups', icon: <Users className="w-6 h-6" />, color: 'bg-amber-500/20 text-amber-400' },
  ];

  return (
    <div className="flex flex-col h-full max-w-4xl mx-auto bg-black/20 rounded-3xl overflow-hidden border border-purple-500/20 backdrop-blur-md">
      <header className="p-4 border-b border-purple-500/20 flex items-center justify-between bg-purple-500/5">
        <button 
          onClick={onBack}
          className="p-2 hover:bg-purple-500/10 rounded-full transition-colors text-purple-400/70"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
        <div className="flex items-center gap-3">
          <div className="p-2 bg-purple-500/20 rounded-xl">
            <GraduationCap className="w-6 h-6 text-purple-400" />
          </div>
          <h2 className="text-xl font-bold text-white">Student Hub</h2>
        </div>
        <div className="w-10" />
      </header>

      <div className="flex-1 overflow-y-auto p-8 space-y-12">
        {/* Task Manager Section */}
        <section className="space-y-6">
          <div className="flex items-center gap-3 mb-6">
            <ClipboardList className="w-6 h-6 text-emerald-400" />
            <h3 className="text-2xl font-bold text-white">Task Manager</h3>
          </div>

          <form onSubmit={addTask} className="flex gap-2">
            <input
              type="text"
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              placeholder="Add a new study task..."
              className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/20 focus:outline-none focus:border-purple-500/50 transition-all"
            />
            <button
              type="submit"
              disabled={isAdding || !newTaskTitle.trim()}
              className="p-3 bg-purple-500 hover:bg-purple-600 disabled:opacity-50 rounded-xl text-white transition-all"
            >
              {isAdding ? <Loader2 className="w-6 h-6 animate-spin" /> : <Plus className="w-6 h-6" />}
            </button>
          </form>

          <div className="space-y-3">
            {isLoading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="w-8 h-8 text-purple-500 animate-spin" />
              </div>
            ) : tasks.length === 0 ? (
              <div className="text-center py-8 text-white/30 border border-dashed border-white/10 rounded-2xl">
                No tasks yet. Start by adding one above!
              </div>
            ) : (
              <AnimatePresence initial={false}>
                {tasks.map((task) => (
                  <motion.div
                    key={task.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/10 group"
                  >
                    <div className="flex items-center gap-4">
                      <button 
                        onClick={() => toggleTask(task)}
                        className="text-purple-400 hover:text-purple-300 transition-colors"
                      >
                        {task.status === 'completed' ? <CheckCircle2 className="w-6 h-6" /> : <Circle className="w-6 h-6" />}
                      </button>
                      <span className={cn(
                        "text-white transition-all",
                        task.status === 'completed' && "line-through text-white/30"
                      )}>
                        {task.title}
                      </span>
                    </div>
                    <button 
                      onClick={() => deleteTask(task.id)}
                      className="p-2 text-white/20 hover:text-rose-400 transition-colors opacity-0 group-hover:opacity-100"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </motion.div>
                ))}
              </AnimatePresence>
            )}
          </div>
        </section>

        {/* Tools Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {tools.map((tool, index) => (
            <motion.div
              key={tool.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="p-6 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all cursor-pointer group"
            >
              <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110", tool.color)}>
                {tool.icon}
              </div>
              <h3 className="text-lg font-bold text-white mb-2">{tool.title}</h3>
              <p className="text-xs text-white/50">Coming soon to Student Hub.</p>
            </motion.div>
          ))}
        </div>

        <div className="p-8 rounded-3xl bg-gradient-to-br from-purple-500/20 to-blue-500/20 border border-white/10">
          <h3 className="text-2xl font-bold text-white mb-4">AI Tutor is coming soon!</h3>
          <p className="text-white/70 mb-6">Get personalized help with your homework, essays, and exam preparation from our advanced AI models.</p>
          <button className="px-6 py-3 bg-white text-purple-600 font-bold rounded-xl hover:bg-white/90 transition-colors">
            Get Notified
          </button>
        </div>
      </div>
    </div>
  );
}


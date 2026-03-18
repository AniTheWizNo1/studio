
"use client";

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { TaskCard } from '@/components/task-card';
import { TaskDialog } from '@/components/task-dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Search, LogOut, Layout, Filter, ListTodo, CheckCircle, Clock } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';

export default function DashboardPage() {
  const { user, loading, logout, authorizedFetch } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const [tasks, setTasks] = useState<any[]>([]);
  const [isTasksLoading, setIsTasksLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<any>(null);

  const fetchTasks = useCallback(async () => {
    setIsTasksLoading(true);
    try {
      const queryParams = new URLSearchParams({
        q: search,
        status: status === 'all' ? '' : status,
      });
      const res = await authorizedFetch(`/api/tasks?${queryParams.toString()}`);
      if (!res.ok) throw new Error('Failed to fetch tasks');
      const data = await res.json();
      setTasks(data.tasks);
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
    } finally {
      setIsTasksLoading(false);
    }
  }, [authorizedFetch, search, status, toast]);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (user) {
      const timer = setTimeout(() => {
        fetchTasks();
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [user, fetchTasks]);

  const handleToggle = async (id: string) => {
    try {
      const res = await authorizedFetch(`/api/tasks/${id}/toggle`, { method: 'PATCH' });
      if (!res.ok) throw new Error('Toggle failed');
      const updatedTask = await res.json();
      setTasks(tasks.map(t => t.id === id ? updatedTask : t));
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await authorizedFetch(`/api/tasks/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Delete failed');
      setTasks(tasks.filter(t => t.id !== id));
      toast({ title: 'Task deleted', description: 'Your task has been removed.' });
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
    }
  };

  const handleSaveTask = async (data: { title: string; description: string }) => {
    try {
      const url = editingTask ? `/api/tasks/${editingTask.id}` : '/api/tasks';
      const method = editingTask ? 'PATCH' : 'POST';
      const res = await authorizedFetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!res.ok) throw new Error('Save failed');
      
      const savedTask = await res.json();
      if (editingTask) {
        setTasks(tasks.map(t => t.id === editingTask.id ? savedTask : t));
        toast({ title: 'Task updated', description: 'Changes saved successfully.' });
      } else {
        setTasks([savedTask, ...tasks]);
        toast({ title: 'Task created', description: 'New task added to your list.' });
      }
      setIsDialogOpen(false);
      setEditingTask(null);
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
    }
  };

  if (loading || !user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Clock className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-white border-b h-16 sticky top-0 z-30 flex items-center px-4 md:px-8 shadow-sm">
        <div className="flex items-center gap-2">
          <div className="bg-primary p-1.5 rounded-lg">
            <Layout className="h-5 w-5 text-white" />
          </div>
          <span className="font-bold text-lg text-primary hidden sm:inline-block">TaskFlow Pro</span>
        </div>

        <div className="ml-auto flex items-center gap-4">
          <div className="hidden md:block text-right">
            <p className="text-sm font-semibold">{user.name}</p>
            <p className="text-xs text-muted-foreground">{user.email}</p>
          </div>
          <Button variant="ghost" size="icon" onClick={logout} className="text-muted-foreground hover:text-destructive">
            <LogOut className="h-5 w-5" />
          </Button>
        </div>
      </header>

      <main className="flex-1 container mx-auto p-4 md:p-8 max-w-5xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">My Tasks</h1>
            <p className="text-muted-foreground">Manage and track your productivity</p>
          </div>
          <Button onClick={() => { setEditingTask(null); setIsDialogOpen(true); }} className="shadow-lg hover:shadow-primary/20">
            <Plus className="mr-2 h-4 w-4" /> Add New Task
          </Button>
        </div>

        <div className="bg-white rounded-xl shadow-sm border p-4 mb-8 grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-7 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search tasks..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="md:col-span-5 flex gap-2">
            <div className="flex-1">
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger className="w-full">
                  <div className="flex items-center gap-2">
                    <Filter className="h-4 w-4 text-muted-foreground" />
                    <SelectValue placeholder="Status" />
                  </div>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {isTasksLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-24 w-full rounded-xl" />
            ))}
          </div>
        ) : tasks.length > 0 ? (
          <div className="grid gap-4">
            {tasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onToggle={handleToggle}
                onDelete={handleDelete}
                onEdit={(t) => {
                  setEditingTask(t);
                  setIsDialogOpen(true);
                }}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border border-dashed text-center p-8">
            <div className="bg-secondary p-4 rounded-full mb-4">
              <ListTodo className="h-12 w-12 text-primary/40" />
            </div>
            <h3 className="text-xl font-semibold mb-2">No tasks found</h3>
            <p className="text-muted-foreground max-w-xs mb-6">
              {search || status !== 'all' 
                ? "No tasks match your current filters. Try changing your search term."
                : "You haven't created any tasks yet. Click the button above to get started!"
              }
            </p>
            { (search || status !== 'all') && (
              <Button variant="link" onClick={() => { setSearch(''); setStatus('all'); }}>Clear filters</Button>
            )}
          </div>
        )}
      </main>

      <TaskDialog
        isOpen={isDialogOpen}
        onClose={() => { setIsDialogOpen(false); setEditingTask(null); }}
        onSave={handleSaveTask}
        task={editingTask}
      />
    </div>
  );
}

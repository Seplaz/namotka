import { useEffect, useRef, useState } from 'react';
import { Dashboard } from '@/components/Dashboard/Dashboard';
import { Loader } from '@/components/Loader/Loader';
import { supabase } from '@/lib/supabase';
import {
  deleteTask,
  getTasks,
  updateTaskStatus,
} from '@/services/tasksService';
import type { Task } from '@/types/task';
import { useToast } from '@/hooks/useToast';
import type { Comment } from '@/types/comment';
import {
  createComment,
  getComments,
  updateComment,
  deleteComment,
} from '@/services/commentsService';
import { PageState } from '@/components/PageState/PageState';
import { AlertCircle } from 'lucide-react';

const DASHBOARD_STATUSES = ['new', 'waiting', 'in_progress'] as const;

function groupCommentsByTask(comments: Comment[]): Record<string, Comment[]> {
  return comments.reduce<Record<string, Comment[]>>((groups, comment) => {
    if (!groups[comment.task_id]) {
      groups[comment.task_id] = [];
    }

    groups[comment.task_id].push(comment);

    return groups;
  }, {});
}

type DashboardPageProps = {
  userId: string;
};

export function DashboardPage({ userId }: DashboardPageProps) {
  const { showToast } = useToast();

  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [commentsByTask, setCommentsByTask] = useState<
    Record<string, Comment[]>
  >({});

  const [retryKey, setRetryKey] = useState(0);
  function handleRetry() {
    setIsLoading(true);
    setLoadError(null);
    setRetryKey((current) => current + 1);
  }

  const tasksRef = useRef<Task[]>([]);

  useEffect(() => {
    let isCurrent = true;

    async function refreshComments(taskIds: readonly string[]) {
      if (taskIds.length === 0) {
        if (isCurrent) {
          setCommentsByTask({});
        }
        return;
      }

      try {
        const loadedComments = await getComments(taskIds);

        if (isCurrent) {
          setCommentsByTask(groupCommentsByTask(loadedComments));
        }
      } catch (error) {
        console.error('Не удалось загрузить комментарии:', error);

        if (isCurrent) {
          showToast({
            type: 'error',
            message: 'Не удалось загрузить комментарии',
          });
        }
      }
    }

    async function refreshTasks() {
      const loadedTasks = await getTasks(DASHBOARD_STATUSES);

      if (!isCurrent) return;

      tasksRef.current = loadedTasks;
      setTasks(loadedTasks);

      await refreshComments(loadedTasks.map((task) => task.id));
    }

    async function loadInitialData() {
      try {
        await refreshTasks();
      } catch (error) {
        console.error('Не удалось загрузить намотки:', error);

        if (isCurrent) {
          setLoadError(
            'Не удалось загрузить намотки. Попробуйте повторить попытку.',
          );

          showToast({
            type: 'error',
            message: 'Не удалось загрузить намотки',
          });
        }
      } finally {
        if (isCurrent) {
          setIsLoading(false);
        }
      }
    }

    void loadInitialData();

    const channel = supabase
      .channel('dashboard-realtime')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'tasks',
        },
        async () => {
          try {
            await refreshTasks();
          } catch (error) {
            console.error('Не удалось обновить намотки через Realtime:', error);
          }
        },
      )
      // .on(
      //   'postgres_changes',
      //   {
      //     event: '*',
      //     schema: 'public',
      //     table: 'comments',
      //   },
      //   async () => {
      //     const taskIds = tasksRef.current.map((task) => task.id);
      //     await refreshComments(taskIds);
      //   },
      // )
      // .subscribe((status) => {
      //   console.log('Dashboard Realtime status:', status);
      // });
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'tasks',
        },
        async (payload) => {
          console.log('Получено событие tasks:', payload);

          await refreshTasks();
        },
      )
      .subscribe((status, error) => {
        console.log('Dashboard Realtime status:', status);

        if (error) {
          console.error('Dashboard Realtime error:', error);
        }
      });

    return () => {
      isCurrent = false;
      void supabase.removeChannel(channel);
    };
  }, [showToast, retryKey]);

  async function handleTaskCreated() {
    const loadedTasks = await getTasks(DASHBOARD_STATUSES);

    tasksRef.current = loadedTasks;
    setTasks(loadedTasks);

    const loadedComments = await getComments(
      loadedTasks.map((task) => task.id),
    );

    setCommentsByTask(groupCommentsByTask(loadedComments));
  }

  async function handleDeleteTask(taskId: string) {
    await deleteTask(taskId);

    const nextTasks = tasksRef.current.filter((task) => task.id !== taskId);

    tasksRef.current = nextTasks;
    setTasks(nextTasks);

    setCommentsByTask((current) => {
      const next = { ...current };
      delete next[taskId];
      return next;
    });

    showToast({
      type: 'success',
      message: 'Намотка удалена',
    });
  }

  function applyUpdatedTask(updatedTask: Task) {
    const isDashboardTask = DASHBOARD_STATUSES.some(
      (status) => status === updatedTask.status,
    );

    const nextTasks = isDashboardTask
      ? tasksRef.current.map((task) =>
          task.id === updatedTask.id ? updatedTask : task,
        )
      : tasksRef.current.filter((task) => task.id !== updatedTask.id);

    tasksRef.current = nextTasks;
    setTasks(nextTasks);

    if (!isDashboardTask) {
      setCommentsByTask((current) => {
        const next = { ...current };
        delete next[updatedTask.id];
        return next;
      });
    }
  }

  function handleTaskUpdated(updatedTask: Task) {
    applyUpdatedTask(updatedTask);
  }

  async function handleStartTask(taskId: string) {
    const updatedTask = await updateTaskStatus(taskId, 'in_progress');
    applyUpdatedTask(updatedTask);
  }

  async function handleReturnTask(taskId: string) {
    const updatedTask = await updateTaskStatus(taskId, 'waiting');
    applyUpdatedTask(updatedTask);
  }

  async function handleCompleteTask(taskId: string) {
    const updatedTask = await updateTaskStatus(taskId, 'completed');
    applyUpdatedTask(updatedTask);
  }

  async function handleAddComment(taskId: string, content: string) {
    const newComment = await createComment(taskId, content);

    setCommentsByTask((current) => {
      const taskComments = current[taskId] ?? [];

      if (taskComments.some((comment) => comment.id === newComment.id)) {
        return current;
      }

      return {
        ...current,
        [taskId]: [...taskComments, newComment],
      };
    });
  }

  async function handleEditComment(commentId: string, content: string) {
    const updatedComment = await updateComment(commentId, content);

    setCommentsByTask((current) => {
      const taskComments = current[updatedComment.task_id] ?? [];

      return {
        ...current,
        [updatedComment.task_id]: taskComments.map((comment) =>
          comment.id === updatedComment.id ? updatedComment : comment,
        ),
      };
    });
  }

  async function handleDeleteComment(taskId: string, commentId: string) {
    await deleteComment(commentId);

    setCommentsByTask((current) => ({
      ...current,
      [taskId]: (current[taskId] ?? []).filter(
        (comment) => comment.id !== commentId,
      ),
    }));
  }

  if (isLoading) {
    return <Loader />;
  }

  if (loadError) {
    return (
      <PageState
        icon={<AlertCircle size={24} />}
        title="Не удалось загрузить намотки"
        description={loadError}
        actionLabel="Повторить попытку"
        onAction={handleRetry}
        variant="danger"
      />
    );
  }

  return (
    <Dashboard
      userId={userId}
      tasks={tasks}
      commentsByTask={commentsByTask}
      onTaskCreated={handleTaskCreated}
      onStartTask={handleStartTask}
      onReturnTask={handleReturnTask}
      onCompleteTask={handleCompleteTask}
      onDeleteTask={handleDeleteTask}
      onTaskUpdated={handleTaskUpdated}
      onAddComment={handleAddComment}
      onEditComment={handleEditComment}
      onDeleteComment={handleDeleteComment}
    />
  );
}

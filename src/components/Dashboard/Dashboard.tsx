import styles from '@/components/Dashboard/Dashboard.module.css';

import { Suspense, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import { Plus, Search } from 'lucide-react';

import type { Task } from '@/types/task';
import type { Comment } from '@/types/comment';
import {
  initialTaskDraft,
  type TaskFormDraft,
} from '@/components/TaskForm/TaskForm.types';

import { TaskList } from '@/components/TaskList/TaskList';
import { TaskDetails } from '@/components/TaskDetails/TaskDetails';
import { Button } from '@/components/Button/Button';
import { Modal } from '@/components/Modal/Modal';
import { Input } from '@/components/Input/Input';
import { Loader } from '@/components/Loader/Loader';

import { NewTask } from '@/components/NewTask/NewTask';

type DashboardProps = {
  userId: string;
  tasks: Task[];
  onTaskCreated: () => Promise<void>;
  onStartTask: (taskId: string) => Promise<void>;
  onReturnTask: (taskId: string) => Promise<void>;
  onCompleteTask: (taskId: string) => Promise<void>;
  commentsByTask: Record<string, Comment[]>;
  onAddComment: (taskId: string, content: string) => Promise<void>;
  onEditComment: (commentId: string, content: string) => Promise<void>;
  onDeleteComment: (taskId: string, commentId: string) => Promise<void>;
  onDeleteTask: (taskId: string) => Promise<void>;
  onTaskUpdated: (task: Task) => void;
};

export function Dashboard({
  userId,
  tasks,
  onTaskCreated,
  onStartTask,
  onReturnTask,
  onCompleteTask,
  commentsByTask,
  onAddComment,
  onEditComment,
  onDeleteComment,
  onDeleteTask,
  onTaskUpdated,
}: DashboardProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [newTaskDraft, setNewTaskDraft] = useState<TaskFormDraft>({
    ...initialTaskDraft,
  });

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const activeTasks = tasks.filter(
    (task) =>
      task.status === 'new' ||
      task.status === 'waiting' ||
      task.status === 'in_progress',
  );

  const filteredTasks = activeTasks.filter((task) => {
    if (!normalizedQuery) return true;

    const searchableFields = [
      task.task_number,
      task.description,
      task.client?.name,
      task.client?.inn,
      task.client?.kpp,
      task.phone,
      task.contactName,
      task.creatorName,
      task.assigneeName,
    ];

    return searchableFields.some((field) =>
      String(field ?? '')
        .toLowerCase()
        .includes(normalizedQuery),
    );
  });

  const selectedTask =
    filteredTasks.find((task) => task.id === selectedTaskId) ??
    filteredTasks[0] ??
    null;

  function handleSelectTask(taskId: string) {
    setSelectedTaskId(taskId);
  }

  function handleOpenModal() {
    setIsModalOpen(true);
  }

  function handleCloseModal() {
    setIsModalOpen(false);
  }

  return (
    <main className={styles.dashboard}>
      <div className={styles.content}>
        <div className={styles.toolbar}>
          <Input
            className={styles.search}
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Поиск по намоткам"
            icon={<Search size={16} />}
          />

          <Button
            className={styles.button}
            type="button"
            icon={<Plus size={16} />}
            onClick={handleOpenModal}
          >
            Новая намотка
          </Button>
        </div>

        <TaskList
          tasks={filteredTasks}
          selectedTaskId={selectedTask?.id ?? null}
          onSelectTask={handleSelectTask}
          emptyMessage="Намотки отсутствуют."
        />

        <TaskDetails
          task={selectedTask}
          userId={userId}
          comments={selectedTask ? (commentsByTask[selectedTask.id] ?? []) : []}
          onStartTask={onStartTask}
          onReturnTask={onReturnTask}
          onCompleteTask={onCompleteTask}
          onAddComment={onAddComment}
          onEditComment={onEditComment}
          onDeleteComment={onDeleteComment}
          onDeleteTask={onDeleteTask}
          onTaskUpdated={onTaskUpdated}
        />
      </div>

      <AnimatePresence>
        {isModalOpen && (
          <Modal onClose={handleCloseModal} titleId="task-form-title">
            <Suspense fallback={<Loader />}>
              <NewTask
                draft={newTaskDraft}
                onDraftChange={setNewTaskDraft}
                onTaskCreated={onTaskCreated}
                onClose={handleCloseModal}
              />
            </Suspense>
          </Modal>
        )}
      </AnimatePresence>
    </main>
  );
}

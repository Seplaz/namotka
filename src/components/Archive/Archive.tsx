import styles from '@/components/Archive/Archive.module.css';

import { useState } from 'react';

import type { Task } from '@/types/task';
import type { Comment } from '@/types/comment';

import { Input } from '@/components/Input/Input';
import { TaskList } from '@/components/TaskList/TaskList';
import { TaskDetails } from '@/components/TaskDetails/TaskDetails';

type ArchiveProps = {
  tasks: Task[];
  commentsByTask: Record<string, Comment[]>;
};

export function Archive({ tasks, commentsByTask }: ArchiveProps) {
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const normalizedQuery = searchQuery.trim().toLowerCase();

  // Поиск по задачам и данным клиента.
  const filteredTasks = tasks.filter((task) => {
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

  // Выбранная задача или первая задача из результатов поиска.
  const selectedTask =
    filteredTasks.find((task) => task.id === selectedTaskId) ??
    filteredTasks[0] ??
    null;

  function handleSelectTask(taskId: string) {
    setSelectedTaskId(taskId);
  }

  return (
    <main className={styles.archive}>
      {/* Поиск */}
      <div className={styles.header}>
        <Input
          className={styles.search}
          type="search"
          value={searchQuery}
          onChange={(event) => setSearchQuery(event.target.value)}
          placeholder="Поиск по архиву"
        />
      </div>

      {/* Список и подробности */}
      <div className={styles.content}>
        <TaskList
          title="Завершённые"
          tasks={filteredTasks}
          selectedTaskId={selectedTask?.id ?? null}
          onSelectTask={handleSelectTask}
          emptyMessage={
            normalizedQuery
              ? 'По вашему запросу ничего не найдено.'
              : 'Завершённых намоток пока нет.'
          }
        />

        <TaskDetails
          task={selectedTask}
          comments={selectedTask ? (commentsByTask[selectedTask.id] ?? []) : []}
        />
      </div>
    </main>
  );
}

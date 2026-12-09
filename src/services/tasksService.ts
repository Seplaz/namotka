import { supabase } from '@/lib/supabase';
import type { Tables } from '@/types/database.types';

import {
  isTaskStatus,
  isTaskPriority,
  type Task,
  type TaskStatus,
  type TaskPriority,
  type TaskClient,
} from '@/types/task';

const TASK_SELECT = `
  id,
  task_number,
  description,
  phone,
  contact_name,
  status,
  priority,
  scheduled_at,
  created_at,
  updated_at,
  created_by,
  assigned_to,
  client:clients!tasks_client_id_fkey(
    id,
    inn,
    kpp,
    name
  ),
  creator:profiles!tasks_created_by_fkey(
    first_name,
    last_name
  ),
  assignee:profiles!tasks_assigned_to_fkey(
    first_name,
    last_name
  )
`;

type ProfileName = {
  first_name: string | null;
  last_name: string | null;
};

type TaskRow = Pick<
  Tables<'tasks'>,
  | 'id'
  | 'task_number'
  | 'description'
  | 'phone'
  | 'contact_name'
  | 'status'
  | 'priority'
  | 'scheduled_at'
  | 'created_at'
  | 'updated_at'
  | 'created_by'
  | 'assigned_to'
> & {
  client: TaskClient;
  creator: ProfileName | null;
  assignee: ProfileName | null;
};

export type TaskFormData = {
  clientId: string;
  contactName: string;
  phone: string;
  description: string;
  scheduledAt: string | null;
  assignedTo: string | null;
  priority: TaskPriority;
};

export type UpdateTaskData = {
  clientId: string;
  phone: string;
  description: string;
  priority: TaskPriority;
  assignedTo: string | null;
  scheduledAt: string | null;
};

function formatFullName(profile: ProfileName | null): string | null {
  if (!profile) return null;

  const fullName = [profile.first_name, profile.last_name]
    .filter(Boolean)
    .join(' ')
    .trim();

  return fullName || null;
}

function mapTaskToTask(task: TaskRow): Task {
  if (!isTaskStatus(task.status)) {
    throw new Error(`Неизвестный статус задачи: ${task.status}`);
  }

  if (!isTaskPriority(task.priority)) {
    throw new Error(`Неизвестный приоритет задачи: ${task.priority}`);
  }

  if (!task.client) {
    throw new Error(`У задачи ${task.id} не найден клиент.`);
  }

  return {
    id: task.id,
    task_number: task.task_number,
    client: task.client,
    contactName: task.contact_name,
    phone: task.phone,
    description: task.description,
    status: task.status,
    priority: task.priority,
    scheduled_at: task.scheduled_at,
    created_at: task.created_at,
    updated_at: task.updated_at,
    created_by: task.created_by,
    assigned_to: task.assigned_to,
    creatorName: formatFullName(task.creator),
    assigneeName: formatFullName(task.assignee),
  };
}

async function getTaskById(taskId: string): Promise<Task> {
  const { data, error } = await supabase
    .from('tasks')
    .select(TASK_SELECT)
    .eq('id', taskId)
    .single();

  if (error) throw error;

  return mapTaskToTask(data as unknown as TaskRow);
}

export async function createTask(data: TaskFormData): Promise<void> {
  const { error } = await supabase.rpc('create_task', {
    p_client_id: data.clientId,
    p_contact_name: data.contactName.trim() || undefined,
    p_phone: data.phone,
    p_description: data.description,
    p_assigned_to: data.assignedTo ?? undefined,
    p_priority: data.priority,
    p_scheduled_at: data.scheduledAt ?? undefined,
  });

  if (error) throw error;
}

export async function updateTask(
  taskId: string,
  data: UpdateTaskData,
): Promise<Task> {
  const { error } = await supabase.rpc('update_task', {
    p_task_id: taskId,
    p_client_id: data.clientId,
    p_phone: data.phone,
    p_description: data.description,
    p_priority: data.priority,
    p_assigned_to: data.assignedTo ?? undefined,
    p_scheduled_at: data.scheduledAt ?? undefined,
  });

  if (error) throw error;

  return getTaskById(taskId);
}

export async function deleteTask(taskId: string): Promise<void> {
  const { error } = await supabase.from('tasks').delete().eq('id', taskId);

  if (error) throw error;
}

export async function getTasks(
  statuses?: readonly TaskStatus[],
): Promise<Task[]> {
  let query = supabase.from('tasks').select(TASK_SELECT);

  if (statuses?.length) {
    query = query.in('status', [...statuses]);
  }

  const { data, error } = await query
    .order('created_at', { ascending: true })
    .order('task_number', { ascending: true });

  if (error) throw error;

  return (data ?? []).map((task) => mapTaskToTask(task as unknown as TaskRow));
}

export async function updateTaskStatus(
  taskId: string,
  status: TaskStatus,
): Promise<Task> {
  const { error } = await supabase.rpc('change_task_status', {
    p_task_id: taskId,
    p_new_status: status,
  });

  if (error) throw error;

  return getTaskById(taskId);
}

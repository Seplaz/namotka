import type { TaskFormDraft } from './TaskForm.types';

export type TaskFormErrors = Partial<
  Record<'client' | 'phone' | 'description' | 'schedule', string>
>;

export type ParsedClient = {
  inn: string;
  kpp: string;
  name: string;
};

const EMPTY_CLIENT: ParsedClient = {
  inn: '',
  kpp: '',
  name: '',
};

export function parseClientQuery(value: string): ParsedClient {
  const query = value.trim();

  // Организация: ИНН (10 цифр) - КПП (9 цифр) - название.
  const organizationMatch = query.match(/^(\d{10})-(\d{9})\s+(.+)$/u);

  if (organizationMatch) {
    return {
      inn: organizationMatch[1],
      kpp: organizationMatch[2],
      name: organizationMatch[3].trim(),
    };
  }

  // ИП: ИНН (12 цифр) - ИП - ФИО или наименование.
  const individualMatch = query.match(/^(\d{12})\s+(ИП\s+.+)$/iu);

  if (individualMatch) {
    const name = individualMatch[2].trim();

    return {
      inn: individualMatch[1],
      kpp: '',
      name: `ИП ${name.replace(/^ИП\s+/iu, '').trim()}`,
    };
  }

  return { ...EMPTY_CLIENT };
}

export function isValidClientQuery(value: string): boolean {
  const client = parseClientQuery(value);

  if (!client.inn || client.name.length < 2 || client.name.length > 255) {
    return false;
  }

  // Организация: 10 цифр ИНН и обязательный КПП.
  if (/^\d{10}$/.test(client.inn)) {
    return /^\d{9}$/.test(client.kpp);
  }

  // ИП: 12 цифр ИНН, КПП отсутствует.
  if (/^\d{12}$/.test(client.inn)) {
    return client.kpp === '' && /^ИП\s+.+$/iu.test(client.name);
  }

  return false;
}

export function normalizePhone(value: string): string | null {
  const digits = value.replace(/\D/g, '');

  if (digits.length === 10) return `8${digits}`;

  if (digits.length === 11 && digits.startsWith('7')) {
    return `8${digits.slice(1)}`;
  }

  if (digits.length === 11 && digits.startsWith('8')) {
    return digits;
  }

  return null;
}

export function getLocalDate(): string {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

export function validateTaskForm(
  draft: TaskFormDraft,
  now = new Date(),
): TaskFormErrors {
  const errors: TaskFormErrors = {};

  if (!isValidClientQuery(draft.clientQuery)) {
    errors.client =
      'Организация: 10 цифр ИНН / 9 цифр КПП и название. ИП: 12 цифр ИНН ИП и ФИО. Проверьте формат.';
  }

  if (!normalizePhone(draft.phone)) {
    errors.phone = 'Введите номер из 10 или 11 цифр';
  }

  const descriptionLength = draft.description.trim().length;

  if (descriptionLength < 1 || descriptionLength > 1000) {
    errors.description = 'Описание должно содержать от 1 до 1000 символов';
  }

  if (draft.scheduleCall) {
    if (!draft.scheduledDate || !draft.scheduledTime) {
      errors.schedule = 'Укажите дату и время звонка';
    } else {
      const scheduledAt = new Date(
        `${draft.scheduledDate}T${draft.scheduledTime}`,
      );

      if (Number.isNaN(scheduledAt.getTime())) {
        errors.schedule = 'Укажите корректную дату и время';
      } else if (scheduledAt.getTime() <= now.getTime()) {
        errors.schedule = 'Дата и время звонка должны быть в будущем';
      }
    }
  }

  return errors;
}

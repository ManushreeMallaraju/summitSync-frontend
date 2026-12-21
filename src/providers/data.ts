import type {BaseRecord, DataProvider, GetListParams, GetListResponse} from "@refinedev/core";
import {MOCK_SUBJECTS} from "@/constants/mockSubjects.ts";
import type {Subject} from "@/types";

function getSubjectValue(subject: Subject, field: string) {
  return Object.prototype.hasOwnProperty.call(subject, field)
    ? subject[field as keyof Subject]
    : undefined;
}

export const dataProvider: DataProvider = {
  getList: async <TData extends BaseRecord = BaseRecord>({
    resource,
    filters = [],
    sorters = [],
    pagination,
  }: GetListParams): Promise<GetListResponse<TData>> => {
    if (resource !== 'subjects') return { data: [], total: 0 };

    const subjects = MOCK_SUBJECTS.filter((subject) =>
      filters.every((filter) => {
        if (filter.operator === 'eq') {
          return getSubjectValue(subject, filter.field) === filter.value;
        }
        if (filter.operator === 'contains') {
          const value = getSubjectValue(subject, filter.field);
          return typeof value === 'string' && typeof filter.value === 'string'
            && value.toLowerCase().includes(filter.value.toLowerCase());
        }
        throw new Error(`Unsupported subject filter: ${filter.operator}`);
      }),
    );

    subjects.sort((left, right) => {
      for (const { field, order } of sorters) {
        const a = getSubjectValue(left, field);
        const b = getSubjectValue(right, field);
        if (a === undefined || b === undefined) continue;

        const comparison = typeof a === 'string' && typeof b === 'string'
          ? a.localeCompare(b)
          : Number(a) - Number(b);
        if (comparison !== 0) return order === 'asc' ? comparison : -comparison;
      }
      return 0;
    });

    const total = subjects.length;
    const { currentPage = 1, pageSize = 10, mode = 'server' } = pagination ?? {};
    const start = (currentPage - 1) * pageSize;
    const page = mode === 'server' && pagination
      ? subjects.slice(start, start + pageSize)
      : subjects;

    return { data: page as unknown as TData[], total };
  },

  getOne: async () => {throw new Error('This function is not present in mock')},
  create: async () => {throw new Error('This function is not present in mock')},
  update: async () => {throw new Error('This function is not present in mock')},
  deleteOne: async () => {throw new Error('This function is not present in mock')},

  getApiUrl: () => '',
}

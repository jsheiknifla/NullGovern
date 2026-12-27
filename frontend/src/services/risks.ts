import { api } from '../api';
import type { Risk, RiskQueryParams, PaginatedResponse } from '../types';

export const getRisks = (params?: RiskQueryParams) => 
  api.get<PaginatedResponse<Risk>>('/api/v1/risks', { params });

export const getRisk = (id: string) => 
  api.get<Risk>(`/api/v1/risks/${id}`);

export const createRisk = (data: Partial<Risk>) => 
  api.post<Risk>('/api/v1/risks', data);

export const updateRisk = (id: string, data: Partial<Risk> & { version?: number }) => 
  api.put<Risk>(`/api/v1/risks/${id}`, data);

export const deleteRisk = (id: string) => 
  api.delete<void>(`/api/v1/risks/${id}`);

export const getCategories = () =>
  api.get<any[]>('/api/v1/risks/categories');


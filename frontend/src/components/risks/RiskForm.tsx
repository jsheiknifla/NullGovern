import React from 'react';
import { useForm } from 'react-hook-form';
import type { SubmitHandler } from 'react-hook-form';
import { Card, Button, Input, Select } from '../ui';
import type { TeamMember } from '../../types';

export interface RiskFormData {
  title: string;
  description?: string;
  category_id?: string;
  owner_id?: string;
  likelihood_score: number;
  impact_score: number;
  status: string;
}

export interface RiskFormProps {
  onSubmit: (data: RiskFormData) => Promise<void> | void;
  onCancel: () => void;
  loading?: boolean;
  initialValues?: Partial<RiskFormData>;
  categories: any[];
  teamMembers: TeamMember[];
}

export const RiskForm: React.FC<RiskFormProps> = ({
  onSubmit,
  onCancel,
  loading = false,
  initialValues = {},
  categories,
  teamMembers,
}) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RiskFormData>({
    defaultValues: {
      title: initialValues.title ?? '',
      description: initialValues.description ?? '',
      category_id: initialValues.category_id ?? '',
      owner_id: initialValues.owner_id ?? '',
      likelihood_score: initialValues.likelihood_score ?? 3,
      impact_score: initialValues.impact_score ?? 3,
      status: initialValues.status ?? 'Draft',
    },
  });

  const submitHandler: SubmitHandler<RiskFormData> = (data) => {
    const cleaned = { ...data } as any;
    cleaned.likelihood_score = Number(cleaned.likelihood_score);
    cleaned.impact_score = Number(cleaned.impact_score);
    if (cleaned.category_id === '') cleaned.category_id = undefined;
    if (cleaned.owner_id === '') cleaned.owner_id = undefined;
    onSubmit(cleaned);
  };

  const memberOptions = [
    { value: '', label: 'Select an owner...' },
    ...teamMembers.map((m) => ({
      value: m.id,
      label: `${m.firstName} ${m.lastName} (${m.position})`,
    })),
  ];

  const categoryOptions = [
    { value: '', label: 'Select a category...' },
    ...categories.map((c) => ({
      value: c.id,
      label: c.name,
    })),
  ];

  return (
    <form onSubmit={handleSubmit(submitHandler)} className="space-y-6">
      <Card className="p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Title */}
          <div className="md:col-span-2">
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
              Risk Title *
            </label>
            <Input
              {...register('title', { required: 'Title is required' })}
              placeholder="e.g., Unencrypted database backups in transit"
              error={errors.title?.message}
            />
          </div>

          {/* Description */}
          <div className="md:col-span-2">
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
              Description
            </label>
            <textarea
              {...register('description')}
              rows={3}
              placeholder="Provide a detailed explanation of the risk, threat vector, and potential consequences..."
              className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 py-2 text-sm text-gray-900 dark:text-gray-100 focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none"
            />
          </div>

          {/* Category */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
              Risk Category
            </label>
            <Select {...register('category_id')} options={categoryOptions} />
          </div>

          {/* Owner */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
              Risk Owner
            </label>
            <Select {...register('owner_id')} options={memberOptions} />
          </div>

          {/* Likelihood */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
              Likelihood
            </label>
            <Select
              {...register('likelihood_score')}
              options={[
                { value: '1', label: '1 - Rare' },
                { value: '2', label: '2 - Unlikely' },
                { value: '3', label: '3 - Possible' },
                { value: '4', label: '4 - Likely' },
                { value: '5', label: '5 - Almost Certain' },
              ]}
            />
          </div>

          {/* Impact */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
              Impact
            </label>
            <Select
              {...register('impact_score')}
              options={[
                { value: '1', label: '1 - Insignificant' },
                { value: '2', label: '2 - Minor' },
                { value: '3', label: '3 - Moderate' },
                { value: '4', label: '4 - Major' },
                { value: '5', label: '5 - Critical' },
              ]}
            />
          </div>

          {/* Status */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
              Status
            </label>
            <Select
              {...register('status')}
              options={[
                { value: 'Draft', label: 'Draft' },
                { value: 'Identified', label: 'Identified' },
                { value: 'Under Assessment', label: 'Under Assessment' },
                { value: 'Treatment Planned', label: 'Treatment Planned' },
                { value: 'Mitigation In Progress', label: 'Mitigation In Progress' },
                { value: 'Residual Risk Review', label: 'Residual Risk Review' },
                { value: 'Accepted', label: 'Accepted' },
                { value: 'Rejected', label: 'Rejected' },
                { value: 'Closed', label: 'Closed' },
              ]}
            />
          </div>
        </div>
      </Card>

      {/* Buttons */}
      <div className="flex justify-end gap-3">
        <Button type="button" variant="outline" onClick={onCancel} disabled={loading}>
          Cancel
        </Button>
        <Button type="submit" disabled={loading}>
          {loading ? 'Saving...' : 'Save Risk'}
        </Button>
      </div>
    </form>
  );
};

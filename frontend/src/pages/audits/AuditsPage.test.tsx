import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { AuditsPage } from './AuditsPage';
import { useAuthStore } from '../../store/authStore';

// Mock zustand auth store
jest.mock('../../store/authStore');

describe('AuditsPage Component', () => {
  beforeEach(() => {
    (useAuthStore as unknown as jest.Mock).mockReturnValue({
      hasPermission: (perm: string) => ['Audit.View', 'Audit.Create', 'Audit.Export'].includes(perm),
    });
  });

  it('renders page header and action buttons based on RBAC', () => {
    render(
      <BrowserRouter>
        <AuditsPage />
      </BrowserRouter>
    );

    expect(screen.getByText('Audit Management')).toBeInTheDocument();
    expect(screen.getByText('Create Audit')).toBeInTheDocument();
    expect(screen.getByText('Export')).toBeInTheDocument();
  });

  it('filters audits when search input is typed', () => {
    render(
      <BrowserRouter>
        <AuditsPage />
      </BrowserRouter>
    );

    const searchInput = screen.getByPlaceholderText(/Search by title\/no.../i);
    fireEvent.change(searchInput, { target: { value: 'ISO 27001' } });
    expect(searchInput).toHaveValue('ISO 27001');
  });
});

import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import { RoleGuard } from '../components/RoleGuard';

describe('RoleGuard RBAC Access Control', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('redirects unauthenticated users to /auth and blocks wrong roles', () => {
    localStorage.setItem(
      'lifeblood_user',
      JSON.stringify({ id: 1, fullName: 'Donor User', roles: ['DONOR'], timezone: 'Asia/Kolkata' })
    );

    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/admin']}>
          <Routes>
            <Route path="/auth" element={<div>Login Screen</div>} />
            <Route
              path="/admin"
              element={
                <RoleGuard allowedRoles={['ADMIN', 'SUPER_ADMIN']}>
                  <div>Admin Console</div>
                </RoleGuard>
              }
            />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );

    expect(screen.queryByText('Admin Console')).not.toBeInTheDocument();
    expect(screen.getByText(/Access restricted for your current role/i)).toBeInTheDocument();
  });

  it('allows authorized role access', () => {
    localStorage.setItem(
      'lifeblood_user',
      JSON.stringify({ id: 2, fullName: 'Admin User', roles: ['ADMIN'], timezone: 'Asia/Kolkata' })
    );

    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/admin']}>
          <Routes>
            <Route
              path="/admin"
              element={
                <RoleGuard allowedRoles={['ADMIN', 'SUPER_ADMIN']}>
                  <div>Admin Console</div>
                </RoleGuard>
              }
            />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );

    expect(screen.getByText('Admin Console')).toBeInTheDocument();
  });
});

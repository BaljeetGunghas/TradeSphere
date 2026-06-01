import { describe, it, expect, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Sidebar } from './Sidebar';
import { renderWithProviders } from '@/test/utils';

describe('Sidebar Component', () => {
  it('should render sidebar', () => {
    const { container } = renderWithProviders(<Sidebar />);
    expect(container.querySelector('aside')).toBeInTheDocument();
  });

  it('should display navigation menu', () => {
    renderWithProviders(<Sidebar />);

    expect(screen.getByRole('link', { name: /dashboard/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /portfolio/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /trading/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /watchlist/i })).toBeInTheDocument();
  });

  it('should highlight active link', () => {
    renderWithProviders(<Sidebar currentPath="/dashboard/portfolio" />);

    const portfolioLink = screen.getByRole('link', { name: /portfolio/i });
    expect(portfolioLink).toHaveClass('bg-primary-50', 'text-primary-600');
  });

  it('should have collapsible sections', async () => {
    renderWithProviders(<Sidebar />);

    const marketsSection = screen.getByRole('button', { name: /markets/i });
    await userEvent.click(marketsSection);

    // Check if submenu items appear
    expect(screen.getByText(/stock search/i)).toBeVisible();
  });

  it('should collapse sidebar on toggle', async () => {
    const { container } = renderWithProviders(<Sidebar />);

    const toggleButton = screen.getByRole('button', { name: /toggle sidebar/i });
    await userEvent.click(toggleButton);

    const sidebar = container.querySelector('aside');
    expect(sidebar).toHaveClass('w-16');
  });

  it('should expand sidebar on toggle', async () => {
    const { container } = renderWithProviders(<Sidebar isOpen={false} />);

    const toggleButton = screen.getByRole('button', { name: /toggle sidebar/i });
    await userEvent.click(toggleButton);

    const sidebar = container.querySelector('aside');
    expect(sidebar).toHaveClass('w-64');
  });

  it('should display user profile section', () => {
    renderWithProviders(<Sidebar />);

    const profileSection = screen.getByTestId('sidebar-profile');
    expect(profileSection).toBeInTheDocument();
  });

  it('should show user avatar', () => {
    renderWithProviders(<Sidebar />);

    const avatar = screen.getByAltText(/user avatar/i);
    expect(avatar).toBeInTheDocument();
  });

  it('should display user name', () => {
    renderWithProviders(<Sidebar />);

    const userName = screen.getByText(/john doe/i);
    expect(userName).toBeInTheDocument();
  });

  it('should have scroll functionality', () => {
    const { container } = renderWithProviders(<Sidebar />);

    const navList = container.querySelector('nav > ul');
    expect(navList).toHaveClass('overflow-y-auto');
  });

  it('should be responsive on mobile', () => {
    const { container } = renderWithProviders(<Sidebar />);

    const sidebar = container.querySelector('aside');
    expect(sidebar).toHaveClass('fixed', 'md:relative');
  });

  it('should display logout button', () => {
    renderWithProviders(<Sidebar />);

    const logoutButton = screen.getByRole('button', { name: /logout/i });
    expect(logoutButton).toBeInTheDocument();
  });

  it('should handle logout click', async () => {
    const handleLogout = vi.fn();
    renderWithProviders(<Sidebar onLogout={handleLogout} />);

    const logoutButton = screen.getByRole('button', { name: /logout/i });
    await userEvent.click(logoutButton);

    expect(handleLogout).toHaveBeenCalled();
  });

  it('should display menu icons', () => {
    const { container } = renderWithProviders(<Sidebar />);

    const icons = container.querySelectorAll('svg');
    expect(icons.length).toBeGreaterThan(0);
  });

  it('should support keyboard navigation', async () => {
    renderWithProviders(<Sidebar />);

    const firstLink = screen.getByRole('link', { name: /dashboard/i });
    firstLink.focus();

    expect(firstLink).toHaveFocus();
  });

  it('should have proper z-index for mobile overlay', () => {
    const { container } = renderWithProviders(<Sidebar />);

    const sidebar = container.querySelector('aside');
    expect(sidebar).toHaveClass('z-50');
  });

  it('should display section dividers', () => {
    const { container } = renderWithProviders(<Sidebar />);

    const dividers = container.querySelectorAll('hr');
    expect(dividers.length).toBeGreaterThan(0);
  });

  it('should show badge for notifications', () => {
    renderWithProviders(<Sidebar />);

    const notificationBadge = screen.getByTestId('sidebar-notification-badge');
    expect(notificationBadge).toBeInTheDocument();
  });

  it('should be sticky', () => {
    const { container } = renderWithProviders(<Sidebar />);

    const sidebar = container.querySelector('aside');
    expect(sidebar).toHaveClass('h-screen', 'sticky');
  });
});

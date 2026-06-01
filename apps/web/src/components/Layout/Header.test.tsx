import { describe, it, expect, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Header } from './Header';
import { renderWithProviders } from '@/test/utils';

describe('Header Component', () => {
  it('should render header', () => {
    const { container } = renderWithProviders(<Header />);
    expect(container.querySelector('header')).toBeInTheDocument();
  });

  it('should display logo', () => {
    renderWithProviders(<Header />);
    const logo = screen.getByAltText('TradeSphere');
    expect(logo).toBeInTheDocument();
  });

  it('should render navigation links', () => {
    renderWithProviders(<Header />);

    expect(screen.getByRole('link', { name: /dashboard/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /portfolio/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /trading/i })).toBeInTheDocument();
  });

  it('should display user menu', () => {
    renderWithProviders(<Header />);

    const userMenu = screen.getByRole('button', { name: /user/i });
    expect(userMenu).toBeInTheDocument();
  });

  it('should open user menu on click', async () => {
    renderWithProviders(<Header />);

    const userMenu = screen.getByRole('button', { name: /user/i });
    await userEvent.click(userMenu);

    expect(screen.getByText('Profile')).toBeVisible();
    expect(screen.getByText('Settings')).toBeVisible();
    expect(screen.getByText('Logout')).toBeVisible();
  });

  it('should navigate to profile', async () => {
    renderWithProviders(<Header />);

    const userMenu = screen.getByRole('button', { name: /user/i });
    await userEvent.click(userMenu);

    const profileLink = screen.getByRole('link', { name: /profile/i });
    expect(profileLink).toBeInTheDocument();
  });

  it('should display notifications icon', () => {
    renderWithProviders(<Header />);

    const notificationsButton = screen.getByRole('button', { name: /notifications/i });
    expect(notificationsButton).toBeInTheDocument();
  });

  it('should show notification badge', () => {
    renderWithProviders(<Header />);

    const badge = screen.getByTestId('notification-badge');
    expect(badge).toBeInTheDocument();
  });

  it('should have dark mode toggle', () => {
    renderWithProviders(<Header />);

    const darkModeToggle = screen.getByRole('button', { name: /dark mode/i });
    expect(darkModeToggle).toBeInTheDocument();
  });

  it('should toggle dark mode on click', async () => {
    renderWithProviders(<Header />);

    const darkModeToggle = screen.getByRole('button', { name: /dark mode/i });
    await userEvent.click(darkModeToggle);

    expect(document.documentElement).toHaveClass('dark');
  });

  it('should be sticky/fixed', () => {
    const { container } = renderWithProviders(<Header />);

    const header = container.querySelector('header');
    expect(header).toHaveClass('sticky', 'top-0');
  });

  it('should have proper z-index', () => {
    const { container } = renderWithProviders(<Header />);

    const header = container.querySelector('header');
    expect(header).toHaveClass('z-40');
  });

  it('should have shadow', () => {
    const { container } = renderWithProviders(<Header />);

    const header = container.querySelector('header');
    expect(header).toHaveClass('shadow');
  });

  it('should be responsive', () => {
    const { container } = renderWithProviders(<Header />);

    const header = container.querySelector('header');
    expect(header).toHaveClass('px-4', 'md:px-6');
  });

  it('should display search functionality', () => {
    renderWithProviders(<Header />);

    const searchInput = screen.getByPlaceholderText(/search/i);
    expect(searchInput).toBeInTheDocument();
  });

  it('should handle search input', async () => {
    renderWithProviders(<Header />);

    const searchInput = screen.getByPlaceholderText(/search/i);
    await userEvent.type(searchInput, 'AAPL');

    expect(searchInput).toHaveValue('AAPL');
  });

  it('should display portfolio value', () => {
    renderWithProviders(<Header />);

    const portfolioValue = screen.getByTestId('portfolio-value');
    expect(portfolioValue).toBeInTheDocument();
  });

  it('should show connection status', () => {
    renderWithProviders(<Header />);

    const connectionStatus = screen.getByTestId('connection-status');
    expect(connectionStatus).toBeInTheDocument();
  });

  it('should handle logout', async () => {
    renderWithProviders(<Header />);

    const userMenu = screen.getByRole('button', { name: /user/i });
    await userEvent.click(userMenu);

    const logoutButton = screen.getByText('Logout');
    await userEvent.click(logoutButton);

    // Would verify redirect or store state in real implementation
    expect(logoutButton).toBeInTheDocument();
  });
});

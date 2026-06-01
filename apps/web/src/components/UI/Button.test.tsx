import { describe, it, expect, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Button } from './Button';
import { renderWithProviders } from '@/test/utils';

describe('Button Component', () => {
  it('should render button with children', () => {
    renderWithProviders(<Button>Click me</Button>);
    expect(screen.getByRole('button', { name: /click me/i })).toBeInTheDocument();
  });

  it('should handle click events', async () => {
    const handleClick = vi.fn();
    renderWithProviders(<Button onClick={handleClick}>Click</Button>);

    const button = screen.getByRole('button');
    await userEvent.click(button);

    expect(handleClick).toHaveBeenCalledOnce();
  });

  it('should apply primary variant styles', () => {
    renderWithProviders(<Button variant="primary">Primary</Button>);
    const button = screen.getByRole('button');

    expect(button).toHaveClass('bg-primary-600');
  });

  it('should apply secondary variant styles', () => {
    renderWithProviders(<Button variant="secondary">Secondary</Button>);
    const button = screen.getByRole('button');

    expect(button).toHaveClass('bg-gray-100');
  });

  it('should apply danger variant styles', () => {
    renderWithProviders(<Button variant="danger">Delete</Button>);
    const button = screen.getByRole('button');

    expect(button).toHaveClass('bg-danger-600');
  });

  it('should apply ghost variant styles', () => {
    renderWithProviders(<Button variant="ghost">Ghost</Button>);
    const button = screen.getByRole('button');

    expect(button).toHaveClass('text-gray-600');
  });

  it('should apply small size', () => {
    renderWithProviders(<Button size="sm">Small</Button>);
    const button = screen.getByRole('button');

    expect(button).toHaveClass('px-3', 'py-1.5', 'text-sm');
  });

  it('should apply medium size', () => {
    renderWithProviders(<Button size="md">Medium</Button>);
    const button = screen.getByRole('button');

    expect(button).toHaveClass('px-4', 'py-2');
  });

  it('should apply large size', () => {
    renderWithProviders(<Button size="lg">Large</Button>);
    const button = screen.getByRole('button');

    expect(button).toHaveClass('px-6', 'py-3');
  });

  it('should be disabled when loading', () => {
    renderWithProviders(<Button loading={true}>Loading</Button>);
    const button = screen.getByRole('button');

    expect(button).toBeDisabled();
  });

  it('should be disabled when disabled prop is true', () => {
    renderWithProviders(<Button disabled={true}>Disabled</Button>);
    const button = screen.getByRole('button');

    expect(button).toBeDisabled();
  });

  it('should apply full width', () => {
    renderWithProviders(<Button fullWidth={true}>Full Width</Button>);
    const button = screen.getByRole('button');

    expect(button).toHaveClass('w-full');
  });

  it('should not trigger click when disabled', async () => {
    const handleClick = vi.fn();
    renderWithProviders(
      <Button disabled={true} onClick={handleClick}>
        Disabled
      </Button>
    );

    const button = screen.getByRole('button');
    await userEvent.click(button);

    expect(handleClick).not.toHaveBeenCalled();
  });

  it('should show loading spinner', () => {
    const { container } = renderWithProviders(<Button loading={true}>Loading</Button>);
    const spinner = container.querySelector('svg');

    expect(spinner).toBeInTheDocument();
  });

  it('should have aria-disabled attribute when disabled', () => {
    renderWithProviders(<Button disabled={true}>Disabled</Button>);
    const button = screen.getByRole('button');

    expect(button).toHaveAttribute('aria-disabled', 'true');
  });

  it('should have correct type attribute', () => {
    renderWithProviders(<Button type="submit">Submit</Button>);
    const button = screen.getByRole('button');

    expect(button).toHaveAttribute('type', 'submit');
  });
});

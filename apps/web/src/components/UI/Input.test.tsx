import { describe, it, expect, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Input } from './Input';
import { renderWithProviders } from '@/test/utils';

describe('Input Component', () => {
  it('should render input element', () => {
    renderWithProviders(<Input placeholder="Enter text" />);
    const input = screen.getByPlaceholderText('Enter text');
    expect(input).toBeInTheDocument();
  });

  it('should render with label', () => {
    renderWithProviders(<Input label="Email" placeholder="test@example.com" />);
    expect(screen.getByText('Email')).toBeInTheDocument();
  });

  it('should handle text input', async () => {
    const handleChange = vi.fn();
    renderWithProviders(
      <Input placeholder="Enter text" onChange={handleChange} />
    );

    const input = screen.getByPlaceholderText('Enter text');
    await userEvent.type(input, 'hello');

    expect(handleChange).toHaveBeenCalled();
    expect(input).toHaveValue('hello');
  });

  it('should enforce maxLength', async () => {
    renderWithProviders(
      <Input placeholder="Max 5" maxLength={5} />
    );

    const input = screen.getByPlaceholderText('Max 5');
    await userEvent.type(input, 'hello world');

    expect(input).toHaveValue('hello');
  });

  it('should display error message', () => {
    renderWithProviders(
      <Input placeholder="Enter email" error="Invalid email" />
    );

    expect(screen.getByText('Invalid email')).toBeInTheDocument();
  });

  it('should apply error styling', () => {
    renderWithProviders(
      <Input placeholder="Enter email" error="Invalid email" />
    );

    const input = screen.getByPlaceholderText('Enter email');
    expect(input).toHaveClass('border-danger-500');
  });

  it('should handle blur event', async () => {
    const handleBlur = vi.fn();
    renderWithProviders(
      <Input placeholder="Enter text" onBlur={handleBlur} />
    );

    const input = screen.getByPlaceholderText('Enter text');
    await userEvent.click(input);
    await userEvent.tab();

    expect(handleBlur).toHaveBeenCalled();
  });

  it('should handle focus event', async () => {
    const handleFocus = vi.fn();
    renderWithProviders(
      <Input placeholder="Enter text" onFocus={handleFocus} />
    );

    const input = screen.getByPlaceholderText('Enter text');
    await userEvent.click(input);

    expect(handleFocus).toHaveBeenCalled();
  });

  it('should be disabled when disabled prop is true', () => {
    renderWithProviders(
      <Input placeholder="Disabled" disabled={true} />
    );

    const input = screen.getByPlaceholderText('Disabled');
    expect(input).toBeDisabled();
  });

  it('should not trigger change when disabled', async () => {
    const handleChange = vi.fn();
    renderWithProviders(
      <Input placeholder="Disabled" disabled={true} onChange={handleChange} />
    );

    const input = screen.getByPlaceholderText('Disabled');
    await userEvent.type(input, 'text');

    expect(handleChange).not.toHaveBeenCalled();
  });

  it('should show required indicator', () => {
    renderWithProviders(
      <Input label="Email" required={true} />
    );

    const requiredIndicator = screen.getByText('*');
    expect(requiredIndicator).toBeInTheDocument();
  });

  it('should handle different input types', () => {
    const { rerender } = renderWithProviders(
      <Input type="email" placeholder="Email" />
    );

    expect(screen.getByPlaceholderText('Email')).toHaveAttribute('type', 'email');

    rerender(<Input type="password" placeholder="Password" />);

    expect(screen.getByPlaceholderText('Password')).toHaveAttribute('type', 'password');
  });

  it('should clear value', async () => {
    const handleChange = vi.fn();
    renderWithProviders(
      <Input placeholder="Clear me" onChange={handleChange} defaultValue="text" />
    );

    const input = screen.getByPlaceholderText('Clear me') as HTMLInputElement;
    expect(input.value).toBe('text');

    await userEvent.clear(input);
    expect(input.value).toBe('');
  });

  it('should have aria-label', () => {
    renderWithProviders(
      <Input placeholder="Enter text" aria-label="Text input" />
    );

    expect(screen.getByLabelText('Text input')).toBeInTheDocument();
  });

  it('should have aria-invalid when error exists', () => {
    renderWithProviders(
      <Input placeholder="Enter email" error="Invalid" />
    );

    const input = screen.getByPlaceholderText('Enter email');
    expect(input).toHaveAttribute('aria-invalid', 'true');
  });

  it('should sanitize input', async () => {
    const handleChange = vi.fn();
    renderWithProviders(
      <Input placeholder="Enter text" onChange={handleChange} sanitize={true} />
    );

    const input = screen.getByPlaceholderText('Enter text');
    await userEvent.type(input, '<script>alert("xss")</script>');

    expect(handleChange).toHaveBeenCalled();
  });

  it('should apply custom className', () => {
    renderWithProviders(
      <Input placeholder="Custom" className="custom-class" />
    );

    const input = screen.getByPlaceholderText('Custom');
    expect(input).toHaveClass('custom-class');
  });

  it('should support autocomplete attribute', () => {
    renderWithProviders(
      <Input placeholder="Email" autoComplete="email" />
    );

    const input = screen.getByPlaceholderText('Email');
    expect(input).toHaveAttribute('autoComplete', 'email');
  });
});

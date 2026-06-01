import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import { Card } from './Card';
import { renderWithProviders } from '@/test/utils';

describe('Card Component', () => {
  it('should render card with children', () => {
    renderWithProviders(
      <Card>
        <div>Card content</div>
      </Card>
    );

    expect(screen.getByText('Card content')).toBeInTheDocument();
  });

  it('should render card with title', () => {
    renderWithProviders(
      <Card title="My Card">
        <div>Content</div>
      </Card>
    );

    expect(screen.getByText('My Card')).toBeInTheDocument();
  });

  it('should render card with subtitle', () => {
    renderWithProviders(
      <Card title="Title" subtitle="Subtitle">
        <div>Content</div>
      </Card>
    );

    expect(screen.getByText('Subtitle')).toBeInTheDocument();
  });

  it('should apply default padding', () => {
    const { container } = renderWithProviders(
      <Card>
        <div>Content</div>
      </Card>
    );

    const card = container.querySelector('[class*="p-"]');
    expect(card).toHaveClass('p-6');
  });

  it('should apply custom padding', () => {
    const { container } = renderWithProviders(
      <Card padding="p-4">
        <div>Content</div>
      </Card>
    );

    const card = container.querySelector('[class*="p-"]');
    expect(card).toHaveClass('p-4');
  });

  it('should have rounded corners', () => {
    const { container } = renderWithProviders(
      <Card>
        <div>Content</div>
      </Card>
    );

    const card = container.firstChild;
    expect(card).toHaveClass('rounded-lg');
  });

  it('should have box shadow', () => {
    const { container } = renderWithProviders(
      <Card>
        <div>Content</div>
      </Card>
    );

    const card = container.firstChild;
    expect(card).toHaveClass('shadow');
  });

  it('should render header when provided', () => {
    renderWithProviders(
      <Card
        title="Header"
        headerAction={<button>Action</button>}
      >
        <div>Content</div>
      </Card>
    );

    expect(screen.getByText('Header')).toBeInTheDocument();
    expect(screen.getByText('Action')).toBeInTheDocument();
  });

  it('should render footer when provided', () => {
    renderWithProviders(
      <Card footer={<div>Footer content</div>}>
        <div>Content</div>
      </Card>
    );

    expect(screen.getByText('Footer content')).toBeInTheDocument();
  });

  it('should apply custom className', () => {
    const { container } = renderWithProviders(
      <Card className="custom-class">
        <div>Content</div>
      </Card>
    );

    const card = container.firstChild;
    expect(card).toHaveClass('custom-class');
  });

  it('should render with border', () => {
    const { container } = renderWithProviders(
      <Card bordered={true}>
        <div>Content</div>
      </Card>
    );

    const card = container.firstChild;
    expect(card).toHaveClass('border');
  });

  it('should support hover effect', () => {
    const { container } = renderWithProviders(
      <Card hoverable={true}>
        <div>Content</div>
      </Card>
    );

    const card = container.firstChild;
    expect(card).toHaveClass('hover:shadow-lg');
  });

  it('should render multiple children', () => {
    renderWithProviders(
      <Card>
        <div>First child</div>
        <div>Second child</div>
      </Card>
    );

    expect(screen.getByText('First child')).toBeInTheDocument();
    expect(screen.getByText('Second child')).toBeInTheDocument();
  });

  it('should handle empty card', () => {
    const { container } = renderWithProviders(<Card />);

    expect(container.firstChild).toBeInTheDocument();
  });

  it('should render with loading state', () => {
    renderWithProviders(
      <Card loading={true}>
        <div>Content</div>
      </Card>
    );

    const spinner = screen.queryByTestId('loader');
    expect(spinner).toBeTruthy();
  });

  it('should apply spacing between elements', () => {
    const { container } = renderWithProviders(
      <Card spacing="space-y-4">
        <div>Item 1</div>
        <div>Item 2</div>
      </Card>
    );

    const card = container.querySelector('[class*="space-y"]');
    expect(card).toHaveClass('space-y-4');
  });

  it('should support maxWidth prop', () => {
    const { container } = renderWithProviders(
      <Card maxWidth="max-w-lg">
        <div>Content</div>
      </Card>
    );

    const card = container.firstChild;
    expect(card).toHaveClass('max-w-lg');
  });
});

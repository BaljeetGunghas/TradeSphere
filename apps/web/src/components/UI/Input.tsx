'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { sanitizeInput } from '@/lib/xss';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  sanitize?: boolean;
  maxLength?: number;
}

export function Input({
  label,
  error,
  sanitize = true,
  maxLength = 1000,
  className,
  value,
  onChange,
  ...props
}: InputProps) {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let inputValue = e.target.value;

    if (sanitize && typeof inputValue === 'string') {
      inputValue = sanitizeInput(inputValue, maxLength);
    }

    onChange?.({
      ...e,
      target: {
        ...e.target,
        value: inputValue,
      },
    } as React.ChangeEvent<HTMLInputElement>);
  };

  return (
    <div className="w-full">
      {label && (
        <label htmlFor={props.id} className="label">
          {label}
        </label>
      )}
      <input
        value={value}
        onChange={handleChange}
        maxLength={maxLength}
        className={cn(
          'input',
          error && 'border-red-500 dark:border-red-500',
          className
        )}
        {...props}
      />
      {error && (
        <p className="text-red-600 dark:text-red-400 text-xs mt-1">{error}</p>
      )}
    </div>
  );
}

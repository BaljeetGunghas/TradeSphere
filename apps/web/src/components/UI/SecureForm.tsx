'use client';

import React, { ReactNode, useEffect, useState } from 'react';
import { getCSRFToken } from '@/lib/csrf';

interface SecureFormProps extends React.FormHTMLAttributes<HTMLFormElement> {
  children: ReactNode;
  onSecureSubmit: (e: React.FormEvent<HTMLFormElement>) => Promise<void> | void;
}

/**
 * SecureForm wrapper that automatically includes CSRF token for POST/PUT/PATCH/DELETE
 * The CSRF token is automatically added to the request headers by the API client
 * This component ensures the CSRF token is fetched before form submission
 */
export function SecureForm({
  children,
  onSecureSubmit,
  ...props
}: SecureFormProps) {
  const [csrfReady, setCSRFReady] = useState(false);
  const [csrfError, setCSRFError] = useState(false);

  useEffect(() => {
    // Pre-fetch CSRF token on component mount for mutation forms
    const preloadCSRF = async () => {
      try {
        await getCSRFToken();
        setCSRFReady(true);
      } catch (error) {
        console.error('Failed to preload CSRF token:', error);
        setCSRFError(true);
      }
    };

    preloadCSRF();
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!csrfReady && !csrfError) {
      // Wait for CSRF token to be ready
      try {
        await getCSRFToken();
        setCSRFReady(true);
      } catch (error) {
        setCSRFError(true);
        return;
      }
    }

    if (csrfError) {
      alert('Security verification failed. Please refresh the page and try again.');
      return;
    }

    await onSecureSubmit(e);
  };

  return (
    <form {...props} onSubmit={handleSubmit}>
      {children}
    </form>
  );
}

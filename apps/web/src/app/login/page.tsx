'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lock, Mail, AlertCircle } from 'lucide-react';
import { Button } from '@/components/UI';
import { useLogin } from '@/hooks/api';
import { getErrorMessage } from '@/lib/errors';
import { validateEmail, validatePasswordStrength, escapeHtml } from '@/lib/xss';
import { getCSRFToken } from '@/lib/csrf';
import { sessionManager, getJWTExpiration } from '@/lib/session';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [csrfError, setCSRFError] = useState(false);
  const { mutate: login, isPending } = useLogin();

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    if (!email) {
      errors.email = 'Email is required';
    } else if (!validateEmail(email)) {
      errors.email = 'Please enter a valid email address';
    }

    if (!password) {
      errors.password = 'Password is required';
    } else if (password.length < 8) {
      errors.password = 'Password must be at least 8 characters';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationErrors({});
    setCSRFError(false);

    if (!validateForm()) {
      return;
    }

    // Verify CSRF token exists before submission
    try {
      await getCSRFToken();
    } catch (error) {
      setCSRFError(true);
      setValidationErrors({
        submit: 'Security verification failed. Please refresh the page and try again.',
      });
      return;
    }

    login(
      { email, password },
      {
        onSuccess: (data) => {
          // Set session metadata from login response
          if (data.expiresIn) {
            sessionManager.setTokenMetadata(data.expiresIn, data.refreshToken);
          }

          router.push('/dashboard');
        },
        onError: (error) => {
          setValidationErrors({
            submit: getErrorMessage(error),
          });
        },
      }
    );
  };

  const submitError = validationErrors.submit;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 to-primary-100 dark:from-gray-900 dark:to-gray-800 px-4">
      <div className="w-full max-w-md">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8 space-y-6">
          <div className="text-center space-y-2">
            <h1 className="text-3xl font-bold text-primary-600 dark:text-primary-400">
              TradeSphere
            </h1>
            <p className="text-gray-500 dark:text-gray-400">Trading & Portfolio Management</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {submitError && (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 px-4 py-3 rounded-lg text-sm flex items-start gap-3">
                <AlertCircle size={18} className="flex-shrink-0 mt-0.5" />
                <span>{escapeHtml(submitError)}</span>
              </div>
            )}

            {csrfError && (
              <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 text-yellow-600 dark:text-yellow-400 px-4 py-3 rounded-lg text-sm flex items-start gap-3">
                <AlertCircle size={18} className="flex-shrink-0 mt-0.5" />
                <span>Security token not available. Please refresh and try again.</span>
              </div>
            )}

            <div>
              <label htmlFor="email" className="label">
                Email Address
              </label>
              <div className="relative">
                <Mail
                  className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                  size={20}
                  aria-hidden="true"
                />
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (validationErrors.email) {
                      setValidationErrors((prev) => {
                        const next = { ...prev };
                        delete next.email;
                        return next;
                      });
                    }
                  }}
                  placeholder="trader@tradesphere.com"
                  className={`input pl-10 ${validationErrors.email ? 'border-red-500' : ''}`}
                  required
                  autoComplete="email"
                  disabled={isPending}
                  spellCheck="false"
                  autoCapitalize="off"
                />
              </div>
              {validationErrors.email && (
                <p className="text-red-600 dark:text-red-400 text-xs mt-1">
                  {escapeHtml(validationErrors.email)}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="password" className="label">
                Password
              </label>
              <div className="relative">
                <Lock
                  className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                  size={20}
                  aria-hidden="true"
                />
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (validationErrors.password) {
                      setValidationErrors((prev) => {
                        const next = { ...prev };
                        delete next.password;
                        return next;
                      });
                    }
                  }}
                  placeholder="••••••••"
                  className={`input pl-10 ${validationErrors.password ? 'border-red-500' : ''}`}
                  required
                  autoComplete="current-password"
                  disabled={isPending}
                />
              </div>
              {validationErrors.password && (
                <p className="text-red-600 dark:text-red-400 text-xs mt-1">
                  {escapeHtml(validationErrors.password)}
                </p>
              )}
            </div>

            <Button fullWidth loading={isPending} type="submit">
              Sign In
            </Button>
          </form>

          <p className="text-center text-sm text-gray-500 dark:text-gray-400">
            CLIENT role credentials required
          </p>
        </div>
      </div>
    </div>
  );
}

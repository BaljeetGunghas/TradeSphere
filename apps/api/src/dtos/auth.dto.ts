/**
 * Authentication DTOs
 * Data transfer objects for auth endpoints
 */

export class SignupRequestDTO {
  email!: string;
  password!: string;
  firstName!: string;
  lastName!: string;
  phone!: string;
  role?: string;
}

export class LoginRequestDTO {
  email!: string;
  password!: string;
  deviceId?: string;
}

export class RefreshTokenRequestDTO {
  refreshToken!: string;
}

export class VerifyEmailRequestDTO {
  token!: string;
}

export class RequestPasswordResetDTO {
  email!: string;
}

export class ResetPasswordRequestDTO {
  token!: string;
  password!: string;
  confirmPassword!: string;
}

export class ChangePasswordRequestDTO {
  oldPassword!: string;
  newPassword!: string;
  confirmPassword!: string;
}

export class LogoutRequestDTO {
  refreshToken?: string;
}

export class SendOTPRequestDTO {
  identifier!: string;
  type!: 'email' | 'phone';
}

export class VerifyOTPRequestDTO {
  identifier!: string;
  otp!: string;
}

export class UserResponseDTO {
  id!: string;
  uuid!: string;
  email!: string;
  phone!: string;
  firstName!: string;
  lastName!: string;
  role!: string;
  status!: string;
  emailVerified!: boolean;
  phoneVerified!: boolean;
  createdAt!: Date;
  updatedAt!: Date;
}

export class AuthResponseDTO {
  user!: UserResponseDTO;
  accessToken!: string;
  refreshToken!: string;
  expiresIn!: Date;
  tokenType: string = 'Bearer';
}

export class TokenResponseDTO {
  accessToken!: string;
  refreshToken!: string;
  expiresIn!: Date;
  tokenType: string = 'Bearer';
}

export class ErrorResponseDTO {
  success: boolean = false;
  error!: {
    code: string;
    message: string;
    details?: any;
  };
}

export class ValidationErrorDTO {
  success: boolean = false;
  error!: {
    code: string;
    message: string;
    details?: {
      field: string;
      message: string;
    }[];
  };
}

export class PasswordResetResponseDTO {
  success: boolean = true;
  message: string = 'Password reset instructions sent to your email';
  resetToken!: string;
}

export class EmailVerificationResponseDTO {
  success: boolean = true;
  message: string = 'Email verified successfully';
  user!: UserResponseDTO;
}

export class DeviceResponseDTO {
  deviceId!: string;
  deviceName!: string;
  browser!: string;
  os!: string;
  lastActivityAt!: Date;
  isCurrentDevice?: boolean;
}

export class SessionResponseDTO {
  id!: string;
  deviceId!: string;
  deviceName!: string;
  browser!: string;
  os!: string;
  ipAddress!: string;
  lastUsedAt!: Date;
  isActive!: boolean;
}

export class ProfileResponseDTO {
  user!: UserResponseDTO;
  devices!: DeviceResponseDTO[];
  sessions!: SessionResponseDTO[];
}

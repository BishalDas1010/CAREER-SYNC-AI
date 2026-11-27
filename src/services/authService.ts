export interface AuthCredentials {
  email: string;
  password: string;
  fullName?: string;
}

export interface AuthSessionUser {
  id: string;
  name: string;
  email: string;
}

/**
 * Frontend-Only Authentication Service
 *
 * TODO: Replace mock delays and static session objects with real backend auth calls
 * (e.g., POST /api/v1/auth/login, POST /api/v1/auth/register, POST /api/v1/auth/logout).
 */
export const authService = {
  async signIn(credentials: AuthCredentials): Promise<AuthSessionUser> {
    await new Promise((resolve) => setTimeout(resolve, 650));
    const localNamePart = credentials.email.split('@')[0] || 'Elena Chen';
    const formattedName = localNamePart
      .split(/[._-]/)
      .filter(Boolean)
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(' ');

    return {
      id: `user-${Date.now()}`,
      name: formattedName || 'Elena Chen',
      email: credentials.email.trim(),
    };
  },

  async signUp(credentials: AuthCredentials): Promise<AuthSessionUser> {
    await new Promise((resolve) => setTimeout(resolve, 750));
    return {
      id: `user-${Date.now()}`,
      name: credentials.fullName?.trim() || 'Career-Sync User',
      email: credentials.email.trim(),
    };
  },

  async requestPasswordReset(_email: string): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, 500));
    // TODO: Connect to POST /api/v1/auth/forgot-password
  },

  async signOut(): Promise<void> {
    // TODO: Revoke refresh token / clear auth cookies via backend logout endpoint
    await new Promise((resolve) => setTimeout(resolve, 200));
  },
};

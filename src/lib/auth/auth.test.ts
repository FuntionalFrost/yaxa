import { describe, it, expect, vi, beforeEach } from 'vitest';

const mockAuthClient = {
	getSession: vi.fn(async () => ({ data: null })),
	signIn: {
		email: vi.fn(async () => ({ data: { user: { id: '1' } } })),
		social: vi.fn(async () => ({})),
		magicLink: vi.fn(async () => ({ data: { status: true } })),
		passkey: vi.fn(async () => ({ data: { user: { id: '1' } } }))
	},
	signUp: {
		email: vi.fn(async () => ({ data: { user: { id: '2' } } }))
	},
	passkey: {
		addPasskey: vi.fn(async () => ({ data: { id: 'pk_1' } })),
		listUserPasskeys: vi.fn(async () => ({
			data: [{ id: 'pk_1', name: 'MacBook', createdAt: '2026-11-01' }]
		})),
		deletePasskey: vi.fn(async () => ({ data: { status: true } }))
	},
	twoFactor: {
		enable: vi.fn(async () => ({
			data: {
				totpURI: 'otpauth://totp/Yaxa:user@example.com?secret=JBSWY3DPEHPK3PXP',
				backupCodes: ['CODE-1', 'CODE-2']
			}
		})),
		verifyTotp: vi.fn(async () => ({ data: { status: true } })),
		disable: vi.fn(async () => ({ data: { status: true } }))
	},
	forgetPassword: vi.fn(async () => ({ data: { status: true } })),
	resetPassword: vi.fn(async () => ({ data: { status: true } })),
	changeEmail: vi.fn(async () => ({ data: { status: true } })),
	signOut: vi.fn(async () => ({}))
};

vi.mock('better-auth/svelte', () => ({
	createAuthClient: vi.fn(() => mockAuthClient)
}));

vi.mock('better-auth/client/plugins', () => ({
	twoFactorClient: vi.fn(() => ({}))
}));

import {
	AuthCard,
	SignInCard,
	SignUpCard,
	ResetPasswordCard,
	PasskeyUI,
	TwoFactorModal,
	useAuth,
	createYaxaAuth,
	createYaxaAuthHook
} from './index.js';
import { renderComponent } from '#lib/testing/index.js';

describe('yaxa-svelte/auth', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		mockAuthClient.getSession.mockResolvedValue({ data: null });
	});

	it('exports all turnkey Auth components, useAuth composable, and server auth helpers', () => {
		expect(AuthCard).toBeDefined();
		expect(SignInCard).toBeDefined();
		expect(SignUpCard).toBeDefined();
		expect(ResetPasswordCard).toBeDefined();
		expect(PasskeyUI).toBeDefined();
		expect(TwoFactorModal).toBeDefined();
		expect(typeof useAuth).toBe('function');
		expect(typeof createYaxaAuth).toBe('function');
		expect(typeof createYaxaAuthHook).toBe('function');
	});

	it('handles useAuth signIn, signUp, passkey, 2FA, error, and signOut flows', async () => {
		const auth = useAuth({ baseURL: 'https://app.test' });

		mockAuthClient.getSession.mockResolvedValue({
			data: { user: { id: 'u1', email: 'ada@yaxa.dev' }, session: { id: 's1' } } as any
		});
		const signedIn = await auth.signInWithEmail('ada@yaxa.dev', 'secret123');
		expect(signedIn).toBe(true);
		expect(auth.isAuthenticated).toBe(true);
		expect(auth.user?.email).toBe('ada@yaxa.dev');

		mockAuthClient.signIn.email.mockResolvedValueOnce({
			error: { message: 'Invalid credentials' }
		} as any);
		const failed = await auth.signInWithEmail('ada@yaxa.dev', 'wrong');
		expect(failed).toBe(false);
		expect(auth.error).toBe('Invalid credentials');

		const keys = await auth.listPasskeys();
		expect(keys).toHaveLength(1);
		expect(await auth.addPasskey('Work Key')).toBe(true);
		expect(await auth.deletePasskey('pk_1')).toBe(true);

		const twoFa = await auth.enable2FA('secret123');
		expect(twoFa?.totpURI).toContain('otpauth://totp');
		expect(await auth.verify2FA('123456')).toBe(true);
		expect(await auth.disable2FA('secret123')).toBe(true);

		await auth.signOut();
		expect(auth.user).toBeNull();
		expect(auth.isAuthenticated).toBe(false);
	});

	it('renders AuthCard variants, PasskeyUI, and TwoFactorModal cleanly', async () => {
		const r1 = renderComponent(SignInCard, {});
		expect(r1.target.textContent).toContain('Welcome back');
		r1.cleanup();

		const r2 = renderComponent(SignUpCard, {});
		expect(r2.target.textContent).toContain('Create an account');
		r2.cleanup();

		const r3 = renderComponent(ResetPasswordCard, {});
		expect(r3.target.textContent).toContain('Set new password');
		r3.cleanup();

		const r4 = renderComponent(PasskeyUI, {
			mode: 'card'
		});
		expect(r4.target.textContent).toContain('Passkeys & Biometrics');
		r4.cleanup();

		const r5 = renderComponent(TwoFactorModal, {
			open: false
		});
		expect(r5.target).toBeTruthy();
		r5.cleanup();

		// Interactive mode toggle from Sign In -> Forgot Password inside AuthCard
		const r6 = renderComponent(AuthCard, {
			showForgotPassword: true,
			showMagicLinkToggle: true
		});
		const forgotBtn = Array.from(r6.target.querySelectorAll('button')).find((b) =>
			b.textContent?.includes('Forgot password?')
		);
		forgotBtn?.click();
		await Promise.resolve();
		expect(r6.target.textContent).toContain('Reset your password');
		r6.cleanup();
	});
});

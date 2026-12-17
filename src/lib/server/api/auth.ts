// Tipos
import type { ApiResult } from '$lib/server/api/client';
import type { AccountContext } from '$lib/server/context';
import type { MemberRole } from '$lib/domain/account';

// Librerías
import { z } from 'zod';

// Servidor
import { apiRequest } from '$lib/server/api/client';
import { storeMoneyShape } from '$lib/server/api/countries';
import { memberRoleSchema } from '$lib/server/api/statuses';

/**
 * Endpoints de sesión y cuenta de la API. Ver `ecommerce-api/src/modules/auth`.
 *
 * Todos reenvían la IP de quien hizo la petición: la API limita el login y el
 * refresh por IP, y sin ella todas las dueñas de todas las tiendas compartirían
 * la cuota del servidor de la tienda.
 */

const storeSchema = z.object({
	id: z.string(),
	name: z.string(),
	slug: z.string(),
	role: memberRoleSchema,
	...storeMoneyShape
});

const userSchema = z.object({
	id: z.string(),
	email: z.string(),
	fullName: z.string().nullable()
});

const sessionSchema = z.object({
	accessToken: z.string().min(1),
	refreshToken: z.string().min(1),
	/** Segundos de validez del access token. */
	expiresIn: z.number().int().positive(),
	user: userSchema,
	stores: z.array(storeSchema),
	/** Tienda a la que está atado el token. Null si la cuenta no es miembro de ninguna. */
	activeStoreId: z.string().nullable()
});

/** Cómo entra la cuenta: con contraseña, con Google, o con las dos. */
const signInSchema = z.object({
	hasPassword: z.boolean(),
	/** Null si Google no está vinculado. */
	google: z
		.object({
			email: z.string(),
			linkedAt: z.string()
		})
		.nullable()
});

const meSchema = z.object({
	user: userSchema,
	stores: z.array(storeSchema),
	isPlatformAdmin: z.boolean(),
	/**
	 * Opcional a propósito: `requireAdmin` lee `me` en cada página del panel, y
	 * una API que aún no lo manda no debe tumbar el panel.
	 */
	signIn: signInSchema.optional()
});

export type ApiSession = z.infer<typeof sessionSchema>;
export type ApiMe = z.infer<typeof meSchema>;
export type ApiSessionStore = z.infer<typeof storeSchema>;

export function login(
	email: string,
	password: string,
	clientIp: string | null
): Promise<ApiResult<ApiSession>> {
	return apiRequest('/auth/login', sessionSchema, {
		method: 'POST',
		body: { email, password },
		clientIp
	});
}

export interface RegisterInput {
	email: string;
	password: string;
	fullName: string;
	storeName: string;
	storeSlug: string;
	/** ISO alfa-2. De él salen la moneda, el locale y la zona horaria de la tienda. */
	country: string;
	whatsappPhone: string;
	/** El plan que eligió en la página de precios. Sin él, la API pone el básico. */
	planCode?: string;
}

/** Crea la tienda y la cuenta de su dueña. Devuelve la sesión ya iniciada. */
export function register(
	input: RegisterInput,
	clientIp: string | null
): Promise<ApiResult<ApiSession>> {
	return apiRequest('/auth/register', sessionSchema, {
		method: 'POST',
		body: input,
		clientIp
	});
}

// ---------------------------------------------------------------------------
// Google
// ---------------------------------------------------------------------------

/**
 * Lo que responde `POST /auth/google`: la cuenta ya existe (o se acaba de
 * vincular por correo) y viene su sesión, o no existe y hay que terminar el
 * registro con los datos de la tienda.
 */
const googleSignInSchema = z.discriminatedUnion('status', [
	z.object({ status: z.literal('session'), session: sessionSchema }),
	z.object({
		status: z.literal('signup_required'),
		/** Prueba de 15 minutos, firmada por la API, de que Google confirmó este correo. */
		signupToken: z.string().min(1),
		email: z.string(),
		fullName: z.string().nullable()
	})
]);

export type GoogleSignIn = z.infer<typeof googleSignInSchema>;

export interface GoogleExchangeInput {
	/** El `code` que Google dejó en el callback. */
	code: string;
	/** El verificador PKCE guardado en la cookie `globerce_oauth`. */
	codeVerifier: string;
	/** La misma URI de callback con que se pidió el código: Google la vuelve a exigir. */
	redirectUri: string;
}

/**
 * Canjea el código de Google. El canje, la verificación del `id_token` y la
 * elección de la cuenta los hace la API: este servidor nunca ve el
 * `client_secret` ni decide quién es quién.
 */
export function signInWithGoogle(
	input: GoogleExchangeInput,
	clientIp: string | null
): Promise<ApiResult<GoogleSignIn>> {
	return apiRequest('/auth/google', googleSignInSchema, {
		method: 'POST',
		body: input,
		clientIp
	});
}

export interface GoogleRegisterInput {
	signupToken: string;
	storeName: string;
	storeSlug: string;
	/** ISO alfa-2, como en `RegisterInput`. */
	country: string;
	whatsappPhone: string;
	planCode?: string;
	/** Reemplaza el nombre que dio Google. Solo se manda cuando Google no dio ninguno. */
	fullName?: string;
}

/** Termina el registro con Google: crea la tienda y la cuenta sin contraseña. */
export function registerWithGoogle(
	input: GoogleRegisterInput,
	clientIp: string | null
): Promise<ApiResult<ApiSession>> {
	return apiRequest('/auth/google/register', sessionSchema, {
		method: 'POST',
		body: input,
		clientIp
	});
}

/**
 * Quita el vínculo con Google. La API lo rechaza (`password_required`) si la
 * cuenta no tiene contraseña: sin ella se quedaría sin forma de entrar. Esta
 * sesión sigue viva; las demás de la cuenta se cierran.
 */
export function unlinkGoogle(
	ctx: AccountContext,
	input: { refreshToken: string }
): Promise<ApiResult<undefined>> {
	return apiRequest('/auth/identities/google/unlink', z.undefined(), {
		method: 'POST',
		body: input,
		accessToken: ctx.accessToken,
		clientIp: ctx.clientIp
	});
}

/** Otra tienda para la cuenta de la sesión. Devuelve una sesión ya atada a ella. */
export function createStore(
	ctx: AccountContext,
	input: Omit<RegisterInput, 'email' | 'password' | 'fullName'>,
	refreshToken: string
): Promise<ApiResult<ApiSession>> {
	return apiRequest('/auth/stores', sessionSchema, {
		method: 'POST',
		body: { ...input, refreshToken },
		accessToken: ctx.accessToken,
		clientIp: ctx.clientIp
	});
}

export function refresh(
	refreshToken: string,
	clientIp: string | null
): Promise<ApiResult<ApiSession>> {
	return apiRequest('/auth/refresh', sessionSchema, {
		method: 'POST',
		body: { refreshToken },
		clientIp
	});
}

/** Emite una sesión atada a otra tienda de la misma cuenta. La anterior queda anulada. */
export function switchStore(
	ctx: AccountContext,
	storeId: string,
	refreshToken: string
): Promise<ApiResult<ApiSession>> {
	return apiRequest('/auth/switch-store', sessionSchema, {
		method: 'POST',
		body: { storeId, refreshToken },
		accessToken: ctx.accessToken,
		clientIp: ctx.clientIp
	});
}

export function me(accessToken: string, clientIp: string | null): Promise<ApiResult<ApiMe>> {
	return apiRequest('/auth/me', meSchema, { accessToken, clientIp });
}

export function logout(
	refreshToken: string,
	clientIp: string | null
): Promise<ApiResult<undefined>> {
	return apiRequest('/auth/logout', z.undefined(), {
		method: 'POST',
		body: { refreshToken },
		clientIp
	});
}

// ---------------------------------------------------------------------------
// Contraseña
// ---------------------------------------------------------------------------

/** La API responde igual exista o no la cuenta. */
export function forgotPassword(
	email: string,
	clientIp: string | null
): Promise<ApiResult<undefined>> {
	return apiRequest('/auth/password/forgot', z.undefined(), {
		method: 'POST',
		body: { email },
		clientIp
	});
}

/** Fija la contraseña con el enlace del correo. Cierra todas las sesiones de la cuenta. */
export function resetPassword(
	token: string,
	password: string,
	clientIp: string | null
): Promise<ApiResult<undefined>> {
	return apiRequest('/auth/password/reset', z.undefined(), {
		method: 'POST',
		body: { token, password },
		clientIp
	});
}

/** Esta sesión sigue viva; las demás de la cuenta se cierran. */
export function changePassword(
	ctx: AccountContext,
	input: { currentPassword: string; newPassword: string; refreshToken: string }
): Promise<ApiResult<undefined>> {
	return apiRequest('/auth/password/change', z.undefined(), {
		method: 'POST',
		body: input,
		accessToken: ctx.accessToken,
		clientIp: ctx.clientIp
	});
}

/**
 * Crea la primera contraseña de una cuenta solo-Google. La API responde
 * `password_already_set` si ya tiene una: para cambiarla está `changePassword`.
 * Esta sesión sigue viva; las demás de la cuenta se cierran.
 */
export function setPassword(
	ctx: AccountContext,
	input: { newPassword: string; refreshToken: string }
): Promise<ApiResult<undefined>> {
	return apiRequest('/auth/password/set', z.undefined(), {
		method: 'POST',
		body: input,
		accessToken: ctx.accessToken,
		clientIp: ctx.clientIp
	});
}

// ---------------------------------------------------------------------------
// Invitaciones
// ---------------------------------------------------------------------------

export interface InvitationPreview {
	store_name: string;
	store_slug: string;
	email: string;
	role: MemberRole;
	account_exists: boolean;
	expires_at: string;
}

const invitationPreviewSchema = z
	.object({
		storeName: z.string(),
		storeSlug: z.string(),
		email: z.string(),
		role: memberRoleSchema,
		accountExists: z.boolean(),
		expiresAt: z.string()
	})
	.transform((preview): InvitationPreview => ({
		store_name: preview.storeName,
		store_slug: preview.storeSlug,
		email: preview.email,
		role: preview.role,
		account_exists: preview.accountExists,
		expires_at: preview.expiresAt
	}));

export function previewInvitation(
	token: string,
	clientIp: string | null
): Promise<ApiResult<InvitationPreview>> {
	return apiRequest(`/auth/invitations/${encodeURIComponent(token)}`, invitationPreviewSchema, {
		clientIp
	});
}

export function acceptInvitation(
	input: { token: string; password: string; fullName?: string },
	clientIp: string | null
): Promise<ApiResult<ApiSession>> {
	return apiRequest('/auth/invitations/accept', sessionSchema, {
		method: 'POST',
		body: input,
		clientIp
	});
}

export interface AcceptInvitationGoogleInput extends GoogleExchangeInput {
	/** El enlace completo de la invitación: `<storeId>.<secreto>`. */
	token: string;
}

/**
 * Acepta la invitación con la cuenta de Google que la recibió. La API compara el
 * correo de Google con el invitado (`invitation_email_mismatch`) y responde la
 * sesión ya atada a la tienda invitada. El canje del `code` lo hace la API, igual
 * que en `signInWithGoogle`.
 */
export function acceptInvitationWithGoogle(
	input: AcceptInvitationGoogleInput,
	clientIp: string | null
): Promise<ApiResult<ApiSession>> {
	return apiRequest('/auth/invitations/accept-google', sessionSchema, {
		method: 'POST',
		body: input,
		clientIp
	});
}

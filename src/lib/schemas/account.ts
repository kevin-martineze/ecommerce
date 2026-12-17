// Librerías
import { z } from 'zod';

/** Doce caracteres y sin más reglas, igual que la API (ver `RegisterStoreDto`). */
export const PASSWORD_MIN = 12;

const email = z
	.string()
	.trim()
	.toLowerCase()
	// El campo vacío se queja de estar vacío; el mal escrito, de estarlo. Un
	// solo mensaje para los dos casos hace que el segundo suene a acusación.
	.min(1, 'Escribe tu correo.')
	.email('Correo inválido.')
	.max(255);

const newPassword = z
	.string()
	.min(PASSWORD_MIN, `La contraseña necesita al menos ${PASSWORD_MIN} caracteres.`)
	.max(200, 'La contraseña es demasiado larga.');

/** Contraseña nueva escrita dos veces. */
function withConfirmation<T extends z.ZodRawShape>(shape: T) {
	return z
		.object({ ...shape, password: newPassword, confirm: z.string() })
		.refine((value) => value.password === value.confirm, {
			message: 'Las contraseñas no coinciden.',
			path: ['confirm']
		});
}

export const forgotPasswordSchema = z.object({ email });

export const resetPasswordSchema = withConfirmation({
	token: z.string().min(20, 'El enlace no es válido. Pide uno nuevo.')
});

export const changePasswordSchema = z
	.object({
		currentPassword: z.string().min(1, 'Escribe tu contraseña actual.'),
		password: newPassword,
		confirm: z.string()
	})
	.refine((value) => value.password === value.confirm, {
		message: 'Las contraseñas no coinciden.',
		path: ['confirm']
	});

/** Crear la contraseña de una cuenta solo-Google: no hay una actual que pedir. */
export const setPasswordSchema = withConfirmation({});

export const memberRoleSchema = z.enum(['owner', 'staff'], {
	errorMap: () => ({ message: 'Elige un rol.' })
});

export const inviteSchema = z.object({ email, role: memberRoleSchema });

/** Aceptar con una cuenta que ya existe: solo su contraseña. */
export const acceptExistingSchema = z.object({
	token: z.string().min(20),
	password: z.string().min(1, 'Escribe tu contraseña.')
});

/** Aceptar creando la cuenta: nombre y contraseña nueva. */
export const acceptNewSchema = withConfirmation({
	token: z.string().min(20),
	fullName: z.string().trim().min(2, 'Escribe tu nombre.').max(120)
});

/** Código de plan, como lo valida `ActivatePlanDto` en la API. */
export const planCodeSchema = z
	.string()
	.trim()
	.toLowerCase()
	.regex(/^[a-z0-9-]{2,40}$/, 'Elige un plan.');

/**
 * Los dos tokens con que se guarda una tarjeta.
 *
 * Lo que llega del navegador es siempre un token de la pasarela, nunca un
 * número: el patrón lo exige. Si algún día llegara algo que parece una
 * tarjeta, esto lo corta antes de que salga de este servidor.
 */
export const paymentTokensSchema = z.object({
	cardToken: z
		.string()
		.trim()
		.min(8)
		.max(200)
		.regex(/^[A-Za-z0-9_-]+$/, 'No pudimos validar tu tarjeta.'),
	acceptanceToken: z.string().trim().min(4).max(5000)
});

export const STORE_SLUG_PATTERN = /^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$/;

/**
 * El país de la tienda, ISO alfa-2. Si se abren tiendas allá lo decide la API
 * (400 con su mensaje): el catálogo es suyo.
 */
const country = z
	.string()
	.trim()
	.toUpperCase()
	.regex(/^[A-Z]{2}$/, 'Elige el país de tu tienda.');

export const registerSchema = withConfirmation({
	storeName: z.string().trim().min(2, 'Ponle nombre a tu tienda.').max(80),
	country,
	storeSlug: z
		.string()
		.trim()
		.toLowerCase()
		.min(3, 'Elige la dirección de tu tienda.')
		.regex(
			STORE_SLUG_PATTERN,
			'La dirección admite minúsculas, números y guiones (3 a 40), y empieza y termina con letra o número.'
		),
	fullName: z.string().trim().min(2, 'Escribe tu nombre.').max(120),
	email,
	whatsappPhone: z
		.string()
		.trim()
		.min(1, 'Escribe el WhatsApp de ventas.')
		.transform((value) => value.replace(/\D/g, ''))
		.pipe(z.string().regex(/^\d{10,15}$/, 'El WhatsApp debe tener entre 10 y 15 dígitos.'))
});

/**
 * Los datos de la tienda, sin los de la cuenta.
 *
 * Es lo único que se pide cuando quien registra ya tiene sesión: su cuenta ya
 * existe, y volver a pedirle nombre y contraseña sería pedirle que se
 * registrara dos veces.
 */
export const storeFieldsSchema = registerSchema.innerType().pick({
	storeName: true,
	country: true,
	storeSlug: true,
	whatsappPhone: true
});

/**
 * Terminar el registro con Google: la tienda y, solo si Google no lo dio, el
 * nombre.
 *
 * El correo nunca viene del formulario sino de Google, sellado en la cookie
 * `globerce_google_signup` junto con el `signupToken` que lo respalda, y no
 * hay contraseña: la cuenta entra con Google. Aceptarlo del formulario
 * dejaría registrar a nombre de otro correo.
 *
 * El nombre sí se puede pedir: hay cuentas de Google sin él, y sin esto la
 * cuenta quedaba sin nombre. Con `askName` es obligatorio y viaja a la API;
 * sin él, lo que llegue en el campo (el nombre de Google, de solo lectura) se
 * descarta y la API usa el de Google.
 *
 * El país va igual que en el registro con correo: la tienda se abre en el que
 * la dueña confirme.
 */
export function googleRegisterSchema(askName: boolean) {
	return storeFieldsSchema.extend({
		fullName: askName
			? registerSchema.innerType().shape.fullName
			: z.unknown().transform((): undefined => undefined)
	});
}

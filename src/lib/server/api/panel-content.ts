// Tipos
import type { ApiResult } from '$lib/server/api/client';
import type { PanelContext } from '$lib/server/context';
import type { MoneyFormat } from '$lib/domain/money';
import type { Collection, HomeHighlight, StoreSettings } from '$lib/domain/settings';
import type { StorefrontTemplate } from '$lib/domain/templates';
import type { StoreTheme } from '$lib/domain/theme';

// Librerías
import { z } from 'zod';

// Servidor
import { storeMoneyShape, toMoney } from '$lib/server/api/countries';
import { panelRequest, segment } from '$lib/server/api/request';
import { templateSchema, themeSchema } from '$lib/server/api/statuses';

/** Contenido del panel: ajustes, bloques de portada y colecciones. */

const settingsSchema = z
	.object({
		storeName: z.string(),
		whatsappPhone: z.string(),
		instagramUrl: z.string().nullable(),
		announcement: z.string().nullable(),
		freeShippingThreshold: z.number().nullable(),
		heroCollectionId: z.string().nullable(),
		heroTitle: z.string().nullable(),
		heroSubtitle: z.string().nullable(),
		// Opcional a propósito: si el panel sale antes que la API, no se cae.
		logoUrl: z.string().nullable().optional(),
		iconUrl: z.string().nullable().optional(),
		template: templateSchema,
		theme: themeSchema,
		assistant: z.boolean(),
		publicUrl: z.string(),
		// Los ajustes del panel no hablan de cobros: eso vive en su propia
		// pantalla. Se completa para que el tipo del dominio sea uno solo.
		onlinePayments: z.boolean().optional(),
		...storeMoneyShape
	})
	.transform((settings): StoreSettings => ({
		store_name: settings.storeName,
		whatsapp_phone: settings.whatsappPhone,
		instagram_url: settings.instagramUrl,
		announcement: settings.announcement,
		free_shipping_threshold: settings.freeShippingThreshold,
		hero_collection_id: settings.heroCollectionId,
		hero_title: settings.heroTitle,
		hero_subtitle: settings.heroSubtitle,
		logo_url: settings.logoUrl ?? null,
		icon_url: settings.iconUrl ?? null,
		template: settings.template,
		theme: settings.theme,
		assistant: settings.assistant,
		online_payments: settings.onlinePayments ?? false,
		public_url: settings.publicUrl,
		country: settings.country,
		money: toMoney(settings)
	}));

/** Lo que se cambia; lo que no viene, no se toca. En los opcionales, null o vacío lo quita. */
export interface SettingsPatch {
	storeName?: string;
	whatsappPhone?: string;
	instagramUrl?: string | null;
	announcement?: string | null;
	freeShippingThreshold?: number | null;
	heroCollectionId?: string | null;
	heroTitle?: string | null;
	heroSubtitle?: string | null;
	template?: StorefrontTemplate;
	/** Reemplaza todos los ajustes de la plantilla; `null` la deja tal cual. */
	theme?: StoreTheme | null;
}

export function getSettings(ctx: PanelContext): Promise<ApiResult<StoreSettings>> {
	return panelRequest(ctx, '/settings', settingsSchema);
}

/**
 * La moneda de la tienda, para leer los precios que escribe la dueña en una
 * form action: "1,299.50" son 129950 centavos en MXN y no se puede escribir
 * en COP. Las actions no pasan por el layout, así que la piden aquí.
 */
export async function getStoreMoney(ctx: PanelContext): Promise<ApiResult<MoneyFormat>> {
	const settings = await getSettings(ctx);

	return settings.ok ? { ok: true, data: settings.data.money } : settings;
}

export function updateSettings(
	ctx: PanelContext,
	patch: SettingsPatch
): Promise<ApiResult<StoreSettings>> {
	return panelRequest(ctx, '/settings', settingsSchema, { method: 'PATCH', body: patch });
}

/** La API convierte el logo, lo guarda y borra el anterior. */
export function uploadStoreLogo(ctx: PanelContext, file: File): Promise<ApiResult<StoreSettings>> {
	const formData = new FormData();

	formData.set('file', file, file.name);

	return panelRequest(ctx, '/settings/logo', settingsSchema, { method: 'PUT', formData });
}

/** Quita el logo: la tienda vuelve a mostrar el nombre. */
export function removeStoreLogo(ctx: PanelContext): Promise<ApiResult<StoreSettings>> {
	return panelRequest(ctx, '/settings/logo', settingsSchema, { method: 'DELETE' });
}

/** La API lo deja en un PNG cuadrado de 512×512 y borra el anterior. */
export function uploadStoreIcon(ctx: PanelContext, file: File): Promise<ApiResult<StoreSettings>> {
	const formData = new FormData();

	formData.set('file', file, file.name);

	return panelRequest(ctx, '/settings/icon', settingsSchema, { method: 'PUT', formData });
}

/** Quita el ícono: la pestaña vuelve a usar el logo. */
export function removeStoreIcon(ctx: PanelContext): Promise<ApiResult<StoreSettings>> {
	return panelRequest(ctx, '/settings/icon', settingsSchema, { method: 'DELETE' });
}

// ---------------------------------------------------------------------------
// Bloques de portada
// ---------------------------------------------------------------------------

const highlightSchema = z
	.object({
		id: z.string(),
		eyebrow: z.string(),
		title: z.string(),
		body: z.string(),
		sortOrder: z.number(),
		active: z.boolean()
	})
	.transform((highlight): HomeHighlight => ({
		id: highlight.id,
		eyebrow: highlight.eyebrow,
		title: highlight.title,
		body: highlight.body,
		sort_order: highlight.sortOrder,
		active: highlight.active
	}));

export interface HighlightInput {
	eyebrow: string;
	title: string;
	body: string;
	sortOrder: number;
	active: boolean;
}

export function listHighlights(ctx: PanelContext): Promise<ApiResult<HomeHighlight[]>> {
	return panelRequest(ctx, '/home-highlights', z.array(highlightSchema));
}

export function createHighlight(ctx: PanelContext, input: HighlightInput) {
	return panelRequest(ctx, '/home-highlights', highlightSchema, { method: 'POST', body: input });
}

export function updateHighlight(ctx: PanelContext, id: string, input: HighlightInput) {
	return panelRequest(ctx, `/home-highlights/${segment(id)}`, highlightSchema, {
		method: 'PATCH',
		body: input
	});
}

export function removeHighlight(ctx: PanelContext, id: string) {
	return panelRequest(ctx, `/home-highlights/${segment(id)}`, z.undefined(), { method: 'DELETE' });
}

// ---------------------------------------------------------------------------
// Colecciones
// ---------------------------------------------------------------------------

/** Producto etiquetada en una colección, con la forma que ya pinta la pantalla de colecciones. */
export interface CollectionLink {
	collection_id: string;
	product_id: string;
	sort_order: number;
	hotspot_x: number | null;
	hotspot_y: number | null;
	products: { name: string } | null;
}

const collectionsSchema = z
	.array(
		z.object({
			id: z.string(),
			slug: z.string(),
			name: z.string(),
			description: z.string().nullable(),
			heroImageUrl: z.string().nullable(),
			heroStoragePath: z.string().nullable(),
			active: z.boolean(),
			sortOrder: z.number(),
			items: z.array(
				z.object({
					productId: z.string(),
					productName: z.string(),
					sortOrder: z.number(),
					hotspotX: z.number().nullable(),
					hotspotY: z.number().nullable()
				})
			)
		})
	)
	.transform((list) => {
		const collections: Collection[] = list.map((collection) => ({
			id: collection.id,
			slug: collection.slug,
			name: collection.name,
			description: collection.description,
			hero_image_url: collection.heroImageUrl,
			hero_storage_path: collection.heroStoragePath,
			active: collection.active,
			sort_order: collection.sortOrder
		}));

		const links: CollectionLink[] = list.flatMap((collection) =>
			collection.items.map((item) => ({
				collection_id: collection.id,
				product_id: item.productId,
				sort_order: item.sortOrder,
				hotspot_x: item.hotspotX,
				hotspot_y: item.hotspotY,
				products: { name: item.productName }
			}))
		);

		return { collections, links };
	});

export interface CollectionInput {
	name: string;
	slug: string;
	description: string | null;
	active: boolean;
	sortOrder: number;
}

export function listCollections(
	ctx: PanelContext
): Promise<ApiResult<z.output<typeof collectionsSchema>>> {
	return panelRequest(ctx, '/collections', collectionsSchema);
}

export function createCollection(ctx: PanelContext, input: CollectionInput) {
	return panelRequest(ctx, '/collections', z.object({ id: z.string() }), {
		method: 'POST',
		body: input
	});
}

/** La API convierte la foto, la guarda y borra la anterior. */
export function uploadCollectionHero(ctx: PanelContext, id: string, file: File) {
	const formData = new FormData();

	formData.set('file', file, file.name);

	return panelRequest(ctx, `/collections/${segment(id)}/hero`, z.object({ id: z.string() }), {
		method: 'PUT',
		formData
	});
}

/** Borra la colección y su foto. */
export function removeCollection(ctx: PanelContext, id: string) {
	return panelRequest(ctx, `/collections/${segment(id)}`, z.undefined(), { method: 'DELETE' });
}

export function setCollectionProduct(
	ctx: PanelContext,
	collectionId: string,
	productId: string,
	position: { hotspotX: number | null; hotspotY: number | null }
) {
	return panelRequest(
		ctx,
		`/collections/${segment(collectionId)}/products/${segment(productId)}`,
		z.object({ id: z.string() }),
		{ method: 'PUT', body: position }
	);
}

export function removeCollectionProduct(
	ctx: PanelContext,
	collectionId: string,
	productId: string
) {
	return panelRequest(
		ctx,
		`/collections/${segment(collectionId)}/products/${segment(productId)}`,
		z.undefined(),
		{ method: 'DELETE' }
	);
}

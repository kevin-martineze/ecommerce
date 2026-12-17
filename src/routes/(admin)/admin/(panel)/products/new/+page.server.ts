// Tipos
import type { Actions, PageServerLoad } from './$types';

// Svelte
import { fail, redirect } from '@sveltejs/kit';

// Servidor
import { createProduct, listCategories } from '$lib/server/api/panel-catalog';
import { getStoreMoney } from '$lib/server/api/panel-content';
import { failWith, orFail, panelContext } from '$lib/server/context';

// Dominio
import { productSchema } from '$lib/schemas/admin';

// Utilidades
import { slugify } from '$lib/utils/slug';

export const load: PageServerLoad = async (event) => {
	return { categories: orFail(await listCategories(panelContext(event))) };
};

export const actions: Actions = {
	default: async (event) => {
		const ctx = panelContext(event);
		const formData = await event.request.formData();
		const name = String(formData.get('name') ?? '');
		const rawSlug = String(formData.get('slug') ?? '').trim();

		const money = await getStoreMoney(ctx);

		if (!money.ok) return failWith(money);

		const parsed = productSchema(money.data).safeParse({
			name,
			slug: rawSlug === '' ? slugify(name) : rawSlug,
			description: formData.get('description') ?? '',
			categoryId: String(formData.get('categoryId') ?? '') || null,
			basePrice: formData.get('basePrice'),
			compareAtPrice: String(formData.get('compareAtPrice') ?? '') || null,
			status: formData.get('status') ?? 'draft',
			featured: formData.get('featured') === 'on'
		});

		if (!parsed.success) {
			return fail(400, { error: parsed.error.issues.at(0)?.message ?? 'Revisa los datos.' });
		}

		const input = parsed.data;

		const result = await createProduct(ctx, {
			name: input.name,
			slug: input.slug,
			description: input.description,
			categoryId: input.categoryId ?? null,
			basePrice: input.basePrice,
			compareAtPrice: input.compareAtPrice ?? null,
			status: input.status,
			featured: input.featured
		});

		if (!result.ok) return failWith(result);

		// Se sigue a la edición: ahí se cargan fotos y se arma la matriz de variaciones.
		redirect(303, `/admin/products/${result.data.id}`);
	}
};

// Tipos
import type { AdminProductDetail } from '$lib/server/api/panel-catalog';
import type { Category } from '$lib/domain/catalog';

// Librerías
import { describe, expect, it } from 'vitest';

// Servidor
import { toPreviewDetail } from '$lib/server/api/panel-catalog';

const arabes: Category = {
	id: 'cat-arabes',
	slug: 'arabes',
	name: 'Árabes',
	parent_id: null,
	sort_order: 0,
	active: true
};

const value = (id: string, label: string, sortOrder: number) => ({
	id,
	optionId: 'opt-presentacion',
	optionName: 'Presentación',
	value: label,
	hex: null,
	sortOrder
});

const product: AdminProductDetail = {
	id: 'prod-1',
	slug: 'yara-candy',
	name: 'Yara Candy',
	description: 'Dulce y frutal.',
	category_id: 'cat-arabes',
	base_price: 108000,
	compare_at_price: null,
	status: 'draft',
	featured: false,
	created_at: '2026-11-30T15:00:00.000Z',
	updated_at: '2026-11-30T15:00:00.000Z',
	product_images: [
		{
			id: 'img-1',
			option_value_id: null,
			storage_path: 'tiendas/marte/yara.webp',
			url_thumb: 'https://cdn.test/yara-thumb.webp',
			url_card: 'https://cdn.test/yara-card.webp',
			sort_order: 0,
			alt: null
		}
	],
	options: [
		{
			id: 'opt-presentacion',
			name: 'Presentación',
			sortOrder: 0,
			values: [
				{ id: 'val-30', value: '30 ml', hex: null, sortOrder: 0 },
				{ id: 'val-100', value: '100 ml', hex: null, sortOrder: 1 },
				{ id: 'val-200', value: '200 ml', hex: null, sortOrder: 2 }
			]
		}
	],
	attributes: [{ id: 'attr-1', name: 'Marca', value: 'Lattafa', sortOrder: 0 }],
	variants: [
		{
			id: 'var-30',
			sku: null,
			stock: 12,
			price_override: null,
			active: true,
			label: '30 ml',
			values: [value('val-30', '30 ml', 0)],
			value_ids: ['val-30']
		},
		{
			id: 'var-100',
			sku: 'YARA-100',
			stock: 4,
			price_override: 189000,
			active: true,
			label: '100 ml',
			values: [value('val-100', '100 ml', 1)],
			value_ids: ['val-100']
		},
		{
			id: 'var-200',
			sku: null,
			stock: 0,
			price_override: null,
			active: false,
			label: '200 ml',
			values: [value('val-200', '200 ml', 2)],
			value_ids: ['val-200']
		}
	]
};

describe('toPreviewDetail', () => {
	it('arma la ficha pública de un producto en borrador', () => {
		const detail = toPreviewDetail(product, [arabes]);

		expect(detail).toMatchObject({
			id: 'prod-1',
			slug: 'yara-candy',
			name: 'Yara Candy',
			basePrice: 108000,
			categoryName: 'Árabes',
			categorySlug: 'arabes',
			attributes: [{ name: 'Marca', value: 'Lattafa' }]
		});
		expect(detail.images).toEqual([
			{
				id: 'img-1',
				option_value_id: null,
				url_full: 'https://cdn.test/yara-card.webp',
				url_card: 'https://cdn.test/yara-card.webp',
				url_thumb: 'https://cdn.test/yara-thumb.webp',
				lqip: null,
				alt: null,
				sort_order: 0
			}
		]);
	});

	it('deja fuera las variantes inactivas y los valores que solo ellas usan', () => {
		const detail = toPreviewDetail(product, [arabes]);

		expect(detail.variants).toEqual([
			{ id: 'var-30', valueIds: ['val-30'], sku: null, stock: 12, price: 108000 },
			{ id: 'var-100', valueIds: ['val-100'], sku: 'YARA-100', stock: 4, price: 189000 }
		]);
		expect(detail.options[0].values.map((optionValue) => optionValue.value)).toEqual([
			'30 ml',
			'100 ml'
		]);
	});

	it('no nombra una categoría oculta', () => {
		const detail = toPreviewDetail(product, [{ ...arabes, active: false }]);

		expect(detail.categoryName).toBeNull();
		expect(detail.categorySlug).toBeNull();
	});
});

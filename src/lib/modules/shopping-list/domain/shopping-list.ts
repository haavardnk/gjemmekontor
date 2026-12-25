import { z } from 'zod';

export function sanitizeShoppingListText(value: string): string {
	return [...value]
		.filter((character) => {
			const codePoint = character.codePointAt(0) ?? 0;
			return (
				character !== '&' &&
				character !== '=' &&
				character !== '+' &&
				codePoint >= 32 &&
				codePoint !== 127
			);
		})
		.join('');
}

function isBringText(value: string): boolean {
	return value === sanitizeShoppingListText(value);
}

const storedTextSchema = (maximum: number) => z.string().trim().max(maximum);
const bringTextSchema = (maximum: number) => storedTextSchema(maximum).refine(isBringText);

export const shoppingListItemSchema = z.object({
	sourceName: storedTextSchema(100).pipe(z.string().min(1)),
	name: storedTextSchema(100).pipe(z.string().min(1)),
	specification: storedTextSchema(120)
});

export const shoppingListSnapshotSchema = z.object({
	listUuid: z.string().min(1).max(100),
	listName: z.string().min(1).max(200),
	items: z.array(shoppingListItemSchema),
	recentItems: z.array(shoppingListItemSchema),
	fetchedAt: z.iso.datetime()
});

export const addShoppingListItemSchema = z
	.object({
		name: bringTextSchema(100).pipe(z.string().min(1)),
		specification: bringTextSchema(120)
	})
	.strict();
export const completeShoppingListItemSchema = z
	.object({ sourceName: bringTextSchema(100).pipe(z.string().min(1)) })
	.strict();
export const editShoppingListItemSchema = z
	.object({
		sourceName: bringTextSchema(100).pipe(z.string().min(1)),
		specification: bringTextSchema(120)
	})
	.strict();

export type ShoppingListItem = z.infer<typeof shoppingListItemSchema>;
export type ShoppingListSnapshot = z.infer<typeof shoppingListSnapshotSchema>;

export const absoluteShoppingOperationSchema = z
	.object({
		sourceName: bringTextSchema(100).pipe(z.string().min(1)),
		specification: bringTextSchema(120)
	})
	.strict();

export type AbsoluteShoppingOperation = z.infer<typeof absoluteShoppingOperationSchema>;

export type ShoppingCatalogItem = {
	sourceName: string;
	name: string;
};

export type ShoppingPlanningSnapshot = {
	snapshot: ShoppingListSnapshot;
	catalog: ShoppingCatalogItem[];
};

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { useShortcuts } from './useShortcuts.svelte';
import { useFormAction } from './useFormAction.svelte';
import { useDataTable } from './useDataTable.svelte';
import { useUpload } from './useUpload.svelte';
import { useSortable } from './useSortable.svelte';
import { useInfiniteScroll } from './useInfiniteScroll.svelte';
import { LocaleStore } from './useLocale.svelte';
import { toast } from './useToast.svelte';

describe('Composables Extra Coverage', () => {
	beforeEach(() => {
		vi.restoreAllMocks();
		localStorage.clear();
		toast.clear();
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	describe('useShortcuts', () => {
		it('fires matching modifier/plain shortcuts, skips inputs for plain keys, and unregisters on cleanup', () => {
			const onOpenSearch = vi.fn();
			const onEscape = vi.fn();
			const onDisabled = vi.fn();

			const cleanup = useShortcuts({
				meta_k: onOpenSearch,
				escape: onEscape,
				p: { handler: onDisabled, disabled: true }
			});

			// Disabled shortcut ignored
			window.dispatchEvent(new KeyboardEvent('keydown', { key: 'p', cancelable: true }));
			expect(onDisabled).not.toHaveBeenCalled();

			// Plain key inside INPUT is skipped
			const input = document.createElement('input');
			document.body.appendChild(input);
			input.dispatchEvent(
				new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })
			);
			expect(onEscape).not.toHaveBeenCalled();

			// Meta+K works even inside INPUT
			input.dispatchEvent(
				new KeyboardEvent('keydown', { key: 'k', metaKey: true, bubbles: true, cancelable: true })
			);
			expect(onOpenSearch).toHaveBeenCalledTimes(1);

			// Plain Escape outside input works
			window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', cancelable: true }));
			expect(onEscape).toHaveBeenCalledTimes(1);

			cleanup();
			window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', cancelable: true }));
			expect(onEscape).toHaveBeenCalledTimes(1);
			input.remove();
		});
	});

	describe('useFormAction', () => {
		it('manages submitting state, success toast/callback, failure error state, and reset option', async () => {
			const onSuccess = vi.fn();
			const onError = vi.fn();
			const update = vi.fn(async () => {});
			const formElement = document.createElement('form');

			const action = useFormAction({
				successToast: (data) => `Saved ${data?.id}`,
				errorToast: 'Fallback failure',
				resetOnSuccess: false,
				onSuccess,
				onError
			});

			const callbackPromise = action.enhance({
				formElement,
				formData: new FormData(),
				action: new URL('https://app.test/save'),
				cancel: vi.fn(),
				submitter: null,
				controller: new AbortController()
			}) as any;

			expect(action.isSubmitting).toBe(true);
			await callbackPromise({
				result: { type: 'success', status: 200, data: { id: '42' } },
				update
			});
			expect(action.isSubmitting).toBe(false);
			expect(action.errorMessage).toBeNull();
			expect(onSuccess).toHaveBeenCalledWith({ data: { id: '42' }, form: formElement });
			expect(update).toHaveBeenCalledWith({ reset: false });
			expect(toast.toasts.some((t) => t.title.includes('Saved 42'))).toBe(true);

			const failCallback = action.enhance({
				formElement,
				formData: new FormData(),
				action: new URL('https://app.test/save'),
				cancel: vi.fn(),
				submitter: null,
				controller: new AbortController()
			}) as any;
			await failCallback({
				result: { type: 'failure', status: 400, data: { message: 'Validation bad' } },
				update
			});
			expect(action.isSubmitting).toBe(false);
			expect(action.errorMessage).toBe('Validation bad');
			expect(onError).toHaveBeenCalledTimes(1);
		});
	});

	describe('useDataTable', () => {
		it('handles pagination clamping, sort toggling, search reset, and debounced URL sync', () => {
			vi.useFakeTimers();
			const onchange = vi.fn();
			const replaceSpy = vi.spyOn(window.history, 'replaceState');

			const table = useDataTable({
				initialPage: 1,
				initialPageSize: 10,
				syncUrl: true,
				debounceMs: 50,
				onchange
			});

			table.setPage(0);
			expect(table.page).toBe(1);

			table.setPage(3);
			expect(table.page).toBe(3);

			table.setSort('name');
			expect(table.sortKey).toBe('name');
			expect(table.sortOrder).toBe('asc');
			table.setSort('name');
			expect(table.sortOrder).toBe('desc');

			table.setPageSize(25);
			expect(table.pageSize).toBe(25);
			expect(table.page).toBe(1);

			table.setSearch('alpha');
			expect(table.search).toBe('alpha');
			expect(table.page).toBe(1);

			vi.advanceTimersByTime(60);
			expect(replaceSpy).toHaveBeenCalled();
			expect(onchange).toHaveBeenCalledWith({
				page: 1,
				pageSize: 25,
				sortKey: 'name',
				sortOrder: 'desc',
				search: 'alpha'
			});

			table.reset();
			expect(table.page).toBe(1);
			expect(table.pageSize).toBe(10);
			expect(table.search).toBe('');
			expect(table.sortKey).toBeUndefined();
		});
	});

	describe('useUpload', () => {
		it('handles direct backend JSON response and error status cleanly', async () => {
			const onSuccess = vi.fn();
			const onError = vi.fn();
			const fetchMock = vi.spyOn(globalThis, 'fetch');

			fetchMock.mockResolvedValueOnce(
				new Response(JSON.stringify({ url: 'https://cdn.test/avatar.png', key: 'avatar.png' }), {
					status: 200,
					headers: { 'Content-Type': 'application/json' }
				})
			);

			const uploader = useUpload({ endpoint: '/api/upload', onSuccess, onError });
			const file = new File(['hello'], 'avatar.png', { type: 'image/png' });
			const res = await uploader.upload(file);

			expect(res).toEqual({ url: 'https://cdn.test/avatar.png', key: 'avatar.png' });
			expect(uploader.progress).toBe(100);
			expect(uploader.url).toBe('https://cdn.test/avatar.png');
			expect(uploader.error).toBeNull();
			expect(onSuccess).toHaveBeenCalledTimes(1);

			fetchMock.mockResolvedValueOnce(
				new Response(JSON.stringify({ message: 'Forbidden' }), {
					status: 403,
					headers: { 'Content-Type': 'application/json' }
				})
			);
			const failRes = await uploader.upload(file);
			expect(failRes).toBeNull();
			expect(uploader.error).toBe('Forbidden');
			expect(onError).toHaveBeenCalledTimes(1);

			uploader.reset();
			expect(uploader.url).toBeNull();
			expect(uploader.progress).toBe(0);
			expect(uploader.error).toBeNull();
		});
	});

	describe('useSortable & useInfiniteScroll', () => {
		it('reorders items safely via moveUp/moveDown/drop and emits onReorder', () => {
			const onReorder = vi.fn();
			const sortable = useSortable(['a', 'b', 'c'], { onReorder });

			sortable.moveDown(0);
			expect(sortable.items).toEqual(['b', 'a', 'c']);
			expect(onReorder).toHaveBeenLastCalledWith(['b', 'a', 'c'], 0, 1);

			sortable.moveUp(2);
			expect(sortable.items).toEqual(['b', 'c', 'a']);

			// Bounds ignored
			sortable.moveUp(0);
			expect(sortable.items).toEqual(['b', 'c', 'a']);

			const fakeEvent = {
				preventDefault: vi.fn(),
				dataTransfer: { effectAllowed: '', dropEffect: '', setData: vi.fn() }
			} as unknown as DragEvent;
			sortable.handleDragStart(0, fakeEvent);
			expect(sortable.isDragging).toBe(true);
			sortable.handleDragOver(2, fakeEvent);
			expect(sortable.dragOverIndex).toBe(2);
			sortable.handleDrop(2, fakeEvent);
			expect(sortable.items).toEqual(['c', 'a', 'b']);
			expect(sortable.isDragging).toBe(false);
		});

		it('guards concurrent and disabled infinite scroll triggers', async () => {
			let resolveLoad!: () => void;
			const onLoadMore = vi.fn(
				() =>
					new Promise<void>((res) => {
						resolveLoad = res;
					})
			);

			const feed = useInfiniteScroll(onLoadMore);
			const first = feed.trigger();
			expect(feed.isLoading).toBe(true);
			await feed.trigger(); // ignored while loading
			expect(onLoadMore).toHaveBeenCalledTimes(1);
			resolveLoad();
			await first;
			expect(feed.isLoading).toBe(false);

			const disabledFeed = useInfiniteScroll(onLoadMore, { disabled: true });
			await disabledFeed.trigger();
			expect(onLoadMore).toHaveBeenCalledTimes(1);
		});
	});

	describe('LocaleStore (useLocale / useRtl)', () => {
		it('auto-detects RTL locales, syncs document attributes, and formats numbers/currencies', () => {
			const store = new LocaleStore('en', 'ltr');
			expect(store.isRtl).toBe(false);

			store.setLocale('ar');
			expect(store.dir).toBe('rtl');
			expect(store.isRtl).toBe(true);
			expect(document.documentElement.getAttribute('dir')).toBe('rtl');
			expect(document.documentElement.getAttribute('lang')).toBe('ar');

			store.toggleDir();
			expect(store.dir).toBe('ltr');

			store.setLocale('en-US');
			expect(store.formatCurrency(49.5, 'USD')).toContain('49.50');
			expect(store.formatNumber(1234)).toContain('1,234');
		});
	});
});

import { Injectable, inject, computed } from '@angular/core';
import { injectQuery, injectMutation, injectQueryClient } from '@ngneat/query';
import { SupabaseService } from '../../core/services/supabase.service';
import { Category, CategoryWithChildren, CategoryInsert } from '../../core/models';
import { queryKeys } from '../../core/query-keys';

@Injectable({ providedIn: 'root' })
export class CategoriesService {
  private supabase = inject(SupabaseService);
  private query = injectQuery();
  private mutation = injectMutation();
  private queryClient = injectQueryClient();

  private categoriesQuery = this.query({
    queryKey: queryKeys.categories,
    staleTime: 10 * 60 * 1000,
    queryFn: async () => {
      const { data, error } = await this.supabase.client
        .from('categories')
        .select('*')
        .order('name');
      if (error) throw error;
      return data as Category[];
    },
  });

  readonly categories = this.categoriesQuery.result;

  readonly categoryTree = computed<CategoryWithChildren[]>(() => {
    const cats = this.categories().data ?? [];
    const parents = cats.filter(c => c.parent_id === null);
    return parents.map(parent => ({
      ...parent,
      children: cats.filter(c => c.parent_id === parent.id),
    }));
  });

  readonly subcategories = computed(() =>
    (this.categories().data ?? []).filter(c => c.parent_id !== null)
  );

  private createMutation = this.mutation({
    mutationFn: async (category: CategoryInsert) => {
      const { data, error } = await this.supabase.client
        .from('categories')
        .insert(category)
        .select()
        .single();
      if (error) throw error;
      return data as Category;
    },
    onSuccess: () => {
      this.queryClient.invalidateQueries({ queryKey: queryKeys.categories });
    },
  });

  async create(category: CategoryInsert): Promise<Category | null> {
    try {
      return await this.createMutation.mutateAsync(category);
    } catch {
      return null;
    }
  }

  getById(id: string): Category | undefined {
    return (this.categories().data ?? []).find(c => c.id === id);
  }
}

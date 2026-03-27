export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
  parent_id: string | null;
  is_system: boolean;
  created_at: string;
}

export interface CategoryWithChildren extends Category {
  children: Category[];
}

export type CategoryInsert = Pick<Category, 'name'> &
  Partial<Pick<Category, 'icon' | 'color' | 'parent_id'>>;

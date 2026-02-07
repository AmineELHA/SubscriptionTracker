export interface Category {
  id: string;
  name: string;
  color?: string;
  icon?: string;
  createdAt: string;
}

export interface CreateCategoryRequest {
  name: string;
  color?: string;
  icon?: string;
}

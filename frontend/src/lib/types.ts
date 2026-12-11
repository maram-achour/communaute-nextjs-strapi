export type DiscussionType = 'question' | 'discussion';
export type SortOrder = 'newest' | 'oldest';

export interface Author { username: string }
export interface CategoryRef { id: string; name: string; slug: string; color?: string }
export interface Category extends CategoryRef { description?: string }

export interface DiscussionListItem {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  type: DiscussionType;
  createdAt: string;
  author: Author;
  category: CategoryRef | null;
  repliesCount: number;
}

export interface Reply { id: string; content: string; createdAt: string; author: Author }

export interface DiscussionDetail extends Omit<DiscussionListItem, 'excerpt'> {
  content: string;
  replies: Reply[];
}

export interface Pagination { page: number; pageSize: number; pageCount: number; total: number }
export interface Paginated<T> { data: T[]; meta: { pagination: Pagination } }
export interface Session { jwt: string; username: string }

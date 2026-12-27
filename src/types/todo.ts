export type TodoPriority = 'low' | 'medium' | 'high';
export type TodoStatusFilter = 'all' | 'active' | 'completed';
export type TodoSort = 'due_at' | 'created_at';

export interface TodoQueryParams {
    status?: TodoStatusFilter;
    priority?: TodoPriority;
    search?: string;
    sort?: TodoSort;
}

export interface Todo{
    id: string;
    user_id: string;
    title: string;
    description: string | null;
    is_completed: boolean;
    priority: TodoPriority;
    due_at: string | null;
    created_at: string;
    updated_at: string;
}

export interface CreateTodoInput {
    title: string;
    description?: string | null;
    priority?: TodoPriority;
    due_at?: string | null;
}

export interface UpdateTodoInput {
    title?: string;
    description?: string | null;
    is_completed?: boolean;
    priority?: TodoPriority;
    due_at?: string | null;
}
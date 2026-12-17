export type TodoPriority = 'low' | 'medium' | 'high';
export interface Todo{
    id: string;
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
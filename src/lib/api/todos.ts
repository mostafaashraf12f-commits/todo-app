import type { CreateTodoInput, Todo } from "@/types/todo";

export async function getTodos(): Promise<Todo[]> {
    const response = await fetch("/api/todos");
    let body: { data?: Todo[]; error?: string } | null = null;

    try{
        body = await response.json();
    }
    catch{

    }
    if(!response.ok)
        throw new Error(body?.error ?? "Failed to load todos");

    if (!body || !Array.isArray(body.data))
        throw new Error("Unexpected response from server");
    
    return body.data;
}

export async function createTodo(input: CreateTodoInput): Promise<Todo> {
    const response = await fetch("/api/todos", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(input) });
     let body : {data?: Todo; error?: string} | null = null
    try{
       body = await response.json();
    }
    catch{}    
    if(!response.ok)
        throw new Error(body?.error ?? "failed to create todo");
    if(!body?.data)
        throw new Error("Unexpected response from server");

    return body.data;   
    
}
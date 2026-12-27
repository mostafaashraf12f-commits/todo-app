import type {
    CreateTodoInput,
    Todo,
    TodoQueryParams,
    UpdateTodoInput,
} from "@/types/todo";

export async function getTodos(params?: TodoQueryParams): Promise<Todo[]> {
  
   const searchParams = new URLSearchParams();
    if(params?.status){
        searchParams.set("status", params.status);
    }
     if(params?.priority){
        searchParams.set("priority", params.priority);
    }
     if(params?.search?.trim()){
        searchParams.set("search", params.search.trim());
    }
     if(params?.sort){
        searchParams.set("sort", params.sort);
    }

    const query = searchParams.toString();

    const url = query ? `/api/todos?${query}` : "/api/todos";
    
    const response = await fetch(url);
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

export async function updateTodo(id: string, input: UpdateTodoInput): Promise<Todo> {
    const response = await fetch(`/api/todos/${encodeURIComponent(id)}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(input) })
    let body : {data?: Todo; error?: string} | null = null;
    try {
        body = await response.json();
    }
    catch{}
    if(!response.ok){
        throw new Error(body?.error ?? "Failed to update todo");
    }
    else if (!body?.data){
        throw new Error("Unexpected response from server");
    }
     return body.data;

}

export async function deleteTodo(id: string): Promise<void> {
    const response = await fetch(`/api/todos/${encodeURIComponent(id)}`, { method: "DELETE" });
    let body: { error?: string } | null = null;
    try {
      body = await response.json();
    }
    catch{}
    if (!response.ok)
        throw new Error(body?.error ?? "Failed to delete todo");
}
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;


export async function DELETE(  _request: NextRequest,  { params }: { params: Promise<{ id: string }> })
{
    const supabase = await createClient();

    const {data: {user}, error: authError} = await supabase.auth.getUser();
    if (authError || !user){ return NextResponse.json({ error: "Unauthorized" }, { status: 401 });}

    const {id} = await params;
    if (!UUID_REGEX.test(id))
        return NextResponse.json({error: "Invalid todo id"}, {status: 400});
    const query = supabase.from("todos").delete().eq("id", id).select("id").maybeSingle();
    const {data, error} = await query;
    if(error){
        console.error("DELETE /api/todos/[id] error:", error);
        return NextResponse.json({ error: "Internal server error" }, {status: 500});
    }
    if(!data)
        return NextResponse.json({ error: "Todo not found" }, {status: 404});

    return NextResponse.json({data}, {status: 200});
}

const VALID_PRIORITY = ["low", "medium", "high"];

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const supabase = await createClient();

     const {data: {user}, error: authError} = await supabase.auth.getUser();
    if (authError || !user){ return NextResponse.json({ error: "Unauthorized" }, { status: 401 });}

    
  const { id } = await params;
  if (!UUID_REGEX.test(id)) {
    return NextResponse.json({ error: "Invalid todo id" }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return NextResponse.json({ error: "Body must be a JSON object" }, { status: 400 });
  }

  const raw = body as Record<string, unknown>;

 const updates: Record<string, unknown> = {};

  if (raw.title !== undefined) {
    if (typeof raw.title !== "string") {
      return NextResponse.json({ error: "Title is required and must be 1-120 characters" }, { status: 400 });
    }
    const title = raw.title.trim();
    if (title.length < 1 || title.length > 120) {
      return NextResponse.json({ error: "Title is required and must be 1-120 characters" }, { status: 400 });
    }
    updates.title = title;
  }

  if (raw.description !== undefined) {
    if(raw.description === null)
        updates.description = null;
    else if(typeof(raw.description) !=='string' || raw.description.length > 500 )
        return NextResponse.json({ error: "Description must be at most 500 characters" }, {status: 400});
    else
        updates.description = raw.description;
  }

  if (raw.is_completed !== undefined) {
    if(typeof(raw.is_completed) !== "boolean")
         return NextResponse.json({ error: "is_completed must be a boolean" }, {status: 400});
    else
        updates.is_completed = raw.is_completed;
    
  }

  if (raw.priority !== undefined) {
    if (typeof raw.priority !== "string" || !VALID_PRIORITY.includes(raw.priority)) {
      return NextResponse.json({ error: "Priority must be low, medium or high" }, { status: 400 });
    }
    updates.priority = raw.priority;
  }

  if (raw.due_at !== undefined) {
    if (raw.due_at === null) {
      updates.due_at = null;
    } else if (typeof raw.due_at !== "string" || Number.isNaN(Date.parse(raw.due_at))) {
      return NextResponse.json({ error: "due_at must be a valid ISO-8601 date" }, { status: 400 });
    } else {
      updates.due_at = new Date(raw.due_at).toISOString();
    }
  }
  if(Object.keys(updates).length === 0)
     return NextResponse.json({ error: "No updatable fields provided" }, {status: 400});

  const query = supabase.from("todos").update(updates).eq("id",id).select().maybeSingle();
  const { data, error } = await query;
 
  if (error) {
    console.error("PATCH /api/todos/[id] error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
  if (!data) {
    return NextResponse.json({ error: "Todo not found" }, { status: 404 });
  }

  return NextResponse.json({ data }, { status: 200 });
}
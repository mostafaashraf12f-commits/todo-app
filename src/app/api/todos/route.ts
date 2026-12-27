import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest){
   // 0. Authenticate FIRST before validating or touching the database
   const supabase = await createClient();
   const {data: {user}, error: authError} = await supabase.auth.getUser();
   
if (authError || !user){ return NextResponse.json({ error: "Unauthorized" }, { status: 401 });}
   // 1. Read optional query params from the URL (e.g. ?status=active&priority=high&search=milk&sort=due_at)
   const param = request.nextUrl.searchParams;
   const status = param.get("status") ?? "all";
   const priority = param.get("priority");
   const search = param.get("search")?.trim() ?? "";
   const sort = param.get("sort") ?? "due_at";

   // 2. Validate query params against allowed values; reject bad inputs with 400
   const VALID_STATUSES = ["all", "active", "completed"];
   const VALID_PRIORITY = ["low", "medium", "high"];
   const VALID_SORT = ["created_at", "due_at"];
   if(!VALID_STATUSES.includes(status)){
    return NextResponse.json({ error: "Invalid status. Use all, active or completed."}, { status: 400});
   }
    if(!VALID_SORT.includes(sort)){
    return NextResponse.json({ error: "Invalid sort. Use created_at or due_at."}, { status: 400});
   }
   if (priority !== null && !VALID_PRIORITY.includes(priority)) {
  return NextResponse.json({ error: "Invalid priority. Use low, medium or high." }, { status: 400 });
    }

   // 3. Build the Supabase query dynamically based on which filters were provided
   let query = supabase.from("todos").select("*");
   if(status === "active"){
    query = query.eq("is_completed", false);
   }
   if(status === "completed")
    query = query.eq("is_completed", true);
   if(priority)
    query = query.eq("priority", priority);
   if(search)
    // Case-insensitive partial match on either title OR description
    query = query.or(`title.ilike.%${search}%,description.ilike.%${search}%`);

   // 4. Apply sorting (default: soonest due_at first with nulls last, newest created_at breaks ties)
   if(sort === "created_at")
    query = query.order("created_at", { ascending: false});
   else if (sort === "due_at")
    query = query.order("due_at", { ascending: true, nullsFirst: false }).order("created_at", { ascending: false });

   // 5. Execute the query, log DB errors privately on the server, and return 200 with { data }
   const { data, error } = await query;
   if (error){
    console.error("GET /api/todos error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
   }
   return NextResponse.json({data});
}

export async function POST(request: NextRequest){
    // 0. Authenticate FIRST before reading/validating the request body
    const supabase = await createClient();

    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if(authError || !user){return NextResponse.json({ error: "Unauthorized" }, { status: 401 });}
    const VALID_PRIORITY = ["low", "medium", "high"];
    let body: unknown;
    try{
        body = await request.json();
    }
    catch{
        return NextResponse.json({ error: "invalid JSON body"}, { status: 400});
    }
    if (typeof body !== "object" || body === null || Array.isArray(body))
        return NextResponse.json({error: "body must be a JSON object"}, {status: 400})
    const raw = body as Record<string, unknown>;
    if(typeof raw.title !== "string")
        return NextResponse.json({error: "title must be a string"}, {status: 400})
    const title = raw.title.trim();
    if(raw.title.trim().length > 120 ||raw.title.trim().length < 1)
        return NextResponse.json({ error: "Title is required and must be 1-120 characters" }, {status: 400})
    let description: string | null = null;
    if(raw.description !== undefined && raw.description !== null)
       if(typeof raw.description !== "string" ||raw.description.length > 500){
        return NextResponse.json({ error: "Description must be at most 500 characters" }, {status: 400});
       }
       else
        description = raw.description;
    let priority = "medium";
    if(raw.priority !== undefined){
        if(typeof raw.priority !== "string" || !VALID_PRIORITY.includes(raw.priority)){
           return NextResponse.json({ error: "Priority must be low, medium or high" }, {status: 400});
        }
        else
            priority = raw.priority;
    }
    let due_at: string | null = null;
    if(raw.due_at !== undefined && raw.due_at !== null){
        if(typeof raw.due_at !== "string" || Number.isNaN(Date.parse(raw.due_at))){
            return NextResponse.json({ error: "due_at must be a valid ISO-8601 date"}, {status: 400});
        }
        else
            due_at = new Date(raw.due_at).toISOString();
    }
    // TODO (Bite 2 - Step 2B):
    // Pass `user_id: user.id` inside `.insert({ ... })` below (NEVER read `user_id` from `raw`!).
     const query = supabase.from("todos").insert({user_id: user.id, title, description, priority, due_at }).select().single();
      const { data, error } = await query;
   if (error){
    console.error("POST/api/todos error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
   }
   return NextResponse.json({data},{ status: 201 });
}
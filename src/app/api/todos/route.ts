import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest){
   const param = request.nextUrl.searchParams;
   const status = param.get("status") ?? "all";
   const priority = param.get("priority");
   const search = param.get("search")?.trim() ?? "";
   const sort = param.get("sort") ?? "due_at";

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
   const supabase = await createClient();
   let query = supabase.from("todos").select("*");
   if(status === "active"){
    query = query.eq("is_completed", false);
   }
   if(status === "completed")
    query = query.eq("is_completed", true);
   if(priority)
    query = query.eq("priority", priority);
   if(search)
    query = query.or(`title.ilike.%${search}%,description.ilike.%${search}%`);
   if(sort === "created_at")
    query = query.order("created_at", { ascending: false});
   else if (sort === "due_at")
    query = query.order("due_at", { ascending: true, nullsFirst: false }).order("created_at", { ascending: false });
   const { data, error } = await query;
   if (error){
    console.error("GET /api/todos error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
   }
   return NextResponse.json({data});
}
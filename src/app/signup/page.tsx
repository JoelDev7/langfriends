import { createClient } from "@/lib/supabase/server";
import Signup from "./Signup";

export default async function Page() {
  const supabase = await createClient();
  const { data: countriesWithCode, error: countriesError } = await supabase
    .from("countries")
    .select("*");

  if (countriesError) {
    console.error(countriesError);
  }
  const { data: languagesWithCode, error: languagesError } = await supabase
    .from("languages")
    .select("*");

  if (languagesError) {
    console.error(languagesError);
  }
  return (
    <div className="flex h-screen justify-center items-center">
      <Signup
        countriesWithCode={countriesWithCode}
        languagesWithCode={languagesWithCode}
      />
    </div>
  );
}

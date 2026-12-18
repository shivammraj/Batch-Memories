import { redirect } from "next/navigation";
export default function SamePlaceRedirect() {
  redirect("/memories?category=then-vs-now");
}

import { redirect } from "next/navigation";
export default function WallRedirect() {
  redirect("/memories?category=moments-nobody-captured");
}

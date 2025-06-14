import { getCurrentUser } from "@/lib/auth";
import ExploreClient from "./ExploreClient";

export default async function ExplorePage() {
  const user = await getCurrentUser(); // ✅ allowed because this file is server component

  return <ExploreClient currentUser={user} />;
}

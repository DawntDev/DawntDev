import { redirect } from "react-router";
import type { Route } from "./+types/tech-stack";

// The stack now lives next to the projects; keep old links (and ?t=) working.
export function loader({ request }: Route.LoaderArgs) {
    return redirect(`/projects${new URL(request.url).search}`, 301);
}

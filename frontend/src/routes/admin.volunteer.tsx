import { createFileRoute } from "@tanstack/react-router";
import VolunteerSection from "@/features/volunteer/VolunteerApp";

export const Route = createFileRoute("/admin/volunteer")({
  ssr: false,
  component: () => <VolunteerSection initialView="admin" />,
});
import { createFileRoute } from "@tanstack/react-router";
import { DocumentTemplatesPage } from "@/features/documents/pages/DocumentTemplatesPage";

export const Route = createFileRoute("/dashboard/settings/document-templates")({
  component: DocumentTemplatesSettingsRoute,
});

// The page body supplies its own card heading, so both the Settings and
// Documents entries render the same titled card.
function DocumentTemplatesSettingsRoute() {
  return <DocumentTemplatesPage />;
}

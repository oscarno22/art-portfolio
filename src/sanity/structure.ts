import type { StructureResolver } from "sanity/structure";
import { SITE_SETTINGS_ID } from "./schemaTypes/siteSettings";

/** Document types that exist exactly once and open straight to the editor. */
export const singletonTypes = new Set(["siteSettings"]);

// https://www.sanity.io/docs/structure-builder-cheat-sheet
export const structure: StructureResolver = (S) =>
  S.list()
    .title("Content")
    .items([
      S.documentTypeListItem("artwork").title("Artwork"),
      S.documentTypeListItem("category").title("Categories"),
      S.documentTypeListItem("stop").title("Art in a Box stops"),
      S.divider(),
      S.listItem()
        .title("Site settings")
        .id(SITE_SETTINGS_ID)
        .child(
          S.document()
            .schemaType("siteSettings")
            .documentId(SITE_SETTINGS_ID)
            .title("Site settings")
        ),
    ]);

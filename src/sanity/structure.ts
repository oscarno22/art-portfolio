import type { StructureResolver } from "sanity/structure";
import { BOX_NOW_ID } from "./schemaTypes/boxNow";
import { SITE_SETTINGS_ID } from "./schemaTypes/siteSettings";

/** Document types that exist exactly once and open straight to the editor. */
export const singletonTypes = new Set(["siteSettings", "boxNow"]);

// https://www.sanity.io/docs/structure-builder-cheat-sheet
export const structure: StructureResolver = (S) =>
  S.list()
    .title("Content")
    .items([
      // First in the list so it's one tap away on a phone.
      S.listItem()
        .title("I'm out right now")
        .id(BOX_NOW_ID)
        .child(
          S.document()
            .schemaType("boxNow")
            .documentId(BOX_NOW_ID)
            .title("I'm out right now")
        ),
      S.divider(),
      S.documentTypeListItem("artwork").title("Artwork"),
      S.documentTypeListItem("category").title("Categories"),
      S.documentTypeListItem("stop").title("The Bruce: planned stops"),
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

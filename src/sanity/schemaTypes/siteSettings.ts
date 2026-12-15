import { defineField, defineType } from "sanity";

/**
 * One-of-a-kind settings document (a singleton — see src/sanity/structure.ts,
 * which pins it to the ID below and keeps "create new" from making a second).
 *
 * Holds the "My Art in a Box" photo and blurb on the About Me page, so they
 * can change without a code change. The page has fallbacks for both.
 */
export const SITE_SETTINGS_ID = "siteSettings";

export const siteSettings = defineType({
  name: "siteSettings",
  title: "Site settings",
  type: "document",
  fields: [
    defineField({
      name: "artInABoxImage",
      title: "My Art in a Box — photo",
      description: "A photo of the Scion (The Bruce)",
      type: "image",
      options: { hotspot: true },
      fields: [
        defineField({
          name: "alt",
          title: "Alt text",
          type: "string",
          description: "Describe the photo for people who can't see it",
          validation: (Rule) => Rule.required(),
        }),
      ],
    }),
    defineField({
      name: "artInABoxText",
      title: "My Art in a Box — blurb",
      type: "text",
      rows: 4,
    }),
  ],
  preview: {
    prepare() {
      return { title: "Site settings" };
    },
  },
});

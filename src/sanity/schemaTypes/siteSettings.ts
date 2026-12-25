import { defineArrayMember, defineField, defineType } from "sanity";

/**
 * One-of-a-kind settings document (a singleton — see src/sanity/structure.ts,
 * which pins it to the ID below and keeps "create new" from making a second).
 *
 * Holds the "My Art in a Box" photo and blurb and the scrapbook photos on the
 * About Me page, so they can change without a code change. The page has
 * fallbacks for the first two and hides the scrapbook when it's empty.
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
    defineField({
      name: "scrapbook",
      title: "Scrapbook",
      description:
        "Photos of you, shows and flyers for the About Me page. Drag to reorder. The first one sits next to your bio.",
      type: "array",
      options: { layout: "grid" },
      of: [
        defineArrayMember({
          name: "scrapbookPhoto",
          title: "Photo",
          type: "image",
          options: { hotspot: true },
          fields: [
            defineField({
              name: "caption",
              title: "Caption (optional)",
              type: "string",
            }),
            defineField({
              name: "alt",
              title: "Alt text",
              type: "string",
              description: "Describe the photo for people who can't see it",
              validation: (Rule) => Rule.required(),
            }),
          ],
        }),
      ],
    }),
  ],
  preview: {
    prepare() {
      return { title: "Site settings" };
    },
  },
});

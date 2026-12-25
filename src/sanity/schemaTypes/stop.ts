import { defineField, defineType } from "sanity";

/**
 * A place and day "My Art in a Box" (the Scion) will be parked.
 *
 * Dink works a job, so stops are irregular and often last-minute. Only date
 * and place are required, the time is free text ("after work", "10–2"), and
 * past stops drop off the site on their own — nobody has to clean up.
 */
export const stop = defineType({
  name: "stop",
  title: "Art in a Box stop",
  type: "document",
  fields: [
    defineField({
      name: "date",
      title: "Date",
      type: "date",
      options: { dateFormat: "ddd MMM D, YYYY" },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "place",
      title: "Where",
      type: "string",
      description: 'e.g. "Matthews Farmers Market"',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "time",
      title: "Time (optional)",
      type: "string",
      description: 'Anything goes — "10–2", "after work", "afternoon-ish"',
    }),
    defineField({
      name: "maybe",
      title: "Not certain yet?",
      type: "boolean",
      description: 'Shows a "weather/work permitting" stamp',
      initialValue: false,
    }),
    defineField({
      name: "address",
      title: "Address (optional)",
      type: "string",
      description: "Adds a map link",
    }),
    defineField({
      name: "note",
      title: "Note (optional)",
      type: "string",
      description: 'e.g. "Parked by the fountain"',
    }),
  ],
  orderings: [
    {
      title: "Date, newest first",
      name: "dateDesc",
      by: [{ field: "date", direction: "desc" }],
    },
  ],
  preview: {
    select: { place: "place", date: "date", time: "time" },
    prepare({ place, date, time }) {
      return {
        title: place ?? "New stop",
        subtitle: [date, time].filter(Boolean).join(" · "),
      };
    },
  },
});

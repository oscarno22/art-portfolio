import { defineField, defineType } from "sanity";

/**
 * "I'm out right now" — a quick check-in for My Art in a Box, separate from
 * planned stops. A singleton pinned at the top of the Studio so Dink can post
 * it from his phone.
 *
 * The site shows it only while `out` is on AND `until` hasn't passed, so a
 * check-in he forgets about takes itself down. It is always typed in by hand;
 * nothing here tracks the car.
 */
export const BOX_NOW_ID = "boxNow";

const DAY_MS = 24 * 60 * 60 * 1000;

type BoxNowDocument = { out?: boolean } | undefined;

export const boxNow = defineType({
  name: "boxNow",
  title: "I'm out right now",
  type: "document",
  fields: [
    defineField({
      name: "out",
      title: "The Box is out",
      type: "boolean",
      description:
        "Switch on and publish to show where you are. Switch off and publish when you pack up.",
      initialValue: false,
    }),
    defineField({
      name: "place",
      title: "Where are you?",
      type: "string",
      description: 'e.g. "Matthews Farmers Market"',
      validation: (Rule) =>
        Rule.custom((place, context) =>
          (context.document as BoxNowDocument)?.out && !place?.trim()
            ? "Say where you are so people can find you."
            : true
        ),
    }),
    defineField({
      name: "until",
      title: "Until when?",
      type: "datetime",
      description: "Comes off the site by itself at this time.",
      options: { dateFormat: "ddd MMM D", timeFormat: "h:mm A", timeStep: 15 },
      validation: (Rule) => [
        Rule.custom((until, context) => {
          if (!(context.document as BoxNowDocument)?.out) return true;
          if (!until) return "Pick a time so this comes down by itself.";
          return new Date(until).getTime() > Date.now()
            ? true
            : "That time has already passed, so nothing will show.";
        }),
        Rule.custom((until) =>
          until && new Date(until).getTime() > Date.now() + DAY_MS
            ? "That's more than a day away. Is the date right?"
            : true
        ).warning(),
      ],
    }),
    defineField({
      name: "address",
      title: "Address or map link (optional)",
      type: "string",
      description: "A street address, or paste a link from Google Maps",
    }),
    defineField({
      name: "note",
      title: "Note (optional)",
      type: "string",
      description: 'e.g. "Look for the white Scion by the fountain"',
    }),
  ],
  preview: {
    prepare() {
      return { title: "I'm out right now" };
    },
  },
});

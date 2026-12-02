import { defineCollection } from "astro:content";
import { z } from "astro/zod";
import { glob } from "astro/loaders";

const articles = defineCollection({
  loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/articles" }),
  schema: z.object({
    title: z.string(),
    slug: z.string().optional(),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    project: z.string().optional(),
    seriesMonth: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/).optional(),
    homepageOrder: z.number().int().positive().optional(),
    excerpt: z.string(),
    tags: z.array(z.string()).default([]),
    category: z.string(),
    featured: z.boolean().default(false),
    status: z.enum(["draft", "published", "archived"]).default("published"),
    readingTime: z.string().optional(),
  }),
});

const projects = defineCollection({
  loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/projects" }),
  schema: z.object({
    title: z.string(),
    slug: z.string().optional(),
    date: z.coerce.date(),
    status: z.enum([
      "active",
      "archived",
      "learning",
      "open-source",
      "security",
    ]),
    type: z.string(),
    featured: z.boolean().default(false),
    priority: z.number().default(99),
    homepageOrder: z.number().int().positive().optional(),
    homepageFacts: z
      .array(z.object({ label: z.string(), text: z.string() }))
      .default([]),
    stack: z.array(z.string()).default([]),
    github: z.url().optional(),
    demo: z.url().optional(),
    excerpt: z.string(),
    outcome: z.string().optional(),
    // Downloadable software: adds SoftwareApplication data and a download link.
    release: z
      .object({
        version: z.string(),
        date: z.coerce.date(),
        url: z.url(),
        os: z.string(),
        license: z.string(),
      })
      .optional(),
    // Self-hosted demo media under public/media. Videos load only when shown.
    media: z
      .array(
        z.object({
          kind: z.enum(["video", "image"]),
          src: z.string().startsWith("/media/"),
          poster: z.string().startsWith("/media/").optional(),
          width: z.number().int().positive(),
          height: z.number().int().positive(),
          alt: z.string(),
          caption: z.string(),
          // Show the player controls, for clips with sound worth hearing.
          controls: z.boolean().default(false),
        }),
      )
      .default([]),
  }),
});

export const collections = { articles, projects };

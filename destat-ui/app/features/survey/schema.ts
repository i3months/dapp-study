import {
  bigint,
  doublePrecision,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/pg-core";

// id는 배포된 Survey 컨트랙트 주소
export const survey = pgTable("survey", {
  id: varchar().primaryKey(),
  title: varchar().notNull(),
  description: text().notNull(),
  target_number: integer().notNull(),
  reward_amount: doublePrecision().notNull(),
  questions: jsonb().notNull(),
  owner: varchar().notNull(),
  image: text(),
  view: bigint({ mode: "number" }).notNull().default(0),
  created_at: timestamp({ withTimezone: true }).notNull().defaultNow(),
});

export const answer = pgTable("answer", {
  id: serial().primaryKey(),
  survey_id: varchar()
    .notNull()
    .references(() => survey.id, { onDelete: "cascade" }),
  respondent: varchar().notNull(),
  answers: jsonb().notNull(),
  tx_hash: varchar(),
  created_at: timestamp({ withTimezone: true }).notNull().defaultNow(),
});

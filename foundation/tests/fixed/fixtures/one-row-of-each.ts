// One row of each of the eight tables os.fn_fixed() guards (piece 19's SPEC §2 decision 6, os.alerts apart — T4's),
// each a row nothing names: no key of any table points at it. Written under a case's own keys with the rows they stand
// on, by hand from the contract, through the house's builders (shape/fixtures/the-shape.ts, workers/fixtures/the-workers.ts):
// what T1.4 removes and writes again, and what T1.7 moves with the replication role set aside.
import { authority, channel, company, contact, inserted as aRowOfTheShape, party, relationship, use } from "../../shape/fixtures/the-shape.ts";
import { book, inserted as aRowOfWhoWorks, jobType, maker, model, principal, seatRole, slugsOf, tool } from "../../workers/fixtures/the-workers.ts";
import { ACCEPTED, keysOf, type Act, type Row } from "./the-guards-road.ts";

/** The eight tables, in decision 6's order. */
export const THE_EIGHT = ["relationships", "contact_authorities", "channel_uses", "principals", "tools", "books", "model_makers", "models"] as const;
export type Guarded = (typeof THE_EIGHT)[number];

/**
 * The case `nth` of T1.`item`'s row of each guarded table, by table, and the acts that write them with what they stand
 * on — each to be accepted. The relationship is the store's second with the brand, a supplier: its first, a
 * partnership, is the one the contact's authority names.
 */
export function oneRowOfEach(item: number, nth: number) {
  const K = keysOf(item, nth);
  const { slug, toolSlug } = slugsOf(item, nth);
  const [brand, store, partnership, contactOfTheStore, site, seat, type, itsModelsMaker] = [K(1), K(2), K(3), K(5), K(7), K(11), K(12), K(15)];
  const rowOf: Readonly<Record<Guarded, Row>> = {
    relationships: relationship(K(4), brand, store, "supplier", null),
    contact_authorities: authority(K(6), contactOfTheStore, partnership, store),
    channel_uses: use(K(8), site, brand, "own", null, "manager"),
    principals: principal(K(9), "service", null, `t${item}_${nth}_service`),
    tools: tool(K(10), toolSlug("desk_read"), "door"),
    books: book(K(13), type, 1, `offices/t${item}-${nth}/books/site/v1.md`),
    model_makers: maker(K(14), slug("anthropic")),
    models: model(K(16), itsModelsMaker, `t${item}-${nth}-model`, "testing", null),
  };
  const acts: Act[] = [
    ["set-up: a brand", aRowOfTheShape("companies", company(brand, "brand")), ACCEPTED],
    ["set-up: a store", aRowOfTheShape("parties", party(store, "organisation", "A store")), ACCEPTED],
    ["set-up: the store, a partner of the brand", aRowOfTheShape("relationships", relationship(partnership, brand, store, "partner", null)), ACCEPTED],
    ["set-up: the store, a supplier of the brand — a relationship nothing names", aRowOfTheShape("relationships", rowOf.relationships), ACCEPTED],
    ["set-up: the store's contact", aRowOfTheShape("contacts", contact(contactOfTheStore, store, "Ali", null)), ACCEPTED],
    ["set-up: the contact's authority for the partnership", aRowOfTheShape("contact_authorities", rowOf.contact_authorities), ACCEPTED],
    ["set-up: the brand's site", aRowOfTheShape("channels", channel(site, "web", `site.t${item}-${nth}.example`, "site", { company: brand })), ACCEPTED],
    ["set-up: the brand's own use of it", aRowOfTheShape("channel_uses", rowOf.channel_uses), ACCEPTED],
    ["set-up: a service's principal", aRowOfWhoWorks("principals", rowOf.principals), ACCEPTED],
    ["set-up: a door's tool", aRowOfWhoWorks("tools", rowOf.tools), ACCEPTED],
    ["set-up: a seat role", aRowOfWhoWorks("seat_roles", seatRole(seat, slug("web-master"), "walled")), ACCEPTED],
    ["set-up: a job type it owns", aRowOfWhoWorks("job_types", jobType(type, slug("one-page-site"), seat)), ACCEPTED],
    ["set-up: the type's book, version 1", aRowOfWhoWorks("books", rowOf.books), ACCEPTED],
    ["set-up: a maker no model names", aRowOfWhoWorks("model_makers", rowOf.model_makers), ACCEPTED],
    ["set-up: another maker", aRowOfWhoWorks("model_makers", maker(itsModelsMaker, slug("openai"))), ACCEPTED],
    ["set-up: a model of the other maker", aRowOfWhoWorks("models", rowOf.models), ACCEPTED],
  ];
  return { K, slug, toolSlug, rowOf, acts };
}

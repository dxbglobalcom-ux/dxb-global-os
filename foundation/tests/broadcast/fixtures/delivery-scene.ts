// What one delivery case stands in (piece 9's SPEC §5 T2): clients of its own, a session os_engine logged in on
// itself for the trial door, and a session of the installer's for the platform's own send and for the counts. All of
// it is opened for the case and closed with it, however it ends — the clients first, each with its channels removed.
import { asItself } from "../../liveness/fixtures/the-callers.ts";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { byThePlatform, rowIdOf, rowsOn, throughTheDoor, type Channel, type Message, type Send } from "./delivery-senders.ts";
import { subscribe, type Echo, type Subscriber } from "./delivery-subscriber.ts";
import { withClients } from "./the-clients.ts";

export type Scene = {
  /** A client of his, signed in — the identity the bench's `ceo` bound to the CEO's row (piece 16) — subscribing to the topic now, asking its own broadcasts back when `echo` says so. */
  signedIn(topic: string, as: Channel, echo?: Echo): Promise<Subscriber>;
  /** A client of an account that is not his, made by the test with the admin key and signed in, subscribing to the topic now (piece 16). */
  signedInAsAnother(topic: string, as: Channel): Promise<Subscriber>;
  /** A client that held the anon key alone and asked to sign itself up, subscribing to the topic now; what its sign-up was answered, and the address it drew. */
  selfSignedUp(topic: string, as: Channel): Promise<{ answered: string; address: string; subscriber: Subscriber }>;
  /** A client that holds the anon key alone, subscribing to the topic now. */
  anonymous(topic: string, as: Channel): Subscriber;
  /** The trial door, called by os_engine on its own session: the way a door of os sends. */
  throughTheDoor: Send;
  /** realtime.send said by the installer: the platform's own sender, and the only way to a public row. */
  byThePlatform(as: Channel): Send;
  /** How many rows realtime.messages holds on the topic. */
  rowsOn(topic: string): Promise<number>;
  /** The id of the one row that carries the message's mark on its topic — or, of none or several, their count. */
  rowIdOf(message: Message): Promise<string>;
};

export const inAScene = (work: (scene: Scene) => Promise<void>): Promise<void> =>
  asItself("os_engine", (engine) =>
    onTheInstance((installer) =>
      withClients((clients) =>
        work({
          signedIn: async (topic, as, echo) => subscribe(await clients.signedIn(), "his signed-in client", topic, as, echo),
          signedInAsAnother: async (topic, as) => subscribe(await clients.signedInAsAnother(), "a signed-in client that is not his", topic, as),
          selfSignedUp: async (topic, as) => {
            const { client, answered, address } = await clients.selfSignedUp();
            return { answered, address, subscriber: subscribe(client, "a client that asked to sign itself up", topic, as) };
          },
          anonymous: (topic, as) => subscribe(clients.anonymous(), "an anonymous client", topic, as),
          throughTheDoor: throughTheDoor(engine),
          byThePlatform: (as) => byThePlatform(installer, as),
          rowsOn: (topic) => rowsOn(installer, topic),
          rowIdOf: (message) => rowIdOf(installer, message),
        }),
      ),
    ),
  );

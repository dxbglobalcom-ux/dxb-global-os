// What one delivery case stands in (piece 9's SPEC §5 T2): clients of its own, a session os_engine logged in on
// itself for the trial door, and a session of the installer's for the platform's own send and for the counts. All of
// it is opened for the case and closed with it, however it ends — the clients first, each with its channels removed.
import { asItself } from "../../liveness/fixtures/the-callers.ts";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { byThePlatform, rowsOn, throughTheDoor, type Channel, type Send } from "./delivery-senders.ts";
import { subscribe, type Subscriber } from "./delivery-subscriber.ts";
import { withClients } from "./the-clients.ts";

export type Scene = {
  /** A client of the test user's, signed in, subscribing to the topic now. */
  signedIn(topic: string, as: Channel): Promise<Subscriber>;
  /** A client that holds the anon key alone, subscribing to the topic now. */
  anonymous(topic: string, as: Channel): Subscriber;
  /** The trial door, called by os_engine on its own session: the way a door of os sends. */
  throughTheDoor: Send;
  /** realtime.send said by the installer: the way the old system sends, and the only way to a public row. */
  byThePlatform(as: Channel): Send;
  /** How many rows realtime.messages holds on the topic. */
  rowsOn(topic: string): Promise<number>;
};

export const inAScene = (work: (scene: Scene) => Promise<void>): Promise<void> =>
  asItself("os_engine", (engine) =>
    onTheInstance((installer) =>
      withClients((clients) =>
        work({
          signedIn: async (topic, as) => subscribe(await clients.signedIn(), "a signed-in client", topic, as),
          anonymous: (topic, as) => subscribe(clients.anonymous(), "an anonymous client", topic, as),
          throughTheDoor: throughTheDoor(engine),
          byThePlatform: (as) => byThePlatform(installer, as),
          rowsOn: (topic) => rowsOn(installer, topic),
        }),
      ),
    ),
  );

// Service definitions are taken from the cold start. Host settings are built
// here from the bench constants, never loaded out of the private file.
import { request } from "node:http";
import { setTimeout as delay } from "node:timers/promises";
import { BENCH, PROJECT_LABEL_KEY } from "./bench.ts";
import { labelledContainers, labelledVolumes, standingVolumes } from "./docker.ts";
import type { InstanceRecord } from "./instances.ts";
import type { HostLock } from "./lock.ts";
import { theHostLockDescriptor } from "./lock.ts";
import { assertNotToldToStop, linesOf, run, step } from "./run.ts";

const images = { db: "postgres", kong: "kong", auth: "gotrue", realtime: "realtime", rest: "postgrest" };
type Role = keyof typeof images;
const roles = Object.keys(images) as Role[];
const nameOf = (role: Role | "edge_runtime") => `supabase_${role}_${BENCH.project}`;
const dataPath = "/var/lib/postgresql/data";
export const dataVolume = nameOf("db");
export const volumeNames = [dataVolume, nameOf("edge_runtime")];

type Health = { Test: string[]; Interval: number; Timeout: number; Retries: number };
type Definition = {
  Image: string; Labels: Record<string, string>; Env: string[]; Cmd: string[] | null; Entrypoint: string[] | null;
  User: string; WorkingDir: string; Healthcheck?: Health | null; StopSignal?: string;
};
type Inspected = {
  Id: string; Name: string; Image: string; Config: Definition;
  Mounts: { Type: string; Name: string; Destination: string }[];
  HostConfig: { Privileged: boolean; NetworkMode: string };
  NetworkSettings: { Networks: Record<string, { Aliases: string[] | null }> };
};
export type Service = { role: Role; image: string; config: Definition; aliases: string[] };

const inspect = (args: string[]) => run("docker", args, { timeoutMs: 30_000 });

// All Docker calls use run's PATH and HOME only. The CLI still reads the
// current context from HOME. Never split the stack between two daemons.
const socket = "/var/run/docker.sock";

export async function requireLocalDaemon(): Promise<void> {
  const host = await inspect(["context", "inspect", "--format", "{{.Endpoints.docker.Host}}"]);
  if (host.trim() !== `unix://${socket}`) throw new Error("the Docker context is not the local bench socket");
}

/** Account for unlabelled collisions too. A live, recorded instance can be replaced only by warm. */
export async function checkDestinations(previous?: InstanceRecord): Promise<void> {
  const volumes = await standingVolumes();
  const owned = previous ? (await labelledVolumes()).filter(volume => previous.volumes.includes(volume.name)) : [];
  if (volumeNames.some(name => volumes.includes(name) && !owned.some(volume => volume.name === name))) throw new Error("destination volume exists");
  const containers = linesOf(await inspect(["ps", "-a", "--no-trunc", "--format", "{{.ID}} {{.Names}}"]));
  for (const line of containers) {
    const [id, name] = line.split(" ");
    if (roles.some(role => nameOf(role) === name) && !previous?.containers.includes(id)) throw new Error("destination container exists");
  }
}

export async function verifyImages(services: Service[]): Promise<void> {
  if (services.length !== roles.length) throw new Error("unexpected service count");
  for (const [index, role] of roles.entries()) {
    const { role: found, image, config } = services[index];
    if (role === "db") databaseEntrypoint(config.Entrypoint);
    const expected = `public.ecr.aws/supabase/${images[role]}:`;
    if (found !== role || !/^sha256:[0-9a-f]{64}$/.test(image) || !config.Image.startsWith(expected) ||
        config.Labels[PROJECT_LABEL_KEY] !== BENCH.project || (role !== "rest" && !["CMD", "CMD-SHELL"].includes(config.Healthcheck?.Test[0] ?? ""))) {
      throw new Error("unexpected service definition");
    }
  }
  const ids = linesOf(await inspect(["image", "inspect", "--format", "{{.Id}}", "--", ...services.map(service => service.config.Image)]));
  if (services.some(({ image }, i) => ids[i] !== image)) throw new Error("a local image changed");
}

export async function capture(record: InstanceRecord): Promise<Service[]> {
  if (record.volumes.length !== volumeNames.length || !volumeNames.every(name => record.volumes.includes(name)) ||
      record.containers.length !== roles.length) throw new Error("unexpected cold stack");
  const containers = JSON.parse(await inspect(["inspect", "--type", "container", ...record.containers])) as Inspected[];
  const services = roles.map(role => {
    const found = containers.find(container => container.Name === "/" + nameOf(role));
    if (!found || found.HostConfig.Privileged || found.HostConfig.NetworkMode !== BENCH.network ||
        Object.keys(found.NetworkSettings.Networks).length !== 1) throw new Error("unexpected cold host configuration");
    const [mount] = found.Mounts;
    if (role === "db" ? found.Id !== record.dbContainer || found.Mounts.length !== 1 || mount.Type !== "volume" ||
        mount.Name !== dataVolume || mount.Destination !== dataPath : found.Mounts.length !== 0) throw new Error("unexpected cold mount");
    const aliases = (found.NetworkSettings.Networks[BENCH.network].Aliases ?? []).filter(alias => !found.Id.startsWith(alias));
    const { Image, Labels, Env, Cmd, Entrypoint, User, WorkingDir, Healthcheck, StopSignal } = found.Config;
    const config = { Image, Labels, Env, Cmd, Entrypoint, User, WorkingDir, Healthcheck, StopSignal };
    return { role, image: found.Image, aliases, config };
  });
  await verifyImages(services);
  return services;
}

export async function stopCold(lock: HostLock, record: InstanceRecord): Promise<void> {
  const change = (args: string[]) => run("docker", args, {
    timeoutMs: 90_000, holdingTheLock: theHostLockDescriptor(lock), stoppedWithTheCommand: true,
  });
  for (const id of [...record.containers.filter(id => id !== record.dbContainer), record.dbContainer]) {
    await change(["update", "--restart", "no", "--", id]);
    if (id === record.dbContainer) {
      // The server can exit along with pg_ctl (137). The stopped control
      // file must still independently report a clean shutdown.
      const stop = 'b=$(dirname "$(command -v pg_isready)"); "$b/pg_ctl" -D /var/lib/postgresql/data stop -m fast -w -t 60';
      await change(["exec", "--user", "postgres", id, "sh", "-c", stop]).catch((failure: unknown) => {
        if (!String(failure).includes("ended with 137")) throw failure;
      });
    }
    await change(["stop", "--time", "10", "--", id]);
  }
}

// Keep the CLI's SQL and configuration script. The image's normal entrypoint
// chmods PGDATA to 0700 before branching on PG_VERSION. Only a fresh initdb
// changes that back to 0750. On an existing cluster use the same image setup
// functions and restore the cold mode immediately before starting postgres.
function databaseEntrypoint(entry: string[] | null): string[] {
  const launch = "docker-entrypoint.sh postgres -D /etc/postgresql";
  if (!entry || entry.length !== 3 || entry[0] !== "sh" || entry[1] !== "-c" || entry[2].split(launch).length !== 2) {
    throw new Error("unrecognised database entrypoint");
  }
  const restart = `bash -ec '
source "$(command -v docker-entrypoint.sh)"
docker_setup_env
test "$PGDATA" = /var/lib/postgresql/data
test -s "$PGDATA/PG_VERSION"
docker_create_db_directories
chmod 0750 "$PGDATA"
if [ "$(id -u)" = 0 ]; then exec gosu postgres "$@"; fi
test "$(id -un)" = postgres
exec "$@"
' -- postgres -D /etc/postgresql`;
  return ["sh", "-c", entry[2].replace(launch, () => restart)];
}

function definition({ role, config, aliases, image }: Service) {
  const { Env, Cmd, Labels, WorkingDir, User, StopSignal, Healthcheck } = config;
  const Entrypoint = role === "db" ? databaseEntrypoint(config.Entrypoint) : config.Entrypoint;
  const published = role === "db" ? ["5432/tcp", BENCH.dbPort] as const : role === "kong" ? ["8000/tcp", BENCH.apiPort] as const : undefined;
  return {
    Image: image, Env, Entrypoint, Cmd, Labels, WorkingDir, User, StopSignal,
    Healthcheck: Healthcheck && { ...Healthcheck, StartPeriod: 60_000_000_000, StartInterval: 250_000_000 },
    ExposedPorts: published && { [published[0]]: {} },
    HostConfig: {
      NetworkMode: BENCH.network,
      RestartPolicy: { Name: "unless-stopped" },
      Binds: role === "db" ? [`${dataVolume}:${dataPath}`] : [],
      PortBindings: published && { [published[0]]: [{ HostIp: BENCH.bind, HostPort: String(published[1]) }] },
    },
    NetworkingConfig: { EndpointsConfig: { [BENCH.network]: { Aliases: aliases } } },
  };
}

async function start(lock: HostLock, service: Service): Promise<string> {
  const options = { timeoutMs: 60_000, holdingTheLock: theHostLockDescriptor(lock), stoppedWithTheCommand: true };
  // Pass the private JSON on stdin. The child inherits the kernel lock even
  // if the command is killed during the request to the local daemon.
  const body = await run("curl", ["--disable", "--silent", "--fail", "--unix-socket", socket,
    "--header", "Content-Type: application/json", "--data-binary", "@-", `http://localhost/containers/create?name=${nameOf(service.role)}`],
    { ...options, input: JSON.stringify(definition(service)) });
  const { Id } = JSON.parse(body) as { Id: string };
  if (!/^[a-f0-9]{64}$/.test(Id)) throw new Error("invalid container identifier");
  await run("docker", ["start", "--", Id], { ...options, holdingTheLock: theHostLockDescriptor(lock) });
  return Id;
}

function restReady(): Promise<boolean> {
  return new Promise(resolve => {
    const call = request({ host: BENCH.bind, port: BENCH.apiPort, path: "/rest-admin/v1/ready", timeout: 2_000 }, response => {
      response.resume();
      resolve(response.statusCode === 200);
    });
    call.on("error", () => resolve(false));
    call.on("timeout", () => call.destroy());
    call.end();
  });
}

async function ready(id: string, role: Role): Promise<void> {
  const deadline = performance.now() + 90_000;
  do {
    assertNotToldToStop();
    if (role === "rest" ? await restReady() : (await inspect(["inspect", "--type", "container", "--format", "{{.State.Health.Status}}", id])).trim() === "healthy") return;
    await delay(100);
  } while (performance.now() < deadline);
  throw new Error("service readiness timed out");
}

export async function startServices(lock: HostLock, services: Service[]): Promise<void> {
  await requireLocalDaemon();
  const [database, ...others] = services;
  const db = await step("starting the copied database", () => start(lock, database));
  await step("database health", () => ready(db, "db"));
  const ids = [db];
  for (const service of others) ids.push(await step(`starting ${service.role}`, () => start(lock, service)));
  for (const [i, service] of others.entries()) await step(`${service.role} readiness`, () => ready(ids[i + 1], service.role));
  const standing = await labelledContainers();
  if (standing.length !== ids.length || !ids.every(id => standing.some(c => c.id === id && c.running))) {
    throw new Error("the five copied services are not running");
  }
}

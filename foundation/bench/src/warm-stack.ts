// Service definitions are taken from the cold start. Host settings are built
// here from the bench constants, never loaded out of the private file.
import { request } from "node:http";
import { setTimeout as delay } from "node:timers/promises";
import { isDeepStrictEqual } from "node:util";
import { BENCH, PROJECT_LABEL_KEY } from "./bench.ts";
import { labelledContainers, standingVolumes } from "./docker.ts";
import type { InstanceRecord } from "./instances.ts";
import type { HostLock } from "./lock.ts";
import { theHostLockDescriptor } from "./lock.ts";
import { assertNotToldToStop, linesOf, run, step } from "./run.ts";
import { WarmRefusal } from "./warm-refusal.ts";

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
  Id: string; Name: string; Image: string; Config: Definition & { Hostname: string; Domainname: string };
  Mounts: { Type: string; Name: string; Destination: string; Driver: string; RW: boolean }[];
  HostConfig: Record<string, unknown>;
  NetworkSettings: { Networks: Record<string, { Aliases: string[] | null }>; Ports: Record<string, unknown> };
};
export type Service = { role: Role; image: string; config: Definition; aliases: string[] };

const inspect = (args: string[]) => run("docker", args, { timeoutMs: 30_000 });

// All Docker calls use run's PATH and HOME only. The CLI still reads the
// current context from HOME. Never split the stack between two daemons.
const socket = "/var/run/docker.sock";

export async function requireLocalDaemon(): Promise<void> {
  const host = await inspect(["context", "inspect", "--format", "{{.Endpoints.docker.Host}}"]);
  if (host.trim() !== `unix://${socket}`) throw new WarmRefusal("wrong-daemon");
}

/** After ordinary removal, even an unlabelled collision must stop the make. */
export async function checkDestinations(): Promise<void> {
  const volumes = await standingVolumes();
  if (volumeNames.some(name => volumes.includes(name))) throw new WarmRefusal("destination-exists");
  const containers = linesOf(await inspect(["ps", "-a", "--format", "{{.Names}}"]));
  if (roles.some(role => containers.includes(nameOf(role)))) throw new WarmRefusal("destination-exists");
}

export async function verifyImages(services: Service[]): Promise<void> {
  if (services.length !== roles.length) throw new WarmRefusal("incompatible-stack");
  for (const [index, role] of roles.entries()) {
    const { role: found, image, config } = services[index];
    if (role === "db") databaseEntrypoint(config.Entrypoint);
    const expected = `public.ecr.aws/supabase/${images[role]}:`;
    if (found !== role || !/^sha256:[0-9a-f]{64}$/.test(image) || !config.Image.startsWith(expected) ||
        config.Labels[PROJECT_LABEL_KEY] !== BENCH.project || (role !== "rest" && !["CMD", "CMD-SHELL"].includes(config.Healthcheck?.Test[0] ?? ""))) {
      throw new WarmRefusal("incompatible-stack");
    }
  }
  const ids = linesOf(await inspect(["image", "inspect", "--format", "{{.Id}}", "--", ...services.map(service => service.config.Image)])
    .catch((failure: unknown) => {
      // Docker exits non-zero for a missing tag. Keep a daemon failure distinct.
      if (/no such (image|object)/i.test(String(failure))) throw new WarmRefusal("stale-image");
      throw new WarmRefusal("startup-failed");
    }));
  if (services.some(({ image }, i) => ids[i] !== image)) throw new WarmRefusal("stale-image");
}

// Only constants go into the create request. Never pass through a HostConfig
// from the CLI or cache, even when it matches the expected cold settings.
const serviceHost = {
  NetworkMode: BENCH.network,
  ExtraHosts: ["host.docker.internal:host-gateway"],
  RestartPolicy: { Name: "unless-stopped", MaximumRetryCount: 0 },
};
const binds = (role: Role) => role === "db" ? [`${dataVolume}:${dataPath}`] : [];
function portBindings(role: Role, hostIp: string) {
  if (role === "db") return { "5432/tcp": [{ HostIp: hostIp, HostPort: String(BENCH.dbPort) }] };
  if (role === "kong") return { "8000/tcp": [{ HostIp: hostIp, HostPort: String(BENCH.apiPort) }] };
  return {};
}

// The remaining settings are the measured local daemon defaults. In
// particular, never override the daemon's own path protections on create.
const coldHost = {
  ...serviceHost,
  Privileged: false, ReadonlyRootfs: false, AutoRemove: false, PublishAllPorts: false,
  CapAdd: null, CapDrop: null, SecurityOpt: null, GroupAdd: null, Sysctls: null,
  CgroupnsMode: "private", IpcMode: "private", PidMode: "", UTSMode: "", UsernsMode: "",
  Dns: null, DnsOptions: null, DnsSearch: null, Links: null, VolumesFrom: null, Mounts: null, Tmpfs: null,
  Runtime: "runc", Init: null, Isolation: "", LogConfig: { Type: "json-file", Config: {} },
  CpuShares: 0, CpuPeriod: 0, CpuQuota: 0, NanoCpus: 0, CpusetCpus: "", CpusetMems: "",
  Memory: 0, MemorySwap: 0, MemoryReservation: 0, ShmSize: 67_108_864,
  PidsLimit: null, Ulimits: null, Devices: null, DeviceRequests: null, DeviceCgroupRules: null, OomKillDisable: null,
  MaskedPaths: [
    "/proc/acpi", "/proc/asound", "/proc/interrupts", "/proc/kcore", "/proc/keys", "/proc/latency_stats",
    "/proc/sched_debug", "/proc/scsi", "/proc/timer_list", "/proc/timer_stats", "/sys/devices/virtual/powercap", "/sys/firmware",
  ],
  ReadonlyPaths: ["/proc/bus", "/proc/fs", "/proc/irq", "/proc/sys", "/proc/sysrq-trigger"],
};

function checkColdHost(role: Role, { Id, Config, HostConfig, Mounts, NetworkSettings }: Inspected): void {
  const network = NetworkSettings.Networks;
  if (!network[BENCH.network] || Object.keys(network).length !== 1 ||
      Config.Hostname !== Id.slice(0, 12) || Config.Domainname !== "" ||
      Object.entries(coldHost).some(([key, value]) => !isDeepStrictEqual(HostConfig[key] ?? null, value))) {
    throw new WarmRefusal("incompatible-stack");
  }
  // The CLI lets the bench network supply the host IP. Check both the request
  // and its effective address, ignoring only exposed, unpublished ports.
  const published = Object.fromEntries(Object.entries(NetworkSettings.Ports).filter(([, bindings]) => bindings !== null));
  if (!isDeepStrictEqual(HostConfig.PortBindings, portBindings(role, "")) ||
      !isDeepStrictEqual(published, portBindings(role, BENCH.bind))) throw new WarmRefusal("incompatible-stack");
  const [mount] = Mounts;
  if (!isDeepStrictEqual(HostConfig.Binds ?? [], binds(role)) ||
      (role === "db" ? Mounts.length !== 1 || mount.Type !== "volume" || mount.Name !== dataVolume ||
        mount.Destination !== dataPath || mount.Driver !== "local" || !mount.RW : Mounts.length !== 0)) {
    throw new WarmRefusal("incompatible-stack");
  }
}

export async function capture(record: InstanceRecord): Promise<Service[]> {
  if (record.volumes.length !== volumeNames.length || !volumeNames.every(name => record.volumes.includes(name)) ||
      record.containers.length !== roles.length) throw new WarmRefusal("incompatible-stack");
  const containers = JSON.parse(await inspect(["inspect", "--type", "container", ...record.containers])) as Inspected[];
  const services = roles.map(role => {
    const found = containers.find(container => container.Name === "/" + nameOf(role));
    if (!found || (role === "db" && found.Id !== record.dbContainer)) throw new WarmRefusal("incompatible-stack");
    checkColdHost(role, found);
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
    throw new WarmRefusal("incompatible-stack");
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
  const PortBindings = portBindings(role, BENCH.bind);
  return {
    Image: image, Env, Entrypoint, Cmd, Labels, WorkingDir, User, StopSignal,
    Healthcheck: Healthcheck && { ...Healthcheck, StartPeriod: 60_000_000_000, StartInterval: 250_000_000 },
    ExposedPorts: Object.fromEntries(Object.keys(PortBindings).map(port => [port, {}])),
    HostConfig: { ...serviceHost, Binds: binds(role), PortBindings },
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
  if (!/^[a-f0-9]{64}$/.test(Id)) throw new WarmRefusal("startup-failed");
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
  throw new WarmRefusal("startup-failed");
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
    throw new WarmRefusal("startup-failed");
  }
}

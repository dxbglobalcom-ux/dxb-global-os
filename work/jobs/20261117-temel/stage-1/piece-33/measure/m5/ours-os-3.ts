// Generated from the catalogue of schema os. Do not edit: a test regenerates it and compares.

export interface Doors {
  attempt_end: { args: { attempt: string | null; outcome: string | null; failure: string | null; input_tokens: string | null; output_tokens: string | null; cache_read_tokens: string | null; cache_write_tokens: string | null; cost: string | null; currency: string | null }; returns: void };
  attempt_start: { args: { run: string | null; model: string | null; replaces: string | null }; returns: string | null };
  broadcast: { args: { topic: string | null; event: string | null; payload: unknown | null }; returns: void };
  call_end: { args: { call: string | null; outcome: string | null; failure: string | null }; returns: void };
  call_start: { args: { run: string | null; tool: string | null }; returns: string | null };
  desk_headlines: { args: { run: string | null; section: string | null; after: number | null }; returns: { ordinal: number | null; entry: number | null; kind: string | null; part: string | null; headline: string | null; place: string | null; why: string | null; outcome: string | null; stands: boolean | null; latest: number | null; ended: boolean | null; desk_at: number | null }[] };
  desk_open: { args: { run: string | null; entry: number | null }; returns: { kind: string | null; part: string | null; from_part: string | null; outcome: string | null; stands: boolean | null; written_at: Date | null; headline: string | null; body: string | null; replaces: number | null; replaced_by: number | null; closes: boolean | null; inputs: (number | null)[] | null; places: (string | null)[] | null; reasons: (string | null)[] | null; desk_at: number | null }[] };
  desk_read: { args: { run: string | null; budget: number | null }; returns: { section: string | null; ordinal: number | null; entry: number | null; kind: string | null; part: string | null; headline: string | null; body: string | null; whole: boolean | null; place: string | null; why: string | null; outcome: string | null; stands: boolean | null; latest: number | null; ended: boolean | null; left_out: number | null; desk_at: number | null }[] };
  desk_write: { args: { run: string | null; request: string | null; kind: string | null; part: string | null; headline: string | null; body: string | null; replaces: number | null; closes: boolean | null; inputs: (number | null)[] | null; places: (string | null)[] | null; reasons: (string | null)[] | null }; returns: number | null };
  engine_start: { args: {  }; returns: string | null };
  engine_sweep: { args: { life: string | null }; returns: { answer: string | null; run: string | null; became: string | null }[] };
  fn_actor: { args: {  }; returns: string | null };
  fn_answers: { args: { job: string | null }; returns: { headline: string | null; body: string | null }[] };
  fn_client_card: { args: { company: string | null; client: string | null }; returns: { headline: string | null; body: string | null }[] };
  fn_desk_write: { args: { job: string | null; from_part: string | null; run: string | null; actor: string | null; request: string | null; kind: string | null; part: string | null; headline: string | null; body: string | null; replaces: number | null; closes: boolean | null; inputs: (number | null)[] | null; places: (string | null)[] | null; reasons: (string | null)[] | null }; returns: number | null };
  fn_event: { args: { type: string | null; actor: string | null; company: string | null; client: string | null; job: string | null; part: string | null; run: string | null; payload: unknown | null; alert: boolean | null }; returns: string | null };
  fn_first_parts: { args: { job: string | null; actor: string | null; run: string | null; parts: (string | null)[] | null; needs: (string | null)[] | null }; returns: void };
  fn_is_ceo: { args: {  }; returns: boolean | null };
  fn_look: { args: { topic: string | null }; returns: string | null };
  fn_looks_secret: { args: { words: string | null }; returns: boolean | null };
  fn_memory_in_force: { args: { company: string | null; client: string | null; wanted_kind: string | null; wanted_key: string | null }; returns: { proposal: string | null; kind: string | null; key: string | null; version: number | null; front: boolean | null }[] };
  fn_memory_last: { args: { company: string | null; client: string | null; wanted_kind: string | null; wanted_key: string | null }; returns: { proposal: string | null; kind: string | null; key: string | null; version: number | null; front: boolean | null; withdraws: boolean | null }[] };
  fn_needs_unmet: { args: { book: string | null }; returns: { book: string | null; seat_role: string | null; tool: string | null }[] };
  fn_order_texts: { args: { job: string | null }; returns: { place: number | null; name: string | null; words: string | null }[] };
  fn_part_open: { args: { job: string | null; actor: string | null; run: string | null; kind: string | null; origin: string | null; reason: string | null; rule: string | null; mandatory: boolean | null; lane: string | null; seat_role: string | null; agent: string | null; cap: number | null; needs: (string | null)[] | null; before: (string | null)[] | null }; returns: string | null };
  fn_rulings_in_force: { args: {  }; returns: { id: string | null; number: string | null; key: string | null; version: number | null; covers: string | null; reach: string | null; refuses: boolean | null }[] };
  fn_run_may_act: { args: { run: string | null }; returns: { job: string | null; part: string | null; actor: string | null }[] };
  fn_run_over: { args: { run: string | null; outcome: string | null }; returns: { ended_as: string | null; became: string | null }[] };
  fn_screen: { args: { words: (string | null)[] | null; own: boolean | null }; returns: { reaches: boolean | null; ruling_at: string | null; rulings: (string | null)[] | null; terms: (number | null)[] | null }[] };
  fn_screen_form: { args: { words: string | null }; returns: string | null };
  job_open: { args: { actor: string | null; run: string | null; came_through: string | null; source: string | null; use: string | null; authority: string | null; company: string | null; deal: string | null; job_type: string | null; source_key: string | null; digest: string | null; said_at: Date | null; headline: string | null; words: string | null; output: string | null; done: string | null; measure: string | null; value_tier: string | null; due_at: Date | null; budget: string | null; assumptions: (string | null)[] | null }; returns: { answer: string | null; job: string | null }[] };
  job_transition: { args: { job: string | null; status: string | null; actor: string | null; waits_on: string | null; run: string | null }; returns: string | null };
  liveness_beat: { args: {  }; returns: void };
  memory_decide: { args: { proposal: string | null; accept: boolean | null; reason: string | null }; returns: number | null };
  memory_propose: { args: { run: string | null; request: string | null; kind: string | null; key: string | null; replaces: number | null; withdraws: boolean | null; headline: string | null; body: string | null; origin: string | null; evidence: number | null }; returns: string | null };
  memory_recall: { args: { run: string | null; wanted_kind: string | null; wanted_key: string | null; after: string | null }; returns: { kind: string | null; key: string | null; version: number | null; front: boolean | null; headline: string | null; body: string | null; origin: string | null; accepted_at: Date | null }[] };
  needs_sweep: { args: {  }; returns: { answer: string | null; job: string | null }[] };
  order_read: { args: { run: string | null }; returns: { place: number | null; name: string | null; words: string | null }[] };
  p33_probe: { args: { x: string | null; y?: string | null }; returns: number | null[] };
  part_transition: { args: { part: string | null; status: string | null; actor: string | null; run: string | null }; returns: string | null };
  ruling_write: { args: { key: string | null; base: number | null; covers: string | null; reach: string | null; refuses: boolean | null; withdraws: boolean | null; phrases: (string | null)[] | null; matches: (string | null)[] | null }; returns: number | null };
  rulings_read: { args: { run: string | null }; returns: { ruling_at: string | null; key: string | null; version: number | null; covers: string | null; refuses: boolean | null; marked: boolean | null }[] };
  run_claim: { args: { lane: string | null; life: string | null }; returns: { answer: string | null; run: string | null; job: string | null; part: string | null; agent: string | null }[] };
  run_end: { args: { run: string | null; outcome: string | null }; returns: string | null };
  run_renew: { args: { run: string | null }; returns: void };
  screen_decide: { args: { screening: string | null; allow: boolean | null; words: string | null }; returns: string | null };
  screen_report: { args: { run: string | null; answer: string | null; ruling_at: string | null; ruling: string | null; about: string | null; quote: string | null }; returns: string | null };
}

export interface Tables {
  agents: {
    id: string;
    slug: string;
    name: string;
    seat_role_id: string;
    home_department_id: string;
    status: string;
  };
  alerts: {
    id: string;
    event_id: string;
  };
  book_tools: {
    book_id: string;
    tool_id: string;
    seat_role_id: string;
  };
  books: {
    id: string;
    job_type_id: string;
    version: number;
    path: string;
    hash: string;
    signed_in: string;
  };
  channel_kinds: {
    slug: string;
  };
  channel_uses: {
    id: string;
    channel_id: string;
    company_id: string;
    serves: string;
    client_id: string | null;
    role: string;
    starts_at: Date;
    ends_at: Date | null;
  };
  channels: {
    id: string;
    platform: string;
    platform_ref: string;
    kind: string;
    country: string | null;
    holder_company_id: string | null;
    holder_party_id: string | null;
  };
  clients: {
    id: string;
    company_id: string;
    party_id: string;
    kind: string;
  };
  companies: {
    id: string;
    slug: string;
    name: string;
    kind: string;
    currency: string | null;
    jurisdiction: string | null;
  };
  company_legal_homes: {
    company_id: string;
    company_kind: string;
    starts_on: Date;
    legal_company_id: string | null;
    legal_kind: string;
  };
  contact_authorities: {
    id: string;
    contact_id: string;
    relationship_id: string;
    party_id: string;
    starts_at: Date;
    ends_at: Date | null;
  };
  contacts: {
    id: string;
    party_id: string;
    name: string | null;
    email: string | null;
    erased_at: Date | null;
  };
  deals: {
    id: string;
    company_id: string;
    client_id: string;
    job_type_id: string;
    output: string;
    done: string;
    measure: string;
    value_tier: string;
    due_at: Date | null;
    signed_at: Date;
    ends_at: Date | null;
  };
  departments: {
    id: string;
    slug: string;
    name: string;
  };
  desk_entries: {
    job_id: string;
    number: number;
    request_id: string;
    kind: string;
    part_id: string | null;
    run_id: string | null;
    from_part_id: string | null;
    actor_id: string;
    replaces: number | null;
    closes: boolean;
    headline: string;
    body: string | null;
    written_at: Date;
    stands_open: boolean | null;
    replaces_open: boolean | null;
  };
  desk_inputs: {
    job_id: string;
    spec: number;
    number: number;
    entry: number;
    place: string | null;
    why: string;
  };
  desk_reads: {
    id: string;
    job_id: string;
    part_id: string;
    run_id: string;
    what: string;
    desk_at: number;
    entries: number;
    characters: number;
    entry: number | null;
    section: string | null;
    budget: number | null;
    left_out: number | null;
    read_at: Date;
  };
  engines: {
    principal_id: string;
    life: string;
    looks: string;
    started_at: Date;
    looked_at: Date;
  };
  event_types: {
    slug: string;
  };
  events: {
    id: string;
    happened_at: Date;
    type: string;
    actor_id: string;
    company_id: string | null;
    client_id: string | null;
    payload: unknown;
    look_failed: string | null;
    job_id: string | null;
    part_id: string | null;
    own: boolean | null;
    run_id: string | null;
  };
  job_births: {
    job_id: string;
    company_id: string;
    client_id: string | null;
    own: boolean | null;
    came_through: string;
    giver_id: string;
    job_type_id: string;
    deal_id: string | null;
    turn: number | null;
    source_id: string | null;
    use_id: string | null;
    channel_id: string | null;
    authority_id: string | null;
    contact_id: string | null;
    party_id: string | null;
    source_key: string;
    digest: string | null;
    said_at: Date;
    born_at: Date;
  };
  job_type_part_needs: {
    job_type_id: string;
    place: number;
    needs_place: number;
  };
  job_type_parts: {
    job_type_id: string;
    place: number;
    kind: string;
    origin: string;
    rule: string | null;
    mandatory: boolean;
    lane: string;
    cap: number;
    seat_role_id: string | null;
    headline: string;
    body: string;
  };
  job_types: {
    id: string;
    slug: string;
    name_en: string;
    name_tr: string;
    owner_seat_role_id: string;
  };
  jobs: {
    id: string;
    company_id: string;
    client_id: string | null;
    own: boolean | null;
    job_type_id: string | null;
    book_id: string | null;
    came_through: string;
    giver_id: string;
    owner_id: string;
    value_tier: string;
    priority: number;
    due_at: Date | null;
    wake_at: Date | null;
    not_after: Date | null;
    status: string;
    waits_on: string | null;
    status_event_id: string | null;
  };
  liveness: {
    id: string;
    kind: string;
    login: string | null;
    observed_at: Date | null;
    observed: string | null;
    failure: string | null;
    readiness: string | null;
  };
  memory_decisions: {
    proposal_id: string;
    proposed_by: string;
    accepted: boolean;
    decided_by: string;
    reason: string | null;
    decided_at: Date;
    entry_id: string | null;
  };
  memory_entries: {
    proposal_id: string;
    accepted: boolean;
    company_id: string;
    client_id: string | null;
    scope_id: string | null;
    kind: string;
    key: string;
    base: number;
    version: number;
    before: number | null;
  };
  memory_kinds: {
    slug: string;
    about: string;
    front: boolean;
    store: string;
  };
  memory_proposals: {
    id: string;
    job_id: string;
    part_id: string;
    run_id: string;
    request_id: string;
    proposed_by: string;
    company_id: string;
    client_id: string | null;
    own: boolean | null;
    about: string | null;
    kind: string;
    front: boolean;
    key: string;
    base: number;
    replaces: number;
    withdraws: boolean;
    headline: string;
    body: string | null;
    origin: string;
    evidence: number;
    proposed_at: Date;
    scope_id: string | null;
  };
  memory_reads: {
    id: string;
    job_id: string;
    part_id: string;
    run_id: string;
    what: string;
    proposal_id: string | null;
    entries: number;
    characters: number;
    read_at: Date;
  };
  message_sources: {
    id: string;
    channel_id: string;
    name: string;
    party_id: string | null;
  };
  model_makers: {
    id: string;
    slug: string;
  };
  models: {
    id: string;
    maker_id: string;
    maker_ref: string;
    status: string;
    tier: number | null;
  };
  part_dependencies: {
    part_id: string;
    needs_id: string;
    job_id: string;
  };
  parties: {
    id: string;
    kind: string;
    name: string | null;
    erased_at: Date | null;
  };
  parts: {
    id: string;
    job_id: string;
    company_id: string;
    kind: string;
    origin: string;
    reason: string | null;
    rule: string | null;
    mandatory: boolean;
    lane: string;
    seat_role_id: string;
    agent_id: string | null;
    wake_at: Date | null;
    not_after: Date | null;
    status: string;
    status_event_id: string | null;
    attempts: number;
    cap: number;
  };
  platforms: {
    slug: string;
  };
  principals: {
    id: string;
    kind: string;
    login: string | null;
    sign_in: string | null;
    is_ceo: boolean;
    agent_id: string | null;
    contact_id: string | null;
  };
  realtime_messages: {
    id: string | null;
    payload: unknown | null;
    event: string | null;
    topic: string | null;
    private: boolean | null;
    extension: string | null;
  };
  relationship_kinds: {
    slug: string;
  };
  relationships: {
    id: string;
    company_id: string;
    party_id: string;
    kind: string;
    client_id: string | null;
    starts_at: Date;
    ends_at: Date | null;
  };
  ruling_terms: {
    ruling_id: string;
    number: number;
    phrase: string;
    match: string;
  };
  rulings: {
    id: string;
    number: string;
    key: string;
    base: number;
    version: number;
    before: number | null;
    withdraws: boolean;
    covers: string | null;
    reach: string | null;
    refuses: boolean | null;
    written_by: string;
    written_at: Date;
    signed_in: string;
  };
  run_attempts: {
    id: string;
    run_id: string;
    model_id: string;
    replaces_id: string | null;
    started_at: Date;
    ended_at: Date | null;
    outcome: string | null;
    failure: string | null;
    input_tokens: string | null;
    output_tokens: string | null;
    cache_read_tokens: string | null;
    cache_write_tokens: string | null;
    cost: string | null;
    currency: string | null;
  };
  runs: {
    id: string;
    job_id: string;
    part_id: string;
    number: number;
    agent_id: string | null;
    opened_by: string;
    life: string;
    claimed_at: Date;
    renewed_at: Date;
    renewed_look: string;
    ended_at: Date | null;
    outcome: string | null;
  };
  screening_answers: {
    screening_id: string;
    asked: string;
    allowed: boolean;
    words: string | null;
    decided_by: string;
    decided_at: Date;
  };
  screening_rulings: {
    screening_id: string;
    ruling_id: string;
    answer: string;
    named: boolean;
    term: number | null;
  };
  screenings: {
    id: string;
    number: string;
    answer: string;
    ruling_at: string;
    job_id: string;
    part_id: string;
    run_id: string;
    about: string | null;
    quote: string | null;
    screened_by: string;
    screened_at: Date;
  };
  seat_role_tools: {
    seat_role_id: string;
    seat_role_wall: string;
    tool_id: string;
    tool_reach: string;
  };
  seat_roles: {
    id: string;
    slug: string;
    name: string;
    does: string;
    wall: string;
  };
  tool_calls: {
    id: string;
    run_id: string;
    tool_id: string;
    started_at: Date;
    ended_at: Date | null;
    outcome: string | null;
    failure: string | null;
  };
  tools: {
    id: string;
    slug: string;
    reach: string;
  };
}

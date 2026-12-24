// List prices and what an agent's own responses cost at them (contract §3, §4.1). No price is ever guessed.
import { Refusal, readJson } from "./common.mjs";
import { exactSum, exactly } from "./exact.mjs";

const PRICED = ["input", "write5m", "write1h", "read", "output"];
const isPriceSet = (row) => PRICED.every((name) => Number.isFinite(row?.[name]));

/** A response's tokens by the kinds the price page names; `written` is both kinds of cache write. */
export function tokensOf({ usage }) {
  const written = usage.cache_creation_input_tokens ?? 0;
  const write1h = usage.cache_creation?.ephemeral_1h_input_tokens ?? 0;
  const input = usage.input_tokens ?? 0, read = usage.cache_read_input_tokens ?? 0;
  return {
    input, write5m: written - write1h, write1h, read, output: usage.output_tokens ?? 0,
    written, prompt: input + written + read,
  };
}

export class Prices {
  constructor(file) {
    try {
      this.page = readJson(file);
    } catch (error) {
      throw new Refusal("E_PRICE_UNKNOWN", `no model has a price: ${file} cannot be read (${error.message})`);
    }
  }

  rowOf(model) {
    const models = this.page.models ?? {};
    const row = Object.hasOwn(models, model) && !model.startsWith("_") ? models[model] : null;
    if (!isPriceSet(row) || (row.over && !(isPriceSet(row.over) && Number.isFinite(row.over.promptTokens)))) {
      throw new Refusal("E_PRICE_UNKNOWN", `${model} has no complete row in the prices file`);
    }
    return row;
  }

  /**
   * An agent's own cost, children apart, in exact micro-dollars: tokens times dollars per million. `cold` prices
   * what its first reads found cached by a sibling as if the run had written it itself: otherwise the run that
   * starts second looks cheaper than it is.
   */
  costOf(agent) {
    let before = 0;
    const costs = agent.responses.map((response) => {
      this.#requireBasis(response.usage);
      const row = this.rowOf(response.model), tokens = tokensOf(response);
      const price = row.over && tokens.prompt > row.over.promptTokens ? row.over : row;
      const foreign = Math.max(0, tokens.read - before);
      before = tokens.written + tokens.read;
      return {
        raw: exactSum(PRICED.map((name) => BigInt(tokens[name]) * exactly(price[name]))),
        more: BigInt(foreign) * (exactly(price.write5m) - exactly(price.read)),
      };
    });
    const raw = exactSum(costs.map((c) => c.raw)) + this.#searchFee(agent.searches);
    return { raw, cold: raw + exactSum(costs.map((c) => c.more)) };
  }

  #searchFee(searches) {
    if (!searches) return 0n;
    const fee = this.page.webSearchPer1000;
    if (!Number.isFinite(fee)) throw new Refusal("E_PRICE_UNKNOWN", "web search has no webSearchPer1000 in the prices file");
    return BigInt(searches * 1000) * exactly(fee);
  }

  #requireBasis(usage) {
    for (const [field, value] of Object.entries(this.page.basis ?? {})) {
      if (field.startsWith("_") || usage[field] == null || usage[field] === value) continue;
      throw new Refusal("E_PRICE_BASIS", `${field} is ${usage[field]}; the prices are for ${value}`);
    }
  }
}

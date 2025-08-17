# Sentio Processor Best Practices Guide (for LLMs)

This guide shows how to build Sentio processors for Sui contracts, with clear steps and examples. The main example is for the `steamm` contract, but the approach generalizes to any contract/package with generated types. By following this, you can:
- Import event/object types from `src/types`
- Bind to events and objects
- Log and emit event data to tables
- Write new processor code for any contract

---

## 1. Importing Event and Object Types

**Find the right types:**
- Types are auto-generated in `src/types/sui/<contract>.ts` for each contract/package.
- Import only what you need (events, objects, etc.).

**Example (steamm):**
```ts
import { events, pool as poolTypes, registry as registryTypes } from "./types/sui/steamm.js";
```
- `events` = event types
- `poolTypes` = pool-related types
- `registryTypes` = registry-related types

**Generalization:**
- For a new contract/package, replace `steamm` with your contract name in the import path.
- Use the generated type file to find the correct import names.

---

## 2. Processor Structure

- Use `.bind()` to attach to a contract's event stream.
- Use `.onEvent<EventName>` to handle specific events.
- Use async handlers for event processing.

**Example:**
```ts
events.bind()
  .onEventEvent(async (eventInstance, ctx) => {
    // handle event
  });
```

---

## 3. Logging and Emitting Events

- Use `ctx.eventLogger.emit(<table>, <data>)` to log event data.
- Always extract and format fields clearly.
- Use `distinctId` for user- or tx-specific events.

**Example:**
```ts
await ctx.eventLogger.emit('swap_result', {
  distinctId: swapData.user,
  user: swapData.user,
  pool_id: swapData.pool_id,
  amount_in: swapData.amount_in.toString(),
  // ... more fields ...
});
```

---

## 4. Finding and Using Types from `src/types`

- Each contract has a generated file: `src/types/sui/<contract>.ts`.
- Types are grouped (e.g., `pool`, `bank`, `events`).
- To find event/object fields:
  1. Open the relevant file.
  2. Search for the event/object type (e.g., `SwapResult`).
  3. Use the fields as shown in the type definition.

**Example:**
```ts
// To handle SwapResult events:
const swapData = eventData as poolTypes.SwapResult;
// Access fields: swapData.user, swapData.amount_in, etc.
```

---

## 5. Full Example: steamm Processor (Generalizable)

```ts
import { events, pool as poolTypes } from "./types/sui/steamm.js";

events.bind()
  .onEventEvent(async (eventInstance, ctx) => {
    const wrappedEventType = eventInstance.type_arguments[0];
    const eventData = eventInstance.data_decoded.event;

    switch (wrappedEventType) {
      case poolTypes.SwapResult.TYPE_QNAME:
        const swapData = eventData as poolTypes.SwapResult;
        await ctx.eventLogger.emit('swap_result', {
          distinctId: swapData.user,
          user: swapData.user,
          pool_id: swapData.pool_id,
          amount_in: swapData.amount_in.toString(),
          // ...
        });
        break;
      // Handle other event types similarly
    }
  });
```

**Generalization:**
- For a new contract, change the import path and type names to match the new package.
- Use the same pattern for extracting and emitting event data.

---

## 6. Object Processors: Why and How

**Why object processors?**
- Some on-chain data is stored in objects, not just events.
- Object processors let you extract and snapshot state from these objects (e.g., pools, banks).

**How to implement:**
- Use `SuiObjectTypeProcessor.bind` with the correct type descriptor.
- Use `.onObjectChange` or `.onTimeInterval` to process object state.
- Extract fields using helper functions if needed (see examples).

**Example (steamm, robust pattern):**
```ts
import { SuiObjectTypeProcessor } from "@sentio/sdk/sui";
import { TypeDescriptor } from "@typemove/move";
import { pool } from "./types/sui/steamm.js";
import { BigDecimal } from "@sentio/sdk";

SuiObjectTypeProcessor.bind({
  objectType: new TypeDescriptor(pool.Pool.TYPE_QNAME),
  startCheckpoint: 113110000n
})
.onTimeInterval(async (self, _, ctx) => {
  const fields = self.data_decoded;
  const balance_a = new BigDecimal(fields.balance_a?.intValue || 0n);
  // ... extract other fields ...
  ctx.eventLogger.emit("PoolSnapshot", {
    distinctId: "system",
    pool_id: fields.id?.id || "unknown",
    // ... more fields ...
  });
});
```

**Generalization:**
- For a new contract, import the correct object type from the generated types file.
- Use the same pattern to extract and emit object state.
- Use helper functions to safely access nested or optional fields.

---

## 7. Robust Handling of Object Change Payloads

**Always inspect the structure of `change` objects before accessing fields.**
- Log the `change` object: `console.log('Change object structure:', change);`
- The decoded data may be under `change.data_decoded`, `change.data`, or `change.fields` depending on SDK version and codegen.
- Use fallback logic to access the decoded data:

```ts
for (const change of changes) {
    console.log('Change object structure:', change);
    // Try to access decoded data robustly
    const decoded = change.data_decoded || change.data || change.fields;
    if (!decoded) {
        console.warn('No decoded data found for change:', change);
        continue;
    }
    // Now you can safely cast and use
    const account = decoded as bf_account.Account;
    // ...
}
```

**Consult the generated types file** for the object to confirm the expected structure and field names.

---

## 8. Troubleshooting: Imports, Types, and Diagnostics

**If you get import errors:**
- Double-check the import path and file extension (`.js` for runtime, `.ts` for types).
- Make sure the contract/package name matches the generated types file.
- If a type is missing, regenerate types or check the contract ABI.

**If you get runtime errors (e.g., missing fields, type mismatches):**
- Open the relevant `src/types/sui/<contract>.ts` file and verify the field names and types.
- Use `console.log` to inspect the raw event or object data structure.
- For objects, check if fields are nested (e.g., `fields.value`, `intValue`). Use helper functions to access them.
- If you see schema errors (e.g., type mismatch in emitted data), make sure your emitted field types match the schema (e.g., use `BigDecimal` for decimals, `toString()` for bigints).

**Files to reference for troubleshooting:**
- The generated types file for your contract/package: `src/types/sui/<contract>.ts`
- The processor file you are editing
- The Sentio SDK documentation for processor and object processor APIs

**Diagnostics steps:**
1. Log the full event/object data to understand its structure.
2. Compare your emitted data types to the schema.
3. Adjust field extraction and conversion as needed.
4. If stuck, re-read the generated types file and check for recent changes.

---

## 9. Tips for LLMs
- Always check the generated type file for field names and types.
- Use `.toString()` for BigInt/number fields if unsure.
- Use clear, flat objects for `emit`.
- Add new handlers by copying the pattern above and changing the type and fields.
- Use the contract's `DEFAULT_OPTIONS` or address as needed.
- For objects, use helper functions to access nested values robustly.
- **Always log and inspect unknown structures before assuming field names.**

---

**Reference this guide for any new processor. The steamm examples are concrete, but the approach is generalizable to any contract/package with generated types.**

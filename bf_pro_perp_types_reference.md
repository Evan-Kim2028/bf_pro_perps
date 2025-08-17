# Bluefin Pro Perps Types Reference

This document lists all relevant QTYPE names (TYPE_QNAME), interface names, and properties for events and objects in `bf_pro_perp.ts`. Use this as a reference to build processors for Bluefin Perps Pro.

---

## account

### Account (Object)
- **TYPE_QNAME:** `0xe74481697f432ddee8dd6f9bd13b9d0297a5b63d55f3db25c4d3b5d34dad85b7::account::Account`
- **Interface:** `account.Account`
- **Properties:**
  - `address: string`
  - `authorized: string[]`
  - `assets: account.DepositedAsset[]`
  - `cross_positions: account.Position[]`
  - `isolated_positions: account.Position[]`
  - `trading_fees: account.TradeFee`
  - `is_institution: boolean`
  - `fee_asset: string`

### DepositedAsset
- **TYPE_QNAME:** `...::account::DepositedAsset`
- **Interface:** `account.DepositedAsset`
- **Properties:**
  - `name: string`
  - `quantity: bigint`

### Position
- **TYPE_QNAME:** `...::account::Position`
- **Interface:** `account.Position`
- **Properties:**
  - `perpetual: string`
  - `size: bigint`
  - `average_entry_price: bigint`
  - `is_long: boolean`
  - `leverage: bigint`
  - `margin: bigint`
  - `is_isolated: boolean`
  - `funding: perpetual.FundingRate`
  - `pending_funding_payment: bigint`

### TradeFee
- **TYPE_QNAME:** `...::account::TradeFee`
- **Interface:** `account.TradeFee`
- **Properties:**
  - `maker: bigint`
  - `taker: bigint`
  - `applied: boolean`

---

## admin

### AdminCap (Object)
- **TYPE_QNAME:** `...::admin::AdminCap`
- **Interface:** `admin.AdminCap`
- **Properties:**
  - `id: UID`

---

## bank

### Asset (Object)
- **TYPE_QNAME:** `...::bank::Asset`
- **Interface:** `bank.Asset`
- **Properties:**
  - `symbol: string`
  - `type: string`
  - `decimals: number`
  - `weight: bigint`
  - `price: bigint`
  - `collateral: boolean`
  - `min_deposit: bigint`
  - `max_deposit: bigint`

### AssetBank (Object)
- **TYPE_QNAME:** `...::bank::AssetBank`
- **Interface:** `bank.AssetBank`
- **Properties:**
  - `id: UID`
  - `nonce: bigint`
  - `supported_assets: Table<string, bank.SupportedAsset>`
  - `deposits: Table<bigint, bank.Deposit>`

### Deposit
- **TYPE_QNAME:** `...::bank::Deposit`
- **Interface:** `bank.Deposit`
- **Properties:**
  - `id: UID`
  - `symbol: string`
  - `from: string`
  - `account: string`
  - `amount: bigint`

### SupportedAsset
- **TYPE_QNAME:** `...::bank::SupportedAsset`
- **Interface:** `bank.SupportedAsset`
- **Properties:**
  - `asset_details: bank.Asset`
  - `synced: boolean`

---

## bcs_handler

### Deposit (Event)
- **TYPE_QNAME:** `...::bcs_handler::Deposit`
- **Interface:** `bcs_handler.Deposit`
- **Properties:**
  - `id: string`
  - `asset: string`
  - `from: string`
  - `to: string`
  - `amount: bigint`
  - `nonce: bigint`
  - `tainted: boolean`

### OperatorUpdate (Event)
- **TYPE_QNAME:** `...::bcs_handler::OperatorUpdate`
- **Interface:** `bcs_handler.OperatorUpdate`
- **Properties:**
  - `operator_type: string`
  - `previous_operator: string`
  - `new_operator: string`

### Trade (Event)
- **TYPE_QNAME:** `...::bcs_handler::Trade`
- **Interface:** `bcs_handler.Trade`
- **Properties:**
  - `maker_order_signature: number[]`
  - `taker_order_signature: number[]`
  - `quantity: bigint`
  - `timestamp: bigint`

---

## coin

### COIN (Object)
- **TYPE_QNAME:** `...::coin::COIN`
- **Interface:** `coin.COIN`
- **Properties:**
  - `dummy_field: boolean`

---

## data_store

### EDSPerpetual (Object)
- **TYPE_QNAME:** `...::data_store::EDSPerpetual`
- **Interface:** `data_store.EDSPerpetual`
- **Properties:**
  - `perpetual: perpetual.Perpetual`
  - `synced: boolean`

### ExternalDataStore (Object)
- **TYPE_QNAME:** `...::data_store::ExternalDataStore`
- **Interface:** `data_store.ExternalDataStore`
- **Properties:**
  - `id: UID`
  - `version: bigint`
  - `internal_data_store: ID`
  - `perpetuals: Table<string, data_store.EDSPerpetual>`
  - `operators: Table<string, string>`
  - `asset_bank: bank.AssetBank`
  - `sequence_number: bigint`

### InternalDataStore (Object)
- **TYPE_QNAME:** `...::data_store::InternalDataStore`
- **Interface:** `data_store.InternalDataStore`
- **Properties:**
  - `id: UID`
  - `version: bigint`
  - `sequence_hash: number[]`
  - `accounts: Table<string, account.Account>`
  - `perpetuals: Table<string, perpetual.Perpetual>`
  - `hashes: Table<number[], bigint>`
  - `filled_orders: Table<number[], data_store.OrderFill>`
  - `supported_assets: Table<string, bank.Asset>`
  - `operators: Table<string, string>`
  - `liquidators: string[]`
  - `gas_fee: bigint`
  - `gas_pool: string`
  - `sequence_number: bigint`

### OrderFill
- **TYPE_QNAME:** `...::data_store::OrderFill`
- **Interface:** `data_store.OrderFill`
- **Properties:**
  - `quantity: bigint`
  - `timestamp: bigint`

---

## events (All are Events)

### ADLExecuted
- **TYPE_QNAME:** `...::events::ADLExecuted`
- **Interface:** `events.ADLExecuted`
- **Properties:**
  - `market: string`
  - `hash: number[]`
  - `maker_address: string`
  - `taker_address: string`
  - `maker_position: account.Position`
  - `taker_position: account.Position`
  - `maker_assets: account.DepositedAsset[]`
  - `taker_assets: account.DepositedAsset[]`
  - `quantity: bigint`
  - `bankruptcy_price: bigint`
  - `oracle_price: bigint`
  - `taker_side: string`
  - `sequence_hash: number[]`
  - `sequence_number: bigint`

### AccountTypeUpdatedEvent
- **TYPE_QNAME:** `...::events::AccountTypeUpdatedEvent`
- **Interface:** `events.AccountTypeUpdatedEvent`
- **Properties:**
  - `account: string`
  - `is_institution: boolean`
  - `sequence_number: bigint`

### AdminCapTransferred
- **TYPE_QNAME:** `...::events::AdminCapTransferred`
- **Interface:** `events.AdminCapTransferred`
- **Properties:**
  - `admin: string`

### AssetBankDeposit
- **TYPE_QNAME:** `...::events::AssetBankDeposit`
- **Interface:** `events.AssetBankDeposit`
- **Properties:**
  - `eds_id: ID`
  - `asset: string`
  - `from: string`
  - `to: string`
  - `amount: bigint`
  - `nonce: bigint`
  - `sequence_number: bigint`

### AssetSupported
- **TYPE_QNAME:** `...::events::AssetSupported`
- **Interface:** `events.AssetSupported`
- **Properties:**
  - `eds_id: ID`
  - `asset: bank.Asset`
  - `sequence_number: bigint`

### AssetSynced
- **TYPE_QNAME:** `...::events::AssetSynced`
- **Interface:** `events.AssetSynced`
- **Properties:**
  - `eds_id: ID`
  - `ids_id: ID`
  - `asset_symbol: string`
  - `sequence_number: bigint`

### BankruptLiquidatorAuthorizedEvent
- **TYPE_QNAME:** `...::events::BankruptLiquidatorAuthorizedEvent`
- **Interface:** `events.BankruptLiquidatorAuthorizedEvent`
- **Properties:**
  - `account: string`
  - `authorized: boolean`
  - `sequence_number: bigint`

### Deposit
- **TYPE_QNAME:** `...::events::Deposit`
- **Interface:** `events.Deposit`
- **Properties:**
  - `eds: ID`
  - `ids: ID`
  - `account: string`
  - `asset: string`
  - `amount: bigint`
  - `assets: account.DepositedAsset[]`
  - `sequence_hash: number[]`
  - `nonce: bigint`
  - `eds_sequence_number: bigint`
  - `ids_sequence_number: bigint`

### TradeExecuted
- **TYPE_QNAME:** `...::events::TradeExecuted`
- **Interface:** `events.TradeExecuted`
- **Properties:**
  - `market: string`
  - `maker: events.Trader`
  - `taker: events.Trader`
  - `fill_quantity: bigint`
  - `fill_price: bigint`
  - `taker_side: string`
  - `taker_gas_fee: bigint`
  - `sequence_hash: number[]`
  - `sequence_number: bigint`

### PerpetualSynced
- **TYPE_QNAME:** `...::events::PerpetualSynced`
- **Interface:** `events.PerpetualSynced`
- **Properties:**
  - `ids_id: ID`
  - `perpetual: perpetual.Perpetual`
  - `sequence_number: bigint`

### PerpetualUpdate
- **TYPE_QNAME:** `...::events::PerpetualUpdate`
- **Interface:** `events.PerpetualUpdate`
- **Properties:**
  - `eds_id: ID`
  - `perpetual: perpetual.Perpetual`
  - `sequence_number: bigint`

### Withdraw
- **TYPE_QNAME:** `...::events::Withdraw`
- **Interface:** `events.Withdraw`
- **Properties:**
  - `eds: ID`
  - `ids: ID`
  - `account: string`
  - `asset: string`
  - `amount: bigint`
  - `assets: account.DepositedAsset[]`
  - `sequence_hash: number[]`
  - `eds_sequence_number: bigint`
  - `ids_sequence_number: bigint`

---

## perpetual

### Perpetual (Object)
- **TYPE_QNAME:** `...::perpetual::Perpetual`
- **Interface:** `perpetual.Perpetual`
- **Properties:**
  - `id: string`
  - `symbol: string`
  - `imr: bigint`
  - `mmr: bigint`
  - `step_size: bigint`
  - `tick_size: bigint`
  - `min_trade_qty: bigint`
  - `max_trade_qty: bigint`
  - `min_trade_price: bigint`
  - `max_trade_price: bigint`
  - `max_notional_at_open: bigint[]`
  - `mtb_long: bigint`
  - `mtb_short: bigint`
  - `maker_fee: bigint`
  - `taker_fee: bigint`
  - `max_funding_rate: bigint`
  - `insurance_pool_ratio: bigint`
  - `insurance_pool: string`
  - `fee_pool: string`
  - `trading_status: boolean`
  - `trading_start_time: bigint`
  - `delist: boolean`
  - `delisting_price: bigint`
  - `isolated_only: boolean`
  - `base_asset_symbol: string`
  - `base_asset_name: string`
  - `base_asset_decimals: bigint`
  - `max_limit_order_quantity: bigint`
  - `max_market_order_quantity: bigint`
  - `default_leverage: bigint`
  - `oracle_price: bigint`
  - `funding: perpetual.FundingRate`

### FundingRate
- **TYPE_QNAME:** `...::perpetual::FundingRate`
- **Interface:** `perpetual.FundingRate`
- **Properties:**
  - `timestamp: bigint`
  - `rate: signed_number.Number`

---

## signed_number

### Number
- **TYPE_QNAME:** `...::signed_number::Number`
- **Interface:** `signed_number.Number`
- **Properties:**
  - `value: bigint`
  - `sign: boolean`

---

**Use this reference to look up QTYPE names and field names/types when writing processor code for Bluefin Perps Pro.**

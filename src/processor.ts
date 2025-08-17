import { SuiNetwork, SuiObjectTypeProcessor, TypedSuiMoveObject } from "@sentio/sdk/sui";
import {
  account as bf_account,
  admin as bf_admin,
  bank as bf_bank,
  bcs_handler as bf_bcs_handler,
  coin as bf_coin,
  data_store as bf_data_store,
  events as bf_events,
  perpetual as bf_perpetual
} from "./types/sui/bf_pro_perp.js";
import { PerpetualMarketMetadata } from "./schema/store.js";

const PACKAGE_ADDRESS = "0xe74481697f432ddee8dd6f9bd13b9d0297a5b63d55f3db25c4d3b5d34dad85b7";
const START_CHECKPOINT = 25000000n;

bf_events.bind({
  address: PACKAGE_ADDRESS,
  network: SuiNetwork.MAIN_NET,
  startCheckpoint: START_CHECKPOINT
})
.onEventADLExecuted(async (event, ctx) => {
  const decodedEvent = event.data_decoded;
  ctx.eventLogger.emit("ADLExecuted", {
    account: decodedEvent.maker_address || decodedEvent.taker_address,
    market_id: decodedEvent.market,
    position_id: decodedEvent.maker_position.perpetual,
    sequence_hash: decodedEvent.sequence_hash.toString(),
    sequence_number: decodedEvent.sequence_number.toString(),
    distinctId: decodedEvent.maker_address || decodedEvent.taker_address,
  });
})
.onEventAccountTypeUpdatedEvent(async (event, ctx) => {
    const decodedEvent = event.data_decoded;
    ctx.eventLogger.emit("AccountTypeUpdatedEvent", {
      account: decodedEvent.account,
      is_institution: decodedEvent.is_institution,
      sequence_number: decodedEvent.sequence_number.toString(),
      distinctId: decodedEvent.account,
    });
  })
.onEventAdminCapTransferred(async (event, ctx) => {
    const decodedEvent = event.data_decoded;
    ctx.eventLogger.emit("AdminCapTransferred", {
        admin: decodedEvent.admin,
        distinctId: decodedEvent.admin,
    });
})
.onEventAssetBankDeposit(async (event, ctx) => {
    const decodedEvent = event.data_decoded;
    ctx.eventLogger.emit("AssetBankDeposit", {
        asset: decodedEvent.asset,
        amount: decodedEvent.amount.toString(),
        distinctId: decodedEvent.from,
    });
})
.onEventDeposit(async (event, ctx) => {
    const decodedEvent = event.data_decoded;
    ctx.eventLogger.emit("BankDeposited", {
        pool_id: decodedEvent.ids,
        account: decodedEvent.account,
        amount: decodedEvent.amount.toString(),
        coin_type: decodedEvent.asset,
        distinctId: decodedEvent.account,
    });
})
.onEventWithdraw(async (event, ctx) => {
    const decodedEvent = event.data_decoded;
    ctx.eventLogger.emit("BankWithdrawed", {
        pool_id: decodedEvent.ids,
        account: decodedEvent.account,
        amount: decodedEvent.amount.toString(),
        coin_type: decodedEvent.asset,
        distinctId: decodedEvent.account,
    });
})
.onEventFundingRateUpdated(async (event, ctx) => {
    const decodedEvent = event.data_decoded;
    ctx.eventLogger.emit("FundingUpdatedEvent", {
        market_id: decodedEvent.market,
        funding_rate: decodedEvent.rate.value.toString(),
        sequence_number: decodedEvent.sequence_number.toString(),
        distinctId: decodedEvent.market,
    });
})
.onEventFundingRateApplied(async (event, ctx) => {
    const decodedEvent = event.data_decoded;
    ctx.eventLogger.emit("FundingRateApplied", {
        account: decodedEvent.account,
        market_id: decodedEvent.position.perpetual,
        funding_rate_value: decodedEvent.funding_rate.rate.value.toString(),
        funding_rate_sign: decodedEvent.funding_rate.rate.sign,
        funding_amount_value: decodedEvent.funding_amount.value.toString(),
        funding_amount_sign: decodedEvent.funding_amount.sign,
        sequence_number: decodedEvent.sequence_number.toString(),
        position_size: decodedEvent.position.size,
        distinctId: decodedEvent.account,
    });
})
.onEventLiquidationExecuted(async (event, ctx) => {
    const decodedEvent = event.data_decoded;
    ctx.eventLogger.emit("Liquidation", {
        account: decodedEvent.liquidatee_address,
        market_id: decodedEvent.market,
        liquidated_amount: decodedEvent.quantity.toString(),
        distinctId: decodedEvent.liquidatee_address,
    });
})
.onEventOraclePriceUpdate(async (event, ctx) => {
    const decodedEvent = event.data_decoded;
    for (let i = 0; i < decodedEvent.perpetuals.length; i++) {
        ctx.eventLogger.emit("MarkPriceUpdated", {
            market_id: decodedEvent.perpetuals[i],
            price: decodedEvent.prices[i].toString(),
            distinctId: decodedEvent.perpetuals[i],
        });
    }
})
.onEventPerpetualSynced(async (event, ctx) => {
    const decodedEvent = event.data_decoded;
    ctx.eventLogger.emit("PerpetualSynced", {
        market_id: decodedEvent.perpetual.symbol,
        object_id: decodedEvent.perpetual.id,
        imr: decodedEvent.perpetual.imr.toString(),
        mmr: decodedEvent.perpetual.mmr.toString(),
        sequence_number: decodedEvent.sequence_number.toString(),
        distinctId: decodedEvent.perpetual.symbol,
    });
    await ctx.store.upsert(new PerpetualMarketMetadata({
        id: decodedEvent.perpetual.id,
        symbol: decodedEvent.perpetual.symbol,
        imr: decodedEvent.perpetual.imr,
        mmr: decodedEvent.perpetual.mmr,
        sequence_number: decodedEvent.sequence_number,
    }));
})
.onEventPerpetualUpdate(async (event, ctx) => {
    const decodedEvent = event.data_decoded;
    ctx.eventLogger.emit("PerpetualUpdated", {
        market_id: decodedEvent.perpetual.symbol,
        object_id: decodedEvent.perpetual.id,
        imr: decodedEvent.perpetual.imr.toString(),
        mmr: decodedEvent.perpetual.mmr.toString(),
        sequence_number: decodedEvent.sequence_number.toString(),
        distinctId: decodedEvent.perpetual.symbol,
    });
    await ctx.store.upsert(new PerpetualMarketMetadata({
        id: decodedEvent.perpetual.id,
        symbol: decodedEvent.perpetual.symbol,
        imr: decodedEvent.perpetual.imr,
        mmr: decodedEvent.perpetual.mmr,
        sequence_number: decodedEvent.sequence_number,
    }));
})
.onEventTradeExecuted(async (event, ctx) => {
    const decodedEvent = event.data_decoded;
    const perpetualMetadata = await ctx.store.get(PerpetualMarketMetadata, decodedEvent.market);

    ctx.eventLogger.emit("TradeExecuted", {
        market_id: decodedEvent.market,
        maker: decodedEvent.maker.address,
        taker: decodedEvent.taker.address,
        is_long: decodedEvent.taker_side,
        quantity: decodedEvent.fill_quantity.toString(),
        price: decodedEvent.fill_price.toString(),
        trade_fee: decodedEvent.taker_gas_fee.toString(),
        imr: perpetualMetadata?.imr.toString() || "NA",
        mmr: perpetualMetadata?.mmr.toString() || "NA",
        distinctId: decodedEvent.maker.address + "-" + decodedEvent.taker.address,
    });
})
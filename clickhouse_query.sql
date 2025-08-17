WITH daily_trade_summary AS (
    SELECT
        toDateTime(toStartOfDay(timestamp)) AS trade_date,
        market_id,
        -- Corrected daily volume (USD), dividing by 2
        SUM(toFloat64(quantity) / 1e9 * toFloat64(price) / 1e9) / 2 AS daily_volume_usd_adjusted,
        -- Corrected daily quantity (token), dividing by 2
        SUM(toFloat64(quantity) / 1e9) / 2 AS daily_quantity_token_adjusted,
        uniq(arrayJoin([maker, taker])) AS daily_active_users,
        AVG(toFloat64(price) / 1e9) AS average_daily_price
    FROM
        TradeExecuted
    GROUP BY
        trade_date,
        market_id
),
daily_funding_rates AS (
    SELECT
        toDateTime(toStartOfDay(timestamp)) AS rate_date,
        market_id,
        AVG(toFloat64(funding_rate) / 1e9) AS avg_daily_funding_rate
    FROM
        FundingUpdatedEvent
    GROUP BY
        rate_date,
        market_id
),
-- Step 1: Find the latest funding event timestamp for each day and market
latest_funding_timestamps AS (
    SELECT
        toDateTime(toStartOfDay(timestamp)) AS oi_date,
        market_id AS oi_market_id, -- Explicitly alias market_id to avoid ambiguity
        MAX(timestamp) AS max_eod_timestamp
    FROM
        FundingRateApplied
    GROUP BY
        oi_date,
        oi_market_id -- Group by the new alias
),
-- Step 2: Sum the 'position_size' for all positions at that latest timestamp
eod_open_interest AS (
    SELECT
        lts.oi_date,
        lts.oi_market_id, -- Use the unique alias
        -- Sum the actual position_size for all long positions at the latest daily timestamp.
        -- Assumes position_size needs to be scaled by 1e9. Please verify this scaling.
        SUM(toFloat64(fra.position_size) / 1e9) AS eod_open_interest_native
    FROM
        FundingRateApplied AS fra
    INNER JOIN
        latest_funding_timestamps AS lts
    ON
        fra.market_id = lts.oi_market_id AND fra.timestamp = lts.max_eod_timestamp -- Join on the unique alias
    WHERE
        -- A position is considered 'long' if the signs for funding amount and rate differ.
        fra.funding_rate_sign != fra.funding_amount_sign
    GROUP BY
        lts.oi_date,
        lts.oi_market_id -- Group by the unique alias
)
SELECT
    td.trade_date,
    td.market_id,
    td.daily_volume_usd_adjusted,
    td.daily_quantity_token_adjusted,
    td.daily_active_users,
    td.average_daily_price,
    fr.avg_daily_funding_rate,
    oi.eod_open_interest_native,
    oi.eod_open_interest_native * td.average_daily_price AS open_interest_usd_adjusted
FROM
    daily_trade_summary AS td
LEFT JOIN daily_funding_rates AS fr
    ON td.trade_date = fr.rate_date AND td.market_id = fr.market_id
LEFT JOIN eod_open_interest AS oi
    ON td.trade_date = oi.oi_date AND td.market_id = oi.oi_market_id -- Join on the unique alias
ORDER BY
    td.trade_date DESC,
    td.market_id ASC;
### Make Processor Steps for AI

1. Add your contract - `yarn sentio add --chain sui_mainnet 0xe74481697f432ddee8dd6f9bd13b9d0297a5b63d55f3db25c4d3b5d34dad85b7 --name bf_pro_perp`

2. Generate the types with `yarn sentio build` if types folder is empty


3. The `TYPE_QNAME` variables in the types/sui folder have all the on-chain data for objects as well as events. Use this to determine what the structure for each processor table should be. I want to index all of the type_qname objects/events that have fields/values that can be turned into sentio processor tables. 

4. Sentio docs can be found on github here. Need to manually index them cursor doesnt appear to be able to index successfully at this time. 

https://github.com/sentioxyz/docs/blob/v1.0.1/docs/Collect%20Data/multi-chain/sui.md


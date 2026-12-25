import { algebraBank } from "./algebra";
import { geometryBank } from "../geometry/bank";
export { BANK_VERSION } from "./algebra";
import { statisticsBank } from "../statistics/bank";
export const questionBank = [...algebraBank, ...geometryBank, ...statisticsBank];

import { algebraBank } from "./algebra";
import { geometryBank } from "../geometry/bank";
export { BANK_VERSION } from "./algebra";
export const questionBank = [...algebraBank, ...geometryBank];

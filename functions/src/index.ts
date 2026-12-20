import { initializeApp } from "firebase-admin/app";
import { setGlobalOptions } from "firebase-functions/v2";

initializeApp();
setGlobalOptions({ region: "asia-southeast2", maxInstances: 10 });

export {
  activateStudent,
  createAccount,
  createStudentInvites,
  resetStudentPassword,
  setAccountActive,
} from "./accounts.js";

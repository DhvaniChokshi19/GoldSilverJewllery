import express from "express";
import {
  getRates,
  updateRates,
  fetchLiveRates,
  syncLiveRates,
} from "../Controller/RateController.js";

const rateRouter = express.Router();

rateRouter.get("/get", getRates);
rateRouter.get("/fetch-live", fetchLiveRates);
rateRouter.post("/sync-live", syncLiveRates);
rateRouter.post("/update", updateRates);

export default rateRouter;

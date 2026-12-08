import {Router} from "express";
import {list,getOne,create,update,remove,apply,applications,book,bookings,withdrawApplication} from "../controllers/listingController.js";
import {requireAuth,optionalAuth} from "../middleware/auth.js";
const r=Router();
r.get("/mine/applications",requireAuth,applications);r.patch("/applications/:id/withdraw",requireAuth,withdrawApplication);r.get("/mine/bookings",requireAuth,bookings);
r.get("/:type",optionalAuth,list);r.get("/item/:id",getOne);
r.post("/",requireAuth,create);r.patch("/:id",requireAuth,update);r.delete("/:id",requireAuth,remove);
r.post("/:id/apply",requireAuth,apply);r.post("/:id/book",requireAuth,book);export default r;
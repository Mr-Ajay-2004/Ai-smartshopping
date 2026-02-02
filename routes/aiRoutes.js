const router = require("express").Router();
const { getSize } = require("../controllers/aiController");

router.post("/size", getSize);

module.exports = router;

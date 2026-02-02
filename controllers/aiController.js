const { calculateSize } = require("../utils/sizeCalculator");

exports.getSize = (req, res) => {
  const { height, weight } = req.body;
  const size = calculateSize(height, weight);
  res.json({ recommendedSize: size });
};

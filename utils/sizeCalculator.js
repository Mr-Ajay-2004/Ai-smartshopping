exports.calculateSize = (height, weight) => {
  if (height < 165 && weight < 60) return "S";
  if (height < 175 && weight < 70) return "M";
  if (height < 185 && weight < 85) return "L";
  return "XL";
};

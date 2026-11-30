module.exports = function handler(_req, res) {
  res.statusCode = 200;
  res.setHeader("content-type", "text/plain; charset=utf-8");
  res.end(`js function ok node=${process.version}`);
};

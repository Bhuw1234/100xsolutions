exports.handler = async function(req, res) {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    message: '100xSolutions API is running'
  });
};

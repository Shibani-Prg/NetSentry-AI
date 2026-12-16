
const { getNetworkSources } = require("../services/networkSources.service");

async function listNetworkSources(req, res, next) {
  try {
    const userId = req.user.userId;
    const sources = await getNetworkSources(userId);

    res.status(200).json({
      success: true,
      count: sources.length,
      sources,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = { listNetworkSources };

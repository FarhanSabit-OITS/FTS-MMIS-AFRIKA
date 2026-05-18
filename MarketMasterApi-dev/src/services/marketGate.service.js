const gateRepository = require("../repositories/marketGate.repository");

module.exports = {
  createGate: (data, createdById) => gateRepository.create(data, createdById),
  getGates: (filters) => gateRepository.findMany(filters),
  getGateById: (id) => gateRepository.findById(id),
  getGatesByMarketId: (marketId) => gateRepository.findByMarketId(marketId),
  updateGate: (id, data) => gateRepository.update(id, data),
  deleteGate: (id) => gateRepository.remove(id),
};

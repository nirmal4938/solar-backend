const runtimeState = new Map();

export const getInverterState = (inverterId) => {
  if (!runtimeState.has(inverterId)) {
    runtimeState.set(inverterId, {
      currentFault: null,
      faultStart: null,
      faultDuration: 0,
      cooldownUntil: null
    });
  }
  return runtimeState.get(inverterId);
};

export const setInverterState = (inverterId, state) => {
  runtimeState.set(inverterId, state);
};
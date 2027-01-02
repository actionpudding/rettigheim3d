let draft92 = null;
let testMode1015 = false;
let testConfig1016 = null;
const tc1016 = () => campaign.test1016 || null;
const minutes1055 = () => Balance.minutes[players.length] || 30;
const elapsedMinutes1065a = (r = round) => r * minutes1055() + Number(tc1016()?.offsetMinutes1065a || 0);
const maxRounds1055 = () =>
  Math.ceil((Balance.duration - Number(tc1016()?.offsetMinutes1065a || 0)) / minutes1055());
const worldRound1055 = () =>
  tc1016()?.freeze ? Number(tc1016().start) || 0 : elapsedMinutes1065a() / 30;
const clockRound1016 = () => (tc1016()?.freeze ? tc1016().start : Math.min(36, worldRound1055()));
function setTestStart1065a() {
  round = 0;
  if (testMode1015 && testConfig1016) {
    const start = Math.max(0, Number(testConfig1016.start) || 0) * 30;
    round = Math.floor(start / minutes1055());
    campaign.test1016 = {
      ...testConfig1016,
      startRound1065a: round,
      offsetMinutes1065a: start - round * minutes1055(),
    };
  } else delete campaign.test1016;
}
function clockLabel1065a(r = round) {
  const m =
    (360 +
      Math.min(
        1080,
        Math.max(0, tc1016()?.freeze ? Number(tc1016().start) * 30 : elapsedMinutes1065a(r)),
      )) %
    1440;
  return String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(Math.floor(m % 60)).padStart(2, "0");
}
const activity1055 = () => {
  let r = worldRound1055();
  return r >= 34 ? 2 : r >= 32 ? 1.75 : r >= 24 ? 1.5 : r >= 12 ? 1.25 : 1;
};

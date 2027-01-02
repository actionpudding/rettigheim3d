try {
  if (!rtgStorage().getItem("rettigheim3d-v107a-migrated")) {
    for (const key of [
      "view",
      "map",
      "audio1057",
      "audio947j",
      "rettigheim-atmo1050",
      "rettigheim-editor-v1029",
      "rettigheim-game-v1029",
      "rettigheim-large991",
      "voice1057",
      "voice947f",
    ]) {
      const old =
        rtgStorage().getItem("rettigheim3d-v107-" + key) ??
        rtgStorage().getItem("rettigheim3d-v106-" + key) ??
        rtgStorage().getItem("rettigheim3d-v105-" + key) ??
        rtgStorage().getItem("rettigheim3d-v104-" + key) ??
        rtgStorage().getItem("rettigheim3d-v100-" + key) ??
        rtgStorage().getItem("rettigheim3d-v008-" + key) ??
        rtgStorage().getItem("rettigheim3d-0100-" + key) ??
        rtgStorage().getItem("rettigheim3d-v007-" + key) ??
        rtgStorage().getItem("rettigheim3d-v006-" + key) ??
        rtgStorage().getItem("rettigheim3d-v005-" + key) ??
        rtgStorage().getItem("rettigheim3d-v004-" + key);
      if (old !== null && rtgStorage().getItem("rettigheim3d-v107a-" + key) === null)
        rtgStorage().setItem("rettigheim3d-v107a-" + key, old);
    }
    rtgStorage().setItem("rettigheim3d-v107a-migrated", "1");
  }
} catch (e) {}

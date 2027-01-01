(() => {
  const panel = $("mobilePanel96");
  const old = render;
  render = function () {
    old();
    const fighting = phase === "fight" && !!zombies[combat] && zombies[combat].hp > 0;
    const was = panel.classList.contains("combat929");
    panel.classList.toggle("combat929", fighting);
    if (fighting) panel.hidden = false;
    else if (was) panel.hidden = true;
  };
})();

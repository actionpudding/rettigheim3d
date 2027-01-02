(() => {
  const old = render;
  render = function () {
    old();
    const slots = $("characterCard").querySelector(".slots62");
    if (slots) slots.classList.toggle("many942", slots.children.length > 8);
  };
})();

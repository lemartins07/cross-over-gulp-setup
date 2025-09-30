// Exemplo moderno: const, arrow function, optional chaining, Promise
const btn = document.getElementById("btn");

btn.addEventListener("click", async () => {
  console.log("Botão clicado!");

  // recurso moderno: Promise + async/await
  const data = await new Promise(resolve =>
    setTimeout(() => resolve({ msg: "Rodou com sucesso!" }), 1000)
  );

  alert(data?.msg); // optional chaining
});


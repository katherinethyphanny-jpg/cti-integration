export function useUsuario() {
  let usuario = null;

  try {
    usuario = JSON.parse(localStorage.getItem("usuario") || "null");
  } catch {
    usuario = null;
  }

  const ehAdmin = String(usuario?.perfil || "").toUpperCase().includes("ADMIN");

  function sair() {
    localStorage.removeItem("token");
    localStorage.removeItem("usuario");
    window.location.href = "/login";
  }

  return { usuario, ehAdmin, sair };
}
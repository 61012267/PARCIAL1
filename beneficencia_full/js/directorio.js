const buscarMiembros = () => {
    const input = document.getElementById('buscar');
    const miembros = document.querySelectorAll('#miembros li');
  
    miembros.forEach((miembro) => {
      const textoMiembro = miembro.textContent.toLowerCase();
      const textoBuscar = input.value.trim().toLowerCase();
  
      if (textoMiembro.includes(textoBuscar)) {
        miembro.style.display = 'block';
      } else {
        miembro.style.display = 'none';
      }
    });
  };
  document.getElementById('buscar').addEventListener('input', buscarMiembros);

    AOS.init({ duration: 1000, once: true });
    window.addEventListener('scroll', () => {
      const nav = document.querySelector('.navbar');
      if (window.scrollY > 80) nav.classList.add('scrolled');
      else nav.classList.remove('scrolled');
    });
 
  

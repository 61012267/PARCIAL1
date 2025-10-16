// main.js - behaviors for the site
document.addEventListener('DOMContentLoaded', ()=>{
  // intro overlay
  const intro = document.getElementById('intro');
  const enterBtn = document.getElementById('enterBtn');
  enterBtn.addEventListener('click', ()=>{
    intro.style.transition = 'opacity 400ms';
    intro.style.opacity = 0;
    setTimeout(()=> intro.remove(), 450);
  });

  // contact form demo
  const contactForm = document.getElementById('contactForm');
  if(contactForm){
    contactForm.addEventListener('submit', (e)=>{
      e.preventDefault();
      alert('Gracias por contactarnos. Responderemos pronto.');
      contactForm.reset();
    });
  }
});
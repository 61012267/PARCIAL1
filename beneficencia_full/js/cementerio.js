// cementerio.js - full-featured nichos selector, purchase, PDF receipt, localStorage persistence
document.addEventListener('DOMContentLoaded', ()=>{
  const planGrid = document.getElementById('planGrid');
  const rowsInput = document.getElementById('rows');
  const colsInput = document.getElementById('cols');
  const generateBtn = document.getElementById('generate');
  const randomBtn = document.getElementById('randomOccupy');
  const priceEl = document.getElementById('price');
  const countEl = document.getElementById('count');
  const totalEl = document.getElementById('total');
  const comprarBtn = document.getElementById('comprar');
  const modalEl = document.getElementById('modal');
  const buyCount = document.getElementById('buyCount');
  const buyTotal = document.getElementById('buyTotal');
  const purchaseForm = document.getElementById('purchaseForm');
  const purchaseMsg = document.getElementById('purchaseMsg');
  const searchCode = document.getElementById('searchCode');
  const searchBtn = document.getElementById('searchBtn');
  const infoBox = document.getElementById('infoBox');
  const priceValue = 1200;

  priceEl.textContent = "S/ " + priceValue;

  let seats = []; // state array
  const STORAGE_KEY = 'san_esperanza_nichos';

  function loadState(){
    try{
      const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      return data;
    }catch(e){ return []; }
  }
  function saveState(arr){
    localStorage.setItem(STORAGE_KEY, JSON.stringify(arr));
  }

  // render grid with optional persisted occupied set
  function renderGrid(r,c){
    const persisted = loadState();
    seats = [];
    planGrid.innerHTML = "";
    planGrid.style.gridTemplateColumns = `repeat(${c}, auto)`;
    for(let i=0;i<r;i++){
      for(let j=0;j<c;j++){
        const id = `R${i+1}C${j+1}`;
        // find if occupied in persisted
        const isOccupied = persisted.includes(id);
        const seat = {id, r:i+1, c:j+1, status: isOccupied ? 'occupied' : 'free'};
        seats.push(seat);
        const el = document.createElement('div');
        el.className = 'seat ' + (seat.status==='occupied' ? 'occupied' : 'available');
        el.dataset.id = id;
        el.title = `Fila ${i+1} - Nicho ${j+1} (${id})`;
        el.textContent = `${i+1}-${j+1}`;
        el.addEventListener('click', ()=> onSeatClick(id, el));
        planGrid.appendChild(el);
      }
    }
    updateSummary();
  }

  function onSeatClick(id, el){
    const seat = seats.find(s=>s.id===id);
    if(!seat) return;
    if(seat.status === 'occupied') return;
    if(seat.status === 'free'){
      seat.status = 'selected';
      el.classList.remove('available'); el.classList.add('selected');
    } else if(seat.status === 'selected'){
      seat.status = 'free';
      el.classList.remove('selected'); el.classList.add('available');
    }
    updateSummary();
  }

  function updateSummary(){
    const selected = seats.filter(s=>s.status==='selected');
    countEl.textContent = selected.length;
    totalEl.textContent = "S/ " + (selected.length * priceValue);
  }

  generateBtn.addEventListener('click', ()=>{
    const r = parseInt(rowsInput.value) || 6;
    const c = parseInt(colsInput.value) || 12;
    renderGrid(r,c);
  });

  randomBtn.addEventListener('click', ()=>{
    // randomize occupied seats but keep persisted ones occupied
    const persisted = loadState();
    seats.forEach(s=>{
      if(persisted.includes(s.id)) s.status='occupied';
      else s.status = Math.random() < 0.12 ? 'occupied' : 'free';
    });
    // update DOM
    Array.from(planGrid.children).forEach(ch=>{
      const s = seats.find(x=>x.id===ch.dataset.id);
      ch.className = 'seat ' + (s.status==='occupied' ? 'occupied' : (s.status==='selected' ? 'selected' : 'available'));
    });
    updateSummary();
  });

  comprarBtn.addEventListener('click', ()=>{
    const selected = seats.filter(s=>s.status==='selected');
    if(selected.length===0){ alert('Seleccione al menos un nicho'); return; }
    buyCount.textContent = selected.length;
    buyTotal.textContent = "S/ " + (selected.length * priceValue);
    const bsModal = new bootstrap.Modal(modalEl); bsModal.show();
  });

  // search by code
  searchBtn.addEventListener('click', ()=>{
    const code = (searchCode.value||'').trim().toUpperCase();
    const seat = seats.find(s=>s.id===code);
    if(!seat){ infoBox.textContent = 'No encontrado.'; return; }
    infoBox.textContent = `Nicho ${seat.id} - Estado: ${seat.status}`;
    // highlight
    Array.from(planGrid.children).forEach(ch=> ch.style.boxShadow = '');
    const el = document.querySelector(`[data-id="${code}"]`);
    if(el) el.style.boxShadow = '0 0 0 4px rgba(255,182,128,0.25)';
  });

  // finalize purchase and generate PDF receipt
  purchaseForm.addEventListener('submit', async (e)=>{
    e.preventDefault();
    const form = new FormData(purchaseForm);
    const buyer = form.get('buyer');
    const doc = form.get('doc');
    const email = form.get('email');
    const phone = form.get('phone');

    const selected = seats.filter(s=>s.status==='selected');
    if(selected.length===0){ purchaseMsg.innerHTML = '<div class="text-danger">No hay nichos seleccionados.</div>'; return; }

    // mark as occupied and persist
    const persisted = loadState();
    selected.forEach(s=>{
      s.status='occupied';
      persisted.push(s.id);
      const el = document.querySelector(`[data-id="${s.id}"]`);
      if(el) el.className = 'seat occupied';
    });
    saveState([...new Set(persisted)]);

    purchaseMsg.innerHTML = '<div class="text-success">Compra registrada. Generando comprobante...</div>';

    // generate PDF receipt using jsPDF
    try{
      const { jsPDF } = window.jspdf;
      const docx = new jsPDF({unit:'pt', format:'a4'});
      docx.setFontSize(18); docx.text('Comprobante de Compra - Beneficencia San Esperanza', 40, 60);
      docx.setFontSize(12); docx.text(`Nombre: ${buyer}`, 40, 90);
      docx.text(`Documento: ${doc}`, 40, 110);
      docx.text(`Correo: ${email}`, 40, 130);
      docx.text(`Teléfono: ${phone}`, 40, 150);
      docx.text(`Fecha: ${new Date().toLocaleString()}`, 40, 170);
      docx.text(`Nichos comprados: ${selected.map(s=>s.id).join(', ')}`, 40, 200);
      docx.text(`Total: S/ ${selected.length * priceValue}`, 40, 220);
      docx.setFontSize(10); docx.text('Gracias por su apoyo. Este comprobante sirve como constancia de compra.', 40, 260);
      // save with timestamp
      const fileName = `comprobante_${Date.now()}.pdf`;
      docx.save(fileName);
      purchaseMsg.innerHTML += '<div class="text-success mt-2">Comprobante descargado.</div>';
      // close modal after short delay
      setTimeout(()=>{
        const bsModal = bootstrap.Modal.getInstance(modalEl); bsModal.hide();
        purchaseForm.reset(); purchaseMsg.innerHTML='';
        updateSummary();
      },1200);
    }catch(err){
      purchaseMsg.innerHTML = '<div class="text-danger">Error generando comprobante.</div>';
      console.error(err);
    }
  });

  // initial render
  renderGrid(parseInt(rowsInput.value), parseInt(colsInput.value));
});

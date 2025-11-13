const map = L.map('map', { zoomControl: false }).setView([52.2297, 21.0122], 13);
L.tileLayer(
  'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
  {
    maxZoom: 19,
    attribution: 'Tiles © Esri — Source: Esri, Maxar, Earthstar Geographics'
  }
).addTo(map);

let currentMarker = null;
let notificationPermissionRequested = false;

function showNotification(message) {
  if (!('Notification' in window)) {
    alert(message);
    return;
  }

  if (Notification.permission === 'granted') {
    try { new Notification(message); } catch (e) { alert(message); }
    return;
  }

  if (Notification.permission === 'default' && !notificationPermissionRequested) {
    notificationPermissionRequested = true;
    Notification.requestPermission().then(permission => {
      if (permission === 'granted') {
        try { new Notification(message); } catch (e) {  }
      } else {
        alert(message);
      }
    }).catch(() => alert(message));
    return;
  }

  alert(message);
}

document.getElementById('locBtn').addEventListener('click', () => {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(pos => {
      const { latitude, longitude } = pos.coords;
      if (currentMarker) {
        map.removeLayer(currentMarker);
      }
      currentMarker = L.marker([latitude, longitude]).addTo(map)
        .bindPopup(`Twoja lokalizacja:<br>${latitude.toFixed(4)}, ${longitude.toFixed(4)}`)
        .openPopup();
      map.setView([latitude, longitude], 14);
      showNotification("Lokalizacja znaleziona!");
    });
  }
});

document.getElementById('saveBtn').addEventListener('click', async () => {
  const mapElement = document.getElementById('map');

  const zoomEls = Array.from(mapElement.querySelectorAll('.leaflet-control-zoom'));
  const prevDisplay = zoomEls.map(el => el.style.display || '');
  zoomEls.forEach(el => el.style.display = 'none');

  let markerWasRemoved = false;
  if (currentMarker) {
    try {
      map.removeLayer(currentMarker);
      markerWasRemoved = true;
    } catch (e) {
    }
  }

  const canvas = await html2canvas(mapElement, { useCORS: true, logging: false, scale: 1 });
  const size = 400;
  const squareCanvas = document.createElement('canvas');
  squareCanvas.width = size;
  squareCanvas.height = size;
  const ctx = squareCanvas.getContext('2d');
  const minSide = Math.min(canvas.width, canvas.height);
  const sx = (canvas.width - minSide) / 2;
  const sy = (canvas.height - minSide) / 2;
  ctx.drawImage(canvas, sx, sy, minSide, minSide, 0, 0, size, size);
  const imgData = squareCanvas.toDataURL();
  createOriginal(imgData);
  createMixed(imgData);
  createTarget();

  zoomEls.forEach((el, i) => el.style.display = prevDisplay[i] || '');

  if (markerWasRemoved && currentMarker) {
    currentMarker.addTo(map);
    try { currentMarker.openPopup(); } catch (e) {}
  }
});

function createOriginal(img) {
  const board = document.getElementById('originalBoard');
  board.innerHTML = '';
  const canvas = document.createElement('canvas');
  canvas.width = 400;
  canvas.height = 400;
  canvas.id = 'originalCanvas';
  const ctx = canvas.getContext('2d');

  const image = new Image();
  image.onload = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
  };
  image.src = img;

  board.appendChild(canvas);
}

function createMixed(img) {
  const board = document.getElementById('mixedBoard');
  board.innerHTML = '';
  const pieces = [];
  for (let y = 0; y < 4; y++) {
    for (let x = 0; x < 4; x++) {
      pieces.push({ x, y });
    }
  }
  const shuffled = pieces.sort(() => Math.random() - 0.5);
  shuffled.forEach((p, i) => {
    const piece = document.createElement('div');
    piece.classList.add('piece');
    piece.style.backgroundImage = `url(${img})`;
    piece.style.backgroundPosition = `-${p.x * 100}px -${p.y * 100}px`;
    piece.draggable = true;
    piece.dataset.correctX = p.x;
    piece.dataset.correctY = p.y;
    piece.dataset.index = i;
    board.appendChild(piece);
  });
  enableDragAndDrop();
}

function createTarget() {
  const board = document.getElementById('targetBoard');
  board.innerHTML = '';
  for (let i = 0; i < 16; i++) {
    const cell = document.createElement('div');
    cell.classList.add('cell');
    board.appendChild(cell);
  }
}

function enableDragAndDrop() {
  const pieces = document.querySelectorAll('#mixedBoard .piece');
  const targetBoard = document.getElementById('targetBoard');
  let draggedPiece = null;
  
  pieces.forEach(piece => {
    piece.addEventListener('dragstart', (e) => {
      draggedPiece = piece;
      e.dataTransfer.setData('text/plain', piece.dataset.index);
      piece.classList.add('dragging');
    });

    piece.addEventListener('dragend', (e) => {
      piece.classList.remove('dragging');
      draggedPiece = null;
    });
  });

  targetBoard.addEventListener('mousedown', (e) => {
    const piece = e.target.closest('.piece');
    if (piece) {
      piece.draggable = true;
    }
  });

  targetBoard.addEventListener('dragstart', (e) => {
    const piece = e.target.closest('.piece');
    if (piece) {
      draggedPiece = piece;
      e.dataTransfer.setData('text/plain', piece.dataset.index);
      piece.classList.add('dragging');
    }
  });

  targetBoard.addEventListener('dragend', (e) => {
    const piece = e.target.closest('.piece');
    if (piece) {
      piece.classList.remove('dragging');
      draggedPiece = null;
    }
  });

  targetBoard.addEventListener('dragover', (e) => {
    e.preventDefault();
    const cell = e.target.closest('.cell');
    if (cell) {
      cell.classList.add('drag-hover');
    }
  });

  targetBoard.addEventListener('dragleave', (e) => {
    const cell = e.target.closest('.cell');
    if (cell) {
      cell.classList.remove('drag-hover');
    }
  });

  targetBoard.addEventListener('drop', (e) => {
    e.preventDefault();
    const targetCell = e.target.closest('.cell');
    if (!targetCell) return;

    targetCell.classList.remove('drag-hover');
    
    if (!draggedPiece) return;

    const sourceCell = draggedPiece.parentElement;
    
    if (targetCell.hasChildNodes()) {
      const targetPiece = targetCell.firstElementChild;
      sourceCell.appendChild(targetPiece);
      targetCell.appendChild(draggedPiece);
    } else {
      targetCell.appendChild(draggedPiece);
    }
    
    verifyAllPieces();
    checkSolved();
  });

  const observer = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
      if (mutation.type === 'childList') {
        mutation.addedNodes.forEach(node => {
          if (node.classList && node.classList.contains('piece')) node.draggable = true;
        });
        verifyAllPieces();
      }
    });
  });

  observer.observe(targetBoard, { childList: true, subtree: true });
}

function verifyAllPieces() {
  const cells = document.querySelectorAll('#targetBoard .cell');
  cells.forEach((cell, i) => {
    const piece = cell.firstChild;
    if (!piece) {
      cell.classList.remove('correct');
      return;
    }
    const expectedX = i % 4;
    const expectedY = Math.floor(i / 4);
    const actualX = parseInt(piece.dataset.correctX, 10);
    const actualY = parseInt(piece.dataset.correctY, 10);
    if (actualX === expectedX && actualY === expectedY) {
      piece.classList.add('correct');
    } else {
      piece.classList.remove('correct');
    }
  });
}

setInterval(verifyAllPieces, 500);

function checkSolved() {
  const cells = document.querySelectorAll('#targetBoard .cell');
  let correct = 0;
  cells.forEach((cell, i) => {
    const piece = cell.firstChild;
    if (!piece) return;
    const expectedX = i % 4;
    const expectedY = Math.floor(i / 4);
    if (parseInt(piece.dataset.correctX) === expectedX && parseInt(piece.dataset.correctY) === expectedY) {
      correct++;
    }
  });
  if (correct === 16) {
    console.log("Puzzle ułożone!");
    showNotification("Ułożyłeś wszystkie puzzle!");
  }
}

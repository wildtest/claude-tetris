'use strict';

// Cada skin define su paleta (índice = tipo de pieza; 0 = vacío, 8 = tuerca)
// y cómo pintar un bloque en la posición (px, py). El alpha lo fija drawBlock().
const SKINS = {
  retro: {
    colors: [
      null,
      '#4dd0e1', // I - cyan
      '#ffd54f', // O - yellow
      '#ba68c8', // T - purple
      '#81c784', // S - green
      '#e57373', // Z - red
      '#90caf9', // J - pale blue
      '#ffb74d', // L - orange
      '#9e9e9e', // tuerca - gray
    ],
    paint(context, px, py, size, color) {
      context.fillStyle = color;
      context.fillRect(px + 1, py + 1, size - 2, size - 2);
      // highlight
      context.fillStyle = 'rgba(255,255,255,0.12)';
      context.fillRect(px + 1, py + 1, size - 2, 4);
    },
  },

  neon: {
    colors: [null, '#00f0ff', '#fff200', '#d94bff', '#39ff14', '#ff2d55', '#3d7bff', '#ff9500', '#e0e0ff'],
    paint(context, px, py, size, color) {
      context.shadowColor = color;
      context.shadowBlur = size * 0.5;
      context.fillStyle = color;
      context.fillRect(px + 3, py + 3, size - 6, size - 6);
      context.shadowBlur = 0;
      context.shadowColor = 'transparent';
      // centro oscuro para que quede como un tubo de neón
      context.fillStyle = 'rgba(0,0,0,0.55)';
      context.fillRect(px + 6, py + 6, size - 12, size - 12);
    },
  },

  pastel: {
    colors: [null, '#a8e6ef', '#fdeca6', '#d7b9ea', '#bde5bd', '#f5b5b5', '#b9d4f7', '#fcd0a8', '#cfcfd8'],
    paint(context, px, py, size, color) {
      // navegadores sin roundRect: esquinas rectas en vez de romper el bucle
      const round = context.roundRect ? 'roundRect' : 'rect';
      context.fillStyle = color;
      context.beginPath();
      context[round](px + 1, py + 1, size - 2, size - 2, size * 0.25);
      context.fill();
      context.fillStyle = 'rgba(255,255,255,0.45)';
      context.beginPath();
      context[round](px + 5, py + 4, size - 10, size * 0.2, size * 0.1);
      context.fill();
    },
  },

  pixel: {
    colors: [null, '#29b6d1', '#e8b923', '#9c4dcc', '#4caf50', '#d84343', '#4a78d6', '#ef8a17', '#8a8a8a'],
    paint(context, px, py, size, color) {
      const p = Math.floor((size - 2) / 7); // lado de un "píxel" de la textura
      const x = px + 1;
      const y = py + 1;
      const w = size - 2;
      context.fillStyle = color;
      context.fillRect(x, y, w, w);
      // bisel: luz arriba/izquierda, sombra abajo/derecha
      context.fillStyle = 'rgba(255,255,255,0.4)';
      context.fillRect(x, y, w, p);
      context.fillRect(x, y + p, p, w - p);
      context.fillStyle = 'rgba(0,0,0,0.35)';
      context.fillRect(x + p, y + w - p, w - p, p);
      context.fillRect(x + w - p, y + p, p, w - 2 * p);
      // tramado interior en damero
      context.fillStyle = 'rgba(0,0,0,0.2)';
      for (let r = 2; r < 5; r++)
        for (let c = 2; c < 5; c++)
          if ((r + c) % 2 === 0) context.fillRect(x + c * p, y + r * p, p, p);
      context.fillStyle = 'rgba(255,255,255,0.55)';
      context.fillRect(x + p, y + p, p, p);
    },
  },
};

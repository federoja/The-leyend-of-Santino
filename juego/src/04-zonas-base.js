// ---------- Bosque de las Letras (izquierda) ----------
{
  const cx = -150, cz = -215;
  const cols = [0xf4c430, 0xe8553f, 0x4a9fe0, 0x58b85c, 0xb06fd8, 0xf08a3c];
  for (let i = 0; i < 26; i++) {
    const x = cx + R(-60, 60), z = cz + R(-45, 45), h = R(22, 44), r = h * 0.065;
    const y = Math.max(hT(x, z), -7);
    const g = new THREE.Group();
    part(g, new THREE.CylinderGeometry(r, r, h, 6), cols[i % cols.length], [0, h / 2, 0], { outline: false });
    part(g, new THREE.ConeGeometry(r, r * 2.600, 6), 0xf1d2a4, [0, h + r * 1.300, 0], { outline: false });
    part(g, new THREE.ConeGeometry(r * 0.380, r, 6), 0x3a3a3a, [0, h + r * 2.100, 0], { outline: false });
    g.position.set(x, y, z); g.rotation.z = R(-0.06, 0.06);
    scene.add(g);
  }
  for (let i = 0; i < 20; i++) { const x = cx + R(-75, 75), z = cz + R(-50, 55); tree(x, z, R(3, 5), 0x2f8a5a, 0x49a86e); }
  block("A", "#e8553f", 20, cx - 12, Math.max(hT(cx - 12, cz + 60), -7), cz + 60, 0.4);
  block("B", "#4a9fe0", 18, cx + 14, Math.max(hT(cx + 14, cz + 64), -7), cz + 64, -0.3);
  block("C", "#58b85c", 16, cx - 2, Math.max(hT(cx - 2, cz + 60), -7) + 19, cz + 61, 0.1);
}

// ---------- Montanas de los Numeros (derecha) ----------
{
  const peaks = [[190, -300, 95, 150], [270, -270, 80, 115], [130, -330, 70, 105], [230, -360, 110, 175]];
  for (const [x, z, r, h] of peaks) {
    const y = -8;
    const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 56, 1), toon(0x8d94cf)); m.position.set(x, y + h / 2, z); scene.add(m);
    const ch = h * 0.3, cr = r * 0.3 * 1.030;
    const s = new THREE.Mesh(new THREE.ConeGeometry(cr, ch, 56, 1), toon(0xffffff)); s.position.set(x, y + h - ch / 2 + 0.6, z); scene.add(s);
  }
  block("1", "#f08a3c", 22, 120, Math.max(hT(120, -215), -7), -215, 0.5);
  block("2", "#b06fd8", 22, 147, Math.max(hT(147, -222), -7), -222, 0.2);
  block("3", "#e8553f", 20, 134, Math.max(hT(134, -218), -7) + 22, -218, -0.2);
}

// ---------- Valle del Recreo (centro-derecha) ----------
{
  const cx = 62, cz = -128, y = Math.max(hT(cx, cz), -7);
  [[0xe8553f, 30], [0xf4c430, 25.500], [0x4a9fe0, 21]].forEach(([c, r]) => {
    const m = new THREE.Mesh(new THREE.TorusGeometry(r, 2.300, 16, 64, Math.PI), toon(c));
    m.position.set(cx, y - 1, cz); m.rotation.y = -0.35; scene.add(m);
  });
  // tobogan
  const g = new THREE.Group();
  part(g, new THREE.BoxGeometry(5, 0.800, 24), 0xf4c430, [0, 7, 6], { r: [0.6, 0, 0], outline: false });
  part(g, new THREE.BoxGeometry(7, 1, 7), 0xe8553f, [0, 13.500, -5], { outline: false });
  for (const sx of [-3, 3]) for (const sz of [-8, -2]) part(g, new THREE.CylinderGeometry(0.5, 0.5, 14, 10), 0x4a9fe0, [sx, 6.500, sz], { outline: false });
  g.position.set(cx - 32, Math.max(hT(cx - 32, cz + 14), -7), cz + 14); g.rotation.y = 0.5; scene.add(g);
}

// ---------- Torre del Timbre (al fondo) ----------
{
  const cx = pathX(-270), cz = -300;
  const g = new THREE.Group();
  part(g, new THREE.ConeGeometry(70, 46, 48), 0x6fbf4f, [0, 6, 0], { outline: false });
  part(g, new THREE.CylinderGeometry(11, 14, 92, 32), 0xf0e2c6, [0, 72, 0], { outline: false });
  part(g, new THREE.CylinderGeometry(14.500, 14.500, 4, 32), 0xd9c7a2, [0, 119, 0], { outline: false });
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; part(g, new THREE.CylinderGeometry(1.300, 1.300, 20, 10), 0xf0e2c6, [Math.cos(a) * 11.500, 131, Math.sin(a) * 11.500], { outline: false }); }
  part(g, sph(6.500), 0xf4c430, [0, 131, 0], { s: [1, 1.150, 1], outline: false });
  part(g, new THREE.ConeGeometry(18, 28, 32), 0xd9483b, [0, 155, 0], { outline: false });
  // reloj
  const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d");
  x.fillStyle = "#fff"; x.beginPath(); x.arc(128, 128, 120, 0, 7); x.fill();
  x.lineWidth = 16; x.strokeStyle = "#3a2c1a"; x.stroke();
  x.lineCap = "round"; x.beginPath(); x.moveTo(128, 128); x.lineTo(128, 50); x.moveTo(128, 128); x.lineTo(182, 150); x.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const clock = new THREE.Mesh(new THREE.CircleGeometry(8.500, 40), new THREE.MeshBasicMaterial({ map: t, transparent: true }));
  clock.position.set(0, 92, 12.200); g.add(clock);
  // nube del Rey Borron
  const dark = toon(0x51437a);
  for (let i = 0; i < 14; i++) {
    const a = i / 14 * Math.PI * 2;
    const m = new THREE.Mesh(sph(1), dark);
    m.position.set(Math.cos(a) * R(22, 34), 168 + R(-7, 9), Math.sin(a) * R(14, 24) - 4);
    m.scale.set(R(11, 18), R(7, 11), R(10, 15)); g.add(m);
  }
  for (const sx of [-7, 7]) {
    const e = new THREE.Mesh(sph(1), new THREE.MeshBasicMaterial({ color: 0xffe14a, fog: false }));
    e.position.set(sx, 176, 20); e.scale.set(3.600, 2.200, 1); e.rotation.z = sx > 0 ? 0.35 : -0.35; g.add(e);
  }
  g.position.set(cx, -8, cz); g.scale.setScalar(0.660); scene.add(g);
}

// ---------- casa de la familia ----------
{
  const x = -26, z = -34, g = new THREE.Group();
  part(g, new THREE.BoxGeometry(8, 4.200, 6.500), 0xfff1d6, [0, 2.100, 0], { outline: false });
  part(g, new THREE.ConeGeometry(6.600, 3.600, 4), 0xd9483b, [0, 6, 0], { r: [0, Math.PI / 4, 0], s: [1, 1, 0.860], outline: false });
  part(g, new THREE.BoxGeometry(1.300, 2.400, 0.2), 0x7a5234, [1.500, 1.200, 3.300], { outline: false });
  part(g, new THREE.BoxGeometry(1.500, 1.300, 0.2), 0x8fd0f5, [-1.800, 2.300, 3.300], { outline: false });
  part(g, new THREE.BoxGeometry(1, 2.400, 1), 0xb9a48a, [2.300, 6.300, -1], { outline: false });
  g.position.set(x, hT(x, z) - 0.15, z); g.rotation.y = 0.6; scene.add(g);
  globalThis.casaVieja = g;
}


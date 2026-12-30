/* ============================================================================
   MathViz THPT — 3D Solid Geometry & Oxyz Lab (Three.js UMD + Drag Orbit + Pinch)
   - Single WebGLRenderer lifecycle per widget (no recreate on slider input)
   - Dashed hidden lines (GreaterDepth) for pyramid & prism
   - Exact Oxyz computations + preset support + V, Sxq, Stp KaTeX formulas
   ============================================================================ */
(function () {
  window.MathViz = window.MathViz || {};

  var LABELS = {
    pyramid: 'Hình chóp S.ABCD',
    prism: 'Lăng trụ đứng',
    cone: 'Hình nón',
    cylinder: 'Hình trụ',
    sphere: 'Mặt cầu',
    oxyz: 'Hệ trục Oxyz',
  };

  function mountSolid3DLab(container, initialPreset) {
    if (!container) return;
    var ui = window.MathViz.ui;
    var p = initialPreset || {};
    var state = {
      kind: LABELS[p.kind] ? p.kind : 'oxyz',
      baseSize: p.baseSize != null ? Number(p.baseSize) : 2.4,
      height: p.height != null ? Number(p.height) : 3.0,
      radius: p.radius != null ? Number(p.radius) : 1.5,
      sliceRatio: p.sliceRatio != null ? Number(p.sliceRatio) : 0.45,
      vecU: Array.isArray(p.vecU) && p.vecU.length === 3 ? p.vecU.map(Number) : [2, 1.5, 1],
      vecV: Array.isArray(p.vecV) && p.vecV.length === 3 ? p.vecV.map(Number) : [-1, 2, 1.5],
      planeNormal: Array.isArray(p.planeNormal) && p.planeNormal.length === 3 ? p.planeNormal.map(Number) : [1, -1, 1],
      planeD: p.planeD != null ? Number(p.planeD) : -1,
      wireframe: false,
      autoRotate: true,
    };

    var orbit = { theta: 0.78, phi: 0.92, dist: 7.4, dragging: false, lx: 0, ly: 0 };
    var engine = null;

    function getEffectivePlaneD() {
      return Number((state.planeD + (state.sliceRatio - 0.5) * 3.0).toFixed(2));
    }

    function fmtSignTerm(val, sym, isFirst) {
      var v = Number(val.toFixed(2));
      if (Math.abs(v) < 1e-6) return '';
      var absStr = (sym && Math.abs(Math.abs(v) - 1) < 1e-6) ? '' : String(Math.abs(v));
      if (isFirst) return (v < 0 ? '-' : '') + absStr + sym;
      return (v >= 0 ? ' + ' : ' - ') + absStr + sym;
    }

    function computeMetrics() {
      var pi = Math.PI;
      if (state.kind === 'pyramid') {
        var a = state.baseSize;
        var h = state.height;
        var V = (1 / 3) * a * a * h;
        var slantH = Math.sqrt(h * h + (a / 2) * (a / 2));
        var Sxq = 4 * 0.5 * a * slantH;
        var Stp = Sxq + a * a;
        return {
          title: 'Hình chóp tứ giác đều S.ABCD',
          latex: 'V = \\frac{1}{3}a^2 h = ' + V.toFixed(2) + ', \\quad S_{xq} = ' + Sxq.toFixed(2) + ', \\quad S_{tp} = S_{xq} + a^2 = ' + Stp.toFixed(2),
          extra: 'Trung đoạn h_m = ' + slantH.toFixed(2) + ' • Tỉ số mặt cắt: k² = ' + (Math.pow(1 - state.sliceRatio, 2) * 100).toFixed(0) + '%',
        };
      }
      if (state.kind === 'prism') {
        var ap = state.baseSize;
        var hp = state.height;
        var B = (Math.sqrt(3) / 4) * ap * ap;
        var Vp = B * hp;
        var Sxqp = 3 * ap * hp;
        var Stpp = Sxqp + 2 * B;
        return {
          title: 'Lăng trụ tam giác đều',
          latex: 'V = B \\cdot h = ' + Vp.toFixed(2) + ', \\quad S_{xq} = 3ah = ' + Sxqp.toFixed(2) + ', \\quad S_{tp} = ' + Stpp.toFixed(2),
          extra: 'Diện tích đáy tam giác đều B = ' + B.toFixed(2),
        };
      }
      if (state.kind === 'cone') {
        var rc = state.radius;
        var hc = state.height;
        var Vc = (1 / 3) * pi * rc * rc * hc;
        var l = Math.sqrt(rc * rc + hc * hc);
        var Sxqc = pi * rc * l;
        var Stpc = Sxqc + pi * rc * rc;
        return {
          title: 'Hình nón tròn xoay',
          latex: 'V = \\frac{1}{3}\\pi r^2 h = ' + Vc.toFixed(2) + ', \\quad S_{xq} = \\pi r l = ' + Sxqc.toFixed(2) + ', \\quad S_{tp} = \\pi r l + \\pi r^2 = ' + Stpc.toFixed(2),
          extra: 'Đường sinh l = ' + l.toFixed(2) + ' • Thiết diện qua đỉnh / mặt cắt bán kính r\' = ' + (rc * (1 - state.sliceRatio)).toFixed(2),
        };
      }
      if (state.kind === 'cylinder') {
        var rt = state.radius;
        var ht = state.height;
        var Vt = pi * rt * rt * ht;
        var Sxqt = 2 * pi * rt * ht;
        var Stpt = Sxqt + 2 * pi * rt * rt;
        return {
          title: 'Hình trụ tròn xoay',
          latex: 'V = \\pi r^2 h = ' + Vt.toFixed(2) + ', \\quad S_{xq} = 2\\pi r h = ' + Sxqt.toFixed(2) + ', \\quad S_{tp} = 2\\pi r h + 2\\pi r^2 = ' + Stpt.toFixed(2),
          extra: 'Chu vi đáy C = ' + (2 * pi * rt).toFixed(2),
        };
      }
      if (state.kind === 'sphere') {
        var R = state.radius;
        var Vs = (4 / 3) * pi * Math.pow(R, 3);
        var Ss = 4 * pi * R * R;
        return {
          title: 'Mặt cầu tâm O bán kính R',
          latex: 'V = \\frac{4}{3}\\pi R^3 = ' + Vs.toFixed(2) + ', \\quad S_{tp} = S = 4\\pi R^2 = ' + Ss.toFixed(2),
          extra: 'Đường kính 2R = ' + (2 * R).toFixed(1),
        };
      }

      /* Oxyz Real Vector & Distance Calculations */
      var u = state.vecU;
      var v = state.vecV;
      var n = state.planeNormal;
      var D = getEffectivePlaneD();
      var lenU = Math.sqrt(u[0] * u[0] + u[1] * u[1] + u[2] * u[2]);
      var lenV = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]);
      var dotUV = u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
      var lenN = Math.sqrt(n[0] * n[0] + n[1] * n[1] + n[2] * n[2]) || 1;
      var dOP = Math.abs(D) / lenN;
      var dMP = Math.abs(n[0] * u[0] + n[1] * u[1] + n[2] * u[2] + D) / lenN;
      var pEq = fmtSignTerm(n[0], 'x', true) + fmtSignTerm(n[1], 'y', false) + fmtSignTerm(n[2], 'z', false) + fmtSignTerm(D, '', false) + ' = 0';

      return {
        title: 'Vector & Khoảng cách Oxyz',
        latex: '|\\vec{u}| = ' + lenU.toFixed(2) + ', \\; |\\vec{v}| = ' + lenV.toFixed(2) + ', \\; \\vec{u}\\cdot\\vec{v} = ' + dotUV.toFixed(2) +
          ' \\implies d(O,(P)) = ' + dOP.toFixed(2) + ', \\; d(M,(P)) = ' + dMP.toFixed(2),
        extra: '(P): ' + pEq + ' • u=(' + u.join('; ') + '), v=(' + v.join('; ') + ')',
      };
    }

    function disposeGroup(group) {
      if (!group) return;
      while (group.children.length > 0) {
        var child = group.children[0];
        group.remove(child);
        if (child.geometry && typeof child.geometry.dispose === 'function') {
          child.geometry.dispose();
        }
        if (child.material) {
          if (Array.isArray(child.material)) {
            child.material.forEach(function (m) { if (m && typeof m.dispose === 'function') m.dispose(); });
          } else if (typeof child.material.dispose === 'function') {
            child.material.dispose();
          }
        }
      }
    }

    function rebuildGeometry() {
      if (!engine || !window.THREE) return;
      var THREE = window.THREE;
      var group = engine.geometryGroup;
      disposeGroup(group);

      var isDark = ui.getTheme() === 'dark';
      var primaryHex = isDark ? 0x818cf8 : 0x4f46e5;
      var edgeHex = isDark ? 0xe0e7ff : 0x1e1b4b;
      var hiddenEdgeHex = isDark ? 0x94a3b8 : 0x475569;

      if (engine.gridHelper) {
        engine.gridHelper.position.y = state.kind === 'oxyz' ? -1.4 : -state.height / 2 - 0.02;
      }

      var solidMat = new THREE.MeshStandardMaterial({
        color: primaryHex,
        transparent: true,
        opacity: state.wireframe ? 0.14 : 0.42,
        wireframe: state.wireframe,
        roughness: 0.35,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: 1,
        polygonOffsetUnits: 1,
      });
      var sliceMat = new THREE.MeshBasicMaterial({
        color: 0x10b981,
        transparent: true,
        opacity: 0.68,
        side: THREE.DoubleSide,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      });
      var sliceBorderColor = isDark ? 0x34d399 : 0x059669;
      var sliceY = -state.height / 2 + state.sliceRatio * state.height;

      function addSliceOutline(geo, posY, rotX, rotY) {
        var border = new THREE.LineSegments(
          new THREE.EdgesGeometry(geo),
          new THREE.LineBasicMaterial({ color: sliceBorderColor, depthTest: false })
        );
        border.position.y = posY;
        if (rotX) border.rotation.x = rotX;
        if (rotY) border.rotation.y = rotY;
        border.renderOrder = 3;
        group.add(border);
      }

      function addLine(pts, colorHex) {
        var geo = new THREE.BufferGeometry().setFromPoints(pts.map(function (pt) {
          return new THREE.Vector3(pt[0], pt[1], pt[2]);
        }));
        group.add(new THREE.Line(geo, new THREE.LineBasicMaterial({ color: colorHex })));
      }

      function addOccludedEdges(edgesPairs) {
        var pos = [];
        edgesPairs.forEach(function (pair) {
          pos.push(pair[0][0], pair[0][1], pair[0][2], pair[1][0], pair[1][1], pair[1][2]);
        });
        var edgeGeo = new THREE.BufferGeometry();
        edgeGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));

        var visLine = new THREE.LineSegments(edgeGeo, new THREE.LineBasicMaterial({
          color: edgeHex,
          depthTest: true,
          depthFunc: THREE.LessEqualDepth,
        }));
        group.add(visLine);

        var hidGeo = edgeGeo.clone();
        var hidLine = new THREE.LineSegments(hidGeo, new THREE.LineDashedMaterial({
          color: hiddenEdgeHex,
          dashSize: 0.16,
          gapSize: 0.1,
          transparent: true,
          opacity: 0.58,
          depthTest: true,
          depthFunc: THREE.GreaterDepth,
        }));
        hidLine.computeLineDistances();
        group.add(hidLine);
      }

      if (state.kind === 'pyramid') {
        var half = state.baseSize / 2;
        var yB = -state.height / 2;
        var yT = state.height / 2;
        var A = [-half, yB, -half], B = [half, yB, -half], C = [half, yB, half], D = [-half, yB, half];
        var S = [0, yT, 0];

        var pyr = new THREE.Mesh(new THREE.ConeGeometry(state.baseSize / Math.SQRT2, state.height, 4), solidMat);
        pyr.rotation.y = Math.PI / 4;
        pyr.renderOrder = 1;
        group.add(pyr);

        addOccludedEdges([
          [A, B], [B, C], [C, D], [D, A],
          [S, A], [S, B], [S, C], [S, D],
        ]);

        var pSize = Math.max(0.1, state.baseSize * (1 - state.sliceRatio));
        var sliceGeo = new THREE.PlaneGeometry(pSize, pSize);
        var slice = new THREE.Mesh(sliceGeo, sliceMat);
        slice.position.y = sliceY;
        slice.rotation.set(-Math.PI / 2, 0, 0);
        slice.renderOrder = 2;
        group.add(slice);
        addSliceOutline(sliceGeo, sliceY, -Math.PI / 2, 0);
        addLine([[0, yB, 0], [0, yT, 0]], 0xf59e0b);
      } else if (state.kind === 'prism') {
        var R = state.baseSize / Math.sqrt(3);
        var pyB = -state.height / 2;
        var pyT = state.height / 2;
        var bot = [], top = [];
        for (var i = 0; i < 3; i++) {
          var ang = (i * 2 * Math.PI) / 3 - Math.PI / 2;
          bot.push([R * Math.cos(ang), pyB, R * Math.sin(ang)]);
          top.push([R * Math.cos(ang), pyT, R * Math.sin(ang)]);
        }

        var pr = new THREE.Mesh(new THREE.CylinderGeometry(R, R, state.height, 3), solidMat);
        pr.rotation.y = Math.PI;
        pr.renderOrder = 1;
        group.add(pr);

        addOccludedEdges([
          [bot[0], bot[1]], [bot[1], bot[2]], [bot[2], bot[0]],
          [top[0], top[1]], [top[1], top[2]], [top[2], top[0]],
          [bot[0], top[0]], [bot[1], top[1]], [bot[2], top[2]],
        ]);

        var pSliceGeo = new THREE.CylinderGeometry(R, R, 0.04, 3);
        var pSlice = new THREE.Mesh(pSliceGeo, sliceMat);
        pSlice.rotation.y = Math.PI;
        pSlice.position.y = sliceY;
        pSlice.renderOrder = 2;
        group.add(pSlice);
        addSliceOutline(pSliceGeo, sliceY, 0, Math.PI);
      } else if (state.kind === 'cone') {
        var coneMesh = new THREE.Mesh(new THREE.ConeGeometry(state.radius, state.height, 40), solidMat);
        coneMesh.renderOrder = 1;
        group.add(coneMesh);
        var cr = Math.max(0.06, state.radius * (1 - state.sliceRatio));
        var cSliceGeo = new THREE.CircleGeometry(cr, 40);
        var cSlice = new THREE.Mesh(cSliceGeo, sliceMat);
        cSlice.position.y = sliceY;
        cSlice.rotation.x = -Math.PI / 2;
        cSlice.renderOrder = 2;
        group.add(cSlice);
        addSliceOutline(cSliceGeo, sliceY, -Math.PI / 2, 0);
        addLine([[0, -state.height / 2, 0], [0, state.height / 2, 0]], 0xf59e0b);
        addLine([[0, -state.height / 2, 0], [state.radius, -state.height / 2, 0]], 0x10b981);
      } else if (state.kind === 'cylinder') {
        var cylMesh = new THREE.Mesh(new THREE.CylinderGeometry(state.radius, state.radius, state.height, 40), solidMat);
        cylMesh.renderOrder = 1;
        group.add(cylMesh);
        var cySliceGeo = new THREE.CircleGeometry(state.radius, 40);
        var cySlice = new THREE.Mesh(cySliceGeo, sliceMat);
        cySlice.position.y = sliceY;
        cySlice.rotation.x = -Math.PI / 2;
        cySlice.renderOrder = 2;
        group.add(cySlice);
        addSliceOutline(cySliceGeo, sliceY, -Math.PI / 2, 0);
        addLine([[0, -state.height / 2, 0], [0, state.height / 2, 0]], 0xf59e0b);
      } else if (state.kind === 'sphere') {
        var sphMesh = new THREE.Mesh(new THREE.SphereGeometry(state.radius, 36, 24), solidMat);
        sphMesh.renderOrder = 1;
        group.add(sphMesh);
        var dy = (state.sliceRatio - 0.5) * 2 * state.radius;
        var sr = Math.sqrt(Math.max(0.05, state.radius * state.radius - dy * dy));
        var sSliceGeo = new THREE.CircleGeometry(sr, 40);
        var sSlice = new THREE.Mesh(sSliceGeo, sliceMat);
        sSlice.position.y = dy;
        sSlice.rotation.x = -Math.PI / 2;
        sSlice.renderOrder = 2;
        group.add(sSlice);
        addSliceOutline(sSliceGeo, dy, -Math.PI / 2, 0);
        addLine([[0, 0, 0], [state.radius, 0, 0]], 0xf59e0b);
      } else {
        /* Oxyz System honoring preset vecU, vecV, planeNormal, planeD */
        var u = state.vecU;
        var v = state.vecV;
        var n = state.planeNormal;
        var D = getEffectivePlaneD();

        addLine([[-3, 0, 0], [3.2, 0, 0]], 0xef4444);
        addLine([[0, -1.8, 0], [0, 3.2, 0]], 0x10b981);
        addLine([[0, 0, -3], [0, 0, 3.2]], 0x3b82f6);

        /* Vector u -> M */
        addLine([[0, 0, 0], u], 0x7c3aed);
        var tipU = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 16), new THREE.MeshStandardMaterial({ color: 0x7c3aed }));
        tipU.position.set(u[0], u[1], u[2]);
        group.add(tipU);

        /* Vector v */
        addLine([[0, 0, 0], v], 0x06b6d4);
        var tipV = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 16), new THREE.MeshStandardMaterial({ color: 0x06b6d4 }));
        tipV.position.set(v[0], v[1], v[2]);
        group.add(tipV);

        /* Plane (P): n.x * x + n.y * y + n.z * z + D = 0 */
        var n2 = n[0] * n[0] + n[1] * n[1] + n[2] * n[2] || 1;
        var h0 = [-(D * n[0]) / n2, -(D * n[1]) / n2, -(D * n[2]) / n2];
        var plane = new THREE.Mesh(
          new THREE.PlaneGeometry(4.2, 4.2),
          new THREE.MeshStandardMaterial({ color: primaryHex, transparent: true, opacity: 0.28, side: THREE.DoubleSide })
        );
        plane.position.set(h0[0], h0[1], h0[2]);
        plane.lookAt(h0[0] + n[0], h0[1] + n[1], h0[2] + n[2]);
        group.add(plane);

        /* Exact perpendicular projection from M(vecU) to plane (P) */
        var tProj = (n[0] * u[0] + n[1] * u[1] + n[2] * u[2] + D) / n2;
        var projM = [u[0] - tProj * n[0], u[1] - tProj * n[1], u[2] - tProj * n[2]];
        addLine([u, projM], 0xf59e0b);
        var footM = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 12), new THREE.MeshStandardMaterial({ color: 0xf59e0b }));
        footM.position.set(projM[0], projM[1], projM[2]);
        group.add(footM);
      }
    }

    function initRenderer(host) {
      if (!host) return;
      if (engine) {
        rebuildGeometry();
        return;
      }
      host.innerHTML = '<div class="lab3d-badge"><span class="badge badge-emerald">3D Three.js • Kéo xoay / 2 ngón thu phóng</span></div>';

      var w = host.clientWidth || 620;
      var h = host.clientHeight || 360;
      var isDark = ui.getTheme() === 'dark';

      if (!window.THREE) {
        var fb = document.createElement('div');
        fb.style.cssText = 'height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;text-align:center';
        fb.innerHTML = '<i data-lucide="box" style="width:40px;height:40px;color:var(--primary)"></i>' +
          '<p id="m3d-fb-title" style="margin-top:12px;font-weight:700">' + LABELS[state.kind] + '</p>' +
          '<p class="text-muted mt-1" style="font-size:0.8rem">Đang dùng chế độ hiển thị công thức 2D (không tải được Three.js CDN).</p>';
        host.appendChild(fb);
        ui.refreshIcons();
        return;
      }

      var THREE = window.THREE;
      var renderer;
      try {
        renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
      } catch (e) {
        host.innerHTML = '<div style="padding:40px;text-align:center">Trình duyệt không hỗ trợ WebGL.</div>';
        return;
      }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h);
      renderer.setClearColor(isDark ? 0x0f172a : 0xf1f5f9, 1);
      host.appendChild(renderer.domElement);

      var scene = new THREE.Scene();
      var camera = new THREE.PerspectiveCamera(44, w / h, 0.1, 100);
      var ambient = new THREE.AmbientLight(0xffffff, isDark ? 0.72 : 0.9);
      var key = new THREE.DirectionalLight(0xffffff, isDark ? 1.25 : 1.45);
      key.position.set(5, 8, 6);
      var rim = new THREE.DirectionalLight(0xa78bfa, 0.55);
      rim.position.set(-5, 3, -4);
      scene.add(ambient, key, rim);

      var gridHelper = new THREE.GridHelper(10, 10, isDark ? 0x4f46e5 : 0x94a3b8, isDark ? 0x334155 : 0xcbd5e1);
      scene.add(gridHelper);

      var geometryGroup = new THREE.Group();
      scene.add(geometryGroup);

      /* Multi-pointer orbit + 2-finger pinch-to-zoom */
      var dom = renderer.domElement;
      var activePointers = new Map();
      var prevPinchDist = null;

      function getPinchDistance() {
        var vals = Array.from(activePointers.values());
        if (vals.length < 2) return null;
        var dx = vals[0].x - vals[1].x;
        var dy = vals[0].y - vals[1].y;
        return Math.sqrt(dx * dx + dy * dy);
      }

      var onDown = function (e) {
        activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (activePointers.size === 1) {
          orbit.dragging = true;
          orbit.lx = e.clientX;
          orbit.ly = e.clientY;
          prevPinchDist = null;
        } else if (activePointers.size === 2) {
          orbit.dragging = false;
          prevPinchDist = getPinchDistance();
        }
      };

      var onMove = function (e) {
        if (!activePointers.has(e.pointerId)) return;
        activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (activePointers.size >= 2) {
          var dist = getPinchDistance();
          if (dist != null && prevPinchDist != null) {
            var delta = prevPinchDist - dist;
            orbit.dist = Math.max(3.2, Math.min(14, orbit.dist + delta * 0.02));
          }
          prevPinchDist = dist;
          return;
        }
        if (!orbit.dragging) return;
        orbit.theta -= (e.clientX - orbit.lx) * 0.008;
        orbit.phi = Math.max(0.25, Math.min(Math.PI - 0.25, orbit.phi - (e.clientY - orbit.ly) * 0.008));
        orbit.lx = e.clientX;
        orbit.ly = e.clientY;
      };

      var onUp = function (e) {
        activePointers.delete(e.pointerId);
        if (activePointers.size < 2) prevPinchDist = null;
        if (activePointers.size === 0) orbit.dragging = false;
      };

      var onWheel = function (e) {
        e.preventDefault();
        orbit.dist = Math.max(3.2, Math.min(14, orbit.dist + e.deltaY * 0.004));
      };

      dom.addEventListener('pointerdown', onDown);
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onUp);
      dom.addEventListener('wheel', onWheel, { passive: false });

      var onResize = function () {
        if (!host.isConnected) return;
        var nw = host.clientWidth || 620;
        var nh = host.clientHeight || 360;
        if (nw <= 0 || nh <= 0) return;
        camera.aspect = nw / nh;
        camera.updateProjectionMatrix();
        renderer.setSize(nw, nh);
      };
      window.addEventListener('resize', onResize);

      var rafId = 0;
      var lastTime = performance.now();
      function animate(now) {
        if (!document.body.contains(dom)) {
          dispose();
          return;
        }
        rafId = requestAnimationFrame(animate);
        var dt = Math.min(0.05, (now - lastTime) / 1000);
        lastTime = now;
        if (state.autoRotate && !orbit.dragging && activePointers.size === 0 && !ui.isReducedMotion()) {
          orbit.theta += dt * 0.35;
        }
        camera.position.set(
          orbit.dist * Math.sin(orbit.phi) * Math.sin(orbit.theta),
          orbit.dist * Math.cos(orbit.phi),
          orbit.dist * Math.sin(orbit.phi) * Math.cos(orbit.theta)
        );
        camera.lookAt(0, 0.1, 0);
        renderer.render(scene, camera);
      }
      rafId = requestAnimationFrame(animate);

      function applyThemeColors() {
        var darkNow = ui.getTheme() === 'dark';
        renderer.setClearColor(darkNow ? 0x0f172a : 0xf1f5f9, 1);
        ambient.intensity = darkNow ? 0.72 : 0.9;
        key.intensity = darkNow ? 1.25 : 1.45;
        scene.remove(gridHelper);
        if (gridHelper.geometry) gridHelper.geometry.dispose();
        if (gridHelper.material) gridHelper.material.dispose();
        gridHelper = new THREE.GridHelper(10, 10, darkNow ? 0x4f46e5 : 0x94a3b8, darkNow ? 0x334155 : 0xcbd5e1);
        scene.add(gridHelper);
        engine.gridHelper = gridHelper;
        rebuildGeometry();
      }

      function dispose() {
        if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
        dom.removeEventListener('pointerdown', onDown);
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('pointercancel', onUp);
        dom.removeEventListener('wheel', onWheel);
        window.removeEventListener('resize', onResize);
        disposeGroup(geometryGroup);
        renderer.dispose();
        engine = null;
      }

      engine = {
        renderer: renderer,
        scene: scene,
        camera: camera,
        gridHelper: gridHelper,
        geometryGroup: geometryGroup,
        applyThemeColors: applyThemeColors,
        dispose: dispose,
      };

      rebuildGeometry();
    }

    function updateMetricsBox() {
      var m = computeMetrics();
      var titleEl = container.querySelector('#m3d-metrics-title');
      var latexEl = container.querySelector('#m3d-metrics-latex');
      var extraEl = container.querySelector('#m3d-metrics-extra');
      var fbTitle = container.querySelector('#m3d-fb-title');
      if (titleEl) titleEl.textContent = m.title;
      if (latexEl) latexEl.innerHTML = ui.renderMathBlock(m.latex);
      if (extraEl) extraEl.textContent = m.extra;
      if (fbTitle) fbTitle.textContent = LABELS[state.kind];
    }

    function renderSliders() {
      var box = container.querySelector('#m3d-sliders-box');
      if (!box) return;
      var sliders = [];
      if (state.kind === 'pyramid' || state.kind === 'prism') {
        sliders.push({ key: 'baseSize', label: 'Cạnh đáy a', min: 1.2, max: 3.8, step: 0.1, dec: 1 });
      }
      if (state.kind === 'cone' || state.kind === 'cylinder' || state.kind === 'sphere') {
        sliders.push({ key: 'radius', label: 'Bán kính', min: 0.8, max: 2.4, step: 0.1, dec: 1 });
      }
      if (state.kind !== 'sphere' && state.kind !== 'oxyz') {
        sliders.push({ key: 'height', label: 'Chiều cao h', min: 1.5, max: 4.2, step: 0.1, dec: 1 });
      }
      sliders.push({
        key: 'sliceRatio',
        label: state.kind === 'oxyz' ? 'Vị trí mp(P)' : 'Mặt cắt k',
        min: 0.1,
        max: 0.9,
        step: 0.02,
        dec: 2,
      });

      box.innerHTML = sliders.map(function (s) {
        var id = 'm3d-' + s.key;
        return '<div class="slider-row">' +
          '<label for="' + id + '">' + s.label + '</label>' +
          '<input id="' + id + '" type="range" min="' + s.min + '" max="' + s.max + '" step="' + s.step + '" value="' + state[s.key] + '" data-3d-s="' + s.key + '">' +
          '<span class="slider-val tabular-nums" id="m3d-val-' + s.key + '">' + Number(state[s.key]).toFixed(s.dec) + '</span>' +
        '</div>';
      }).join('');

      box.querySelectorAll('[data-3d-s]').forEach(function (inp) {
        var dec = inp.dataset['3dS'] === 'sliceRatio' ? 2 : 1;
        inp.addEventListener('input', function () {
          var key = inp.dataset['3dS'];
          state[key] = Number(inp.value);
          var valEl = container.querySelector('#m3d-val-' + key);
          if (valEl) valEl.textContent = Number(inp.value).toFixed(dec);
          updateMetricsBox();
          rebuildGeometry();
        });
      });
    }

    function buildShell() {
      if (engine) {
        engine.dispose();
        engine = null;
      }
      container.innerHTML =
        '<div class="surface-card" style="padding:20px">' +
          '<div class="lab-toolbar">' +
            '<div class="chip-group" role="tablist" aria-label="Loại hình 3D">' +
              Object.keys(LABELS).map(function (k) {
                return '<button type="button" class="chip-btn ' + (state.kind === k ? 'active-emerald' : '') + '" data-3d-kind="' + k + '">' + LABELS[k] + '</button>';
              }).join('') +
            '</div>' +
            '<div class="flex gap-2">' +
              '<button type="button" class="chip-btn ' + (state.wireframe ? 'active' : '') + '" data-3d-t="wire"><i data-lucide="eye" style="width:13px;height:13px;vertical-align:-2px"></i> Khung dây</button>' +
              '<button type="button" class="chip-btn ' + (state.autoRotate ? 'active' : '') + '" data-3d-t="rot"><i data-lucide="rotate-cw" style="width:13px;height:13px;vertical-align:-2px"></i> Tự xoay</button>' +
            '</div>' +
          '</div>' +
          '<div class="lab-layout">' +
            '<div class="lab3d-canvas-wrap" id="mv-3d-canvas-host"></div>' +
            '<div class="flex-col gap-4">' +
              '<div class="surface-card" style="padding:16px;background:var(--surface-muted)">' +
                '<div style="font-size:0.72rem;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;color:var(--text-muted);margin-bottom:10px">Kích thước &amp; Mặt cắt</div>' +
                '<div class="flex-col gap-3" id="m3d-sliders-box"></div>' +
              '</div>' +
              '<div class="callout callout-success" style="flex-direction:column;gap:8px;padding:16px">' +
                '<div id="m3d-metrics-title" style="font-size:0.72rem;font-weight:800;letter-spacing:0.06em;text-transform:uppercase"></div>' +
                '<div id="m3d-metrics-latex" class="w-full" style="padding:10px;border-radius:10px;background:var(--surface);color:var(--text);overflow-x:auto"></div>' +
                '<div id="m3d-metrics-extra" style="font-size:0.78rem;font-weight:600"></div>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>';

      container.querySelectorAll('[data-3d-kind]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          state.kind = btn.dataset['3dKind'];
          container.querySelectorAll('[data-3d-kind]').forEach(function (b) {
            b.classList.toggle('active-emerald', b.dataset['3dKind'] === state.kind);
          });
          renderSliders();
          updateMetricsBox();
          rebuildGeometry();
        });
      });

      container.querySelectorAll('[data-3d-t]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (btn.dataset['3dT'] === 'wire') {
            state.wireframe = !state.wireframe;
            btn.classList.toggle('active', state.wireframe);
          } else {
            state.autoRotate = !state.autoRotate;
            btn.classList.toggle('active', state.autoRotate);
          }
          rebuildGeometry();
        });
      });

      ui.refreshIcons();
      renderSliders();
      updateMetricsBox();
      initRenderer(container.querySelector('#mv-3d-canvas-host'));
    }

    var onTheme = function () {
      if (!document.body.contains(container)) {
        document.removeEventListener('mathviz:themechange', onTheme);
        if (engine) engine.dispose();
        return;
      }
      if (engine) engine.applyThemeColors();
    };
    document.addEventListener('mathviz:themechange', onTheme);

    buildShell();
  }

  window.MathViz.lab3d = { mount: mountSolid3DLab };
})();

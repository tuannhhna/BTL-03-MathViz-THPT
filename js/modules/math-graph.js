/* ============================================================================
   MathViz THPT — Interactive 2D Function Grapher & Synced Variation Table
   Pure Vanilla JS + SVG (bậc 2, bậc 3, trùng phương, phân thức, lượng giác, mũ, lôgarit)
   ============================================================================ */
(function () {
  window.MathViz = window.MathViz || {};

  var LABELS = {
    quadratic: 'Bậc 2',
    cubic: 'Bậc 3',
    biquadratic: 'Trùng phương',
    rational: 'Phân thức (ax+b)/(cx+d)',
    trig: 'Lượng giác sin',
    exp: 'Hàm mũ a·bˣ+d',
    log: 'Lôgarit a·log_b(cx+d)',
  };

  function mountFunctionGrapher(container, initialPreset) {
    if (!container) return;
    var ui = window.MathViz.ui;
    var p = initialPreset || {};
    var state = {
      family: LABELS[p.family] ? p.family : 'cubic',
      a: p.a != null ? Number(p.a) : 1,
      b: p.b != null ? Number(p.b) : 0,
      c: p.c != null ? Number(p.c) : -3,
      d: p.d != null ? Number(p.d) : 0,
      showIntegral: !!p.showIntegral,
      intFrom: p.intFrom != null ? Number(p.intFrom) : -1,
      intTo: p.intTo != null ? Number(p.intTo) : 2,
      showTangent: !!p.showTangent,
      tangentX: p.tangentX != null ? Number(p.tangentX) : 0.5,
    };

    function applyDefaults(fam) {
      state.family = fam;
      if (fam === 'quadratic') { state.a = 1; state.b = -2; state.c = -1; state.d = 0; }
      else if (fam === 'cubic') { state.a = 1; state.b = 0; state.c = -3; state.d = 0; }
      else if (fam === 'biquadratic') { state.a = 0.5; state.b = -2; state.c = 0; state.d = 1; }
      else if (fam === 'rational') { state.a = 2; state.b = -1; state.c = 1; state.d = -1; }
      else if (fam === 'trig') { state.a = 2; state.b = 1; state.c = 0; state.d = 0; }
      else if (fam === 'exp') { state.a = 1; state.b = 1.8; state.c = 0; state.d = 0; }
      else if (fam === 'log') { state.a = 1.5; state.b = 2; state.c = 1; state.d = 1; }
    }

    function getExpBase() {
      var raw = Math.abs(state.b);
      if (raw < 0.2) return 0.25;
      return raw;
    }

    function getLogBase() {
      var raw = state.b;
      if (raw <= 0.1) return NaN;
      if (Math.abs(raw - 1) < 0.05) return NaN;
      return raw;
    }

    function checkEdgeError() {
      if (state.family === 'rational') {
        if (Math.abs(state.c) < 0.05 && Math.abs(state.d) < 0.05) {
          return 'Mẫu số không được đồng thời bằng 0 (c = 0, d = 0). Hãy điều chỉnh c hoặc d khác 0.';
        }
      }
      if (state.family === 'log') {
        if (state.b <= 0.1) {
          return 'Cơ số b của lôgarit phải dương (b > 0). Hãy kéo thanh b > 0.';
        }
        if (Math.abs(state.b - 1) < 0.05) {
          return 'Cơ số b của lôgarit phải khác 1 (b ≠ 1). Hãy điều chỉnh b ≠ 1.';
        }
        if (Math.abs(state.c) < 0.05 && state.d <= 0) {
          return 'Biểu thức trong lôgarit cx + d ≤ 0 trên toàn ℝ — hàm số không xác định.';
        }
      }
      return '';
    }

    function evaluate(x) {
      if (state.family === 'quadratic') {
        return state.a * x * x + state.b * x + state.c;
      }
      if (state.family === 'cubic') {
        return state.a * x * x * x + state.b * x * x + state.c * x + state.d;
      }
      if (state.family === 'biquadratic') {
        return state.a * Math.pow(x, 4) + state.b * x * x + state.d;
      }
      if (state.family === 'rational') {
        if (Math.abs(state.c) < 0.05 && Math.abs(state.d) < 0.05) return NaN;
        if (Math.abs(state.c) < 0.05) {
          return (state.a * x + state.b) / state.d;
        }
        var den = state.c * x + state.d;
        if (Math.abs(den) < 1e-4) return NaN;
        if (Math.abs(state.a * state.d - state.b * state.c) < 1e-4) {
          return state.a / state.c;
        }
        return (state.a * x + state.b) / den;
      }
      if (state.family === 'trig') {
        return state.a * Math.sin(state.b * x + state.c) + state.d;
      }
      if (state.family === 'exp') {
        return state.a * Math.pow(getExpBase(), x) + state.d;
      }
      if (state.family === 'log') {
        var base = getLogBase();
        if (!isFinite(base)) return NaN;
        var arg = state.c * x + state.d;
        if (arg <= 1e-5) return NaN;
        return state.a * (Math.log(arg) / Math.log(base));
      }
      return NaN;
    }

    function deriv(x) {
      var h = 1e-4;
      var y1 = evaluate(x + h);
      var y0 = evaluate(x - h);
      if (!isFinite(y1) || !isFinite(y0)) return NaN;
      return (y1 - y0) / (2 * h);
    }

    function fmt(n) {
      var v = Number(n.toFixed(2));
      return Object.is(v, -0) ? 0 : v;
    }

    function signedTerm(coef, sym) {
      var v = fmt(coef);
      return (v >= 0 ? '+ ' : '- ') + Math.abs(v) + sym;
    }

    function formulaLatex() {
      var a = state.a, b = state.b, c = state.c, d = state.d;
      if (state.family === 'quadratic') {
        return 'y = ' + fmt(a) + 'x^2 ' + signedTerm(b, 'x ') + signedTerm(c, '');
      }
      if (state.family === 'cubic') {
        if (Math.abs(a) <= 0.05) {
          return 'y = ' + fmt(b) + 'x^2 ' + signedTerm(c, 'x ') + signedTerm(d, '') + ' \\quad (a \\approx 0)';
        }
        return 'y = ' + fmt(a) + 'x^3 ' + signedTerm(b, 'x^2 ') + signedTerm(c, 'x ') + signedTerm(d, '');
      }
      if (state.family === 'biquadratic') {
        if (Math.abs(a) <= 0.05) {
          return 'y = ' + fmt(b) + 'x^2 ' + signedTerm(d, '') + ' \\quad (a \\approx 0)';
        }
        return 'y = ' + fmt(a) + 'x^4 ' + signedTerm(b, 'x^2 ') + signedTerm(d, '');
      }
      if (state.family === 'rational') {
        return 'y = \\frac{' + fmt(a) + 'x ' + signedTerm(b, '') + '}{' + fmt(c) + 'x ' + signedTerm(d, '') + '}';
      }
      if (state.family === 'trig') {
        return 'y = ' + fmt(a) + '\\sin(' + fmt(b) + 'x ' + signedTerm(c, '') + ') ' + signedTerm(d, '');
      }
      if (state.family === 'exp') {
        return 'y = ' + fmt(a) + '\\cdot ' + fmt(getExpBase()) + '^x ' + signedTerm(d, '');
      }
      var lbase = isFinite(getLogBase()) ? fmt(getLogBase()) : 'b';
      return 'y = ' + fmt(a) + '\\log_{' + lbase + '}(' + fmt(c) + 'x ' + signedTerm(d, '') + ')';
    }

    function getSliderConfigs() {
      var list = [];
      if (state.family === 'quadratic') {
        list = [
          { key: 'a', label: 'Tham số a', min: -3, max: 3, step: 0.25 },
          { key: 'b', label: 'Tham số b', min: -4, max: 4, step: 0.25 },
          { key: 'c', label: 'Tham số c', min: -4, max: 4, step: 0.5 },
        ];
      } else if (state.family === 'biquadratic') {
        list = [
          { key: 'a', label: 'Tham số a', min: -3, max: 3, step: 0.25 },
          { key: 'b', label: 'Tham số b', min: -4, max: 4, step: 0.25 },
          { key: 'd', label: 'Tham số d', min: -4, max: 4, step: 0.5 },
        ];
      } else if (state.family === 'exp') {
        list = [
          { key: 'a', label: 'Tham số a', min: -3, max: 3, step: 0.25 },
          { key: 'b', label: 'Cơ số b', min: 0.25, max: 3.5, step: 0.15 },
          { key: 'd', label: 'Tham số d', min: -4, max: 4, step: 0.5 },
        ];
      } else if (state.family === 'log') {
        list = [
          { key: 'a', label: 'Tham số a', min: -3, max: 3, step: 0.25 },
          { key: 'b', label: 'Cơ số b', min: 0.2, max: 4, step: 0.1 },
          { key: 'c', label: 'Tham số c', min: -3, max: 3, step: 0.25 },
          { key: 'd', label: 'Tham số d', min: -4, max: 4, step: 0.5 },
        ];
      } else {
        list = [
          { key: 'a', label: 'Tham số a', min: -3, max: 3, step: 0.25 },
          { key: 'b', label: 'Tham số b', min: -4, max: 4, step: 0.25 },
          { key: 'c', label: 'Tham số c', min: -5, max: 4, step: 0.5 },
          { key: 'd', label: 'Tham số d', min: -4, max: 4, step: 0.5 },
        ];
      }
      return list;
    }

    function fmtNum(v) {
      var r = Math.abs(v) < 0.005 ? 0 : v;
      return Math.abs(r - Math.round(r)) < 0.05 ? String(Math.round(r)) : r.toFixed(1);
    }

    function buildShell() {
      var sliders = getSliderConfigs();
      container.innerHTML =
        '<div class="surface-card" style="padding:20px">' +
          '<div class="lab-toolbar">' +
            '<div class="chip-group" role="tablist" aria-label="Loại hàm số">' +
              Object.keys(LABELS).map(function (k) {
                return '<button type="button" class="chip-btn ' + (state.family === k ? 'active' : '') + '" data-g-fam="' + k + '">' + LABELS[k] + '</button>';
              }).join('') +
            '</div>' +
            '<button type="button" class="btn btn-ghost btn-sm" data-g-reset><i data-lucide="refresh-cw"></i> Đặt lại</button>' +
          '</div>' +

          '<div class="lab-layout">' +
            '<div>' +
              '<div class="flex flex-wrap items-center justify-between gap-2 formula-box mb-3">' +
                '<div id="mg-formula-box"></div>' +
                '<div id="mg-meta-badges" class="flex flex-wrap gap-2"></div>' +
              '</div>' +
              '<div id="mg-edge-alert" class="callout callout-warning mb-3 hidden" role="alert"></div>' +
              '<div class="graph-svg-wrap" id="mg-svg-wrap"></div>' +
            '</div>' +

            '<div class="flex-col gap-4">' +
              '<div class="surface-card" style="padding:16px;background:var(--surface-muted)">' +
                '<div style="font-size:0.72rem;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;color:var(--text-muted);margin-bottom:10px">Tham số điều khiển</div>' +
                '<div class="flex-col gap-3" id="mg-sliders-box">' +
                  sliders.map(function (s) {
                    return '<div class="slider-row">' +
                      '<label for="mg-' + s.key + '">' + s.label + '</label>' +
                      '<input id="mg-' + s.key + '" type="range" min="' + s.min + '" max="' + s.max + '" step="' + s.step + '" value="' + state[s.key] + '" data-g-slider="' + s.key + '">' +
                      '<span class="slider-val tabular-nums" id="mg-val-' + s.key + '">' + Number(state[s.key]).toFixed(2).replace(/\.00$/, '.0') + '</span>' +
                    '</div>';
                  }).join('') +
                '</div>' +
                '<div class="flex flex-wrap gap-2 mt-4" style="padding-top:12px;border-top:1px solid var(--border)">' +
                  '<button type="button" class="chip-btn ' + (state.showIntegral ? 'active' : '') + '" data-g-toggle="int">Tích phân [a; b]</button>' +
                  '<button type="button" class="chip-btn ' + (state.showTangent ? 'active' : '') + '" data-g-toggle="tan">Tiếp tuyến x₀</button>' +
                '</div>' +
                '<div id="mg-int-box" class="callout callout-info mt-3 ' + (state.showIntegral ? '' : 'hidden') + '" style="flex-direction:column;gap:6px">' +
                  '<div class="flex justify-between w-full"><span id="mg-int-label"></span><strong class="font-mono tabular-nums" id="mg-int-val"></strong></div>' +
                  '<div class="grid-2 w-full">' +
                    '<label for="mg-int-from" style="font-size:0.7rem">Cận dưới (<span id="mg-int-from-v">' + state.intFrom.toFixed(1) + '</span>)<input id="mg-int-from" type="range" min="-4" max="3" step="0.5" value="' + state.intFrom + '" data-g-int="from" style="width:100%"></label>' +
                    '<label for="mg-int-to" style="font-size:0.7rem">Cận trên (<span id="mg-int-to-v">' + state.intTo.toFixed(1) + '</span>)<input id="mg-int-to" type="range" min="-3" max="4" step="0.5" value="' + state.intTo + '" data-g-int="to" style="width:100%"></label>' +
                  '</div>' +
                '</div>' +
                '<div id="mg-tan-box" class="callout callout-warning mt-3 ' + (state.showTangent ? '' : 'hidden') + '" style="flex-direction:column;gap:6px">' +
                  '<div class="flex justify-between w-full"><span>Tiếp điểm x₀ = <span id="mg-tan-x-v">' + state.tangentX.toFixed(1) + '</span></span><strong class="font-mono tabular-nums" id="mg-tan-slope"></strong></div>' +
                  '<label for="mg-tan-x" class="sr-only">Hoành độ tiếp điểm x0</label>' +
                  '<input id="mg-tan-x" type="range" min="-4" max="4" step="0.2" value="' + state.tangentX + '" data-g-tan="x" style="width:100%">' +
                '</div>' +
              '</div>' +

              '<div class="surface-card" style="padding:16px">' +
                '<div style="font-size:0.72rem;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;color:var(--text-muted);margin-bottom:10px">Bảng biến thiên tương tác</div>' +
                '<div class="table-wrap"><table class="bbt-table tabular-nums"><tbody id="mg-bbt-body"></tbody></table></div>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>';

      /* Attach static listeners ONCE (DOM sliders never recreated on input) */
      container.querySelectorAll('[data-g-fam]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          applyDefaults(btn.dataset.gFam);
          buildShell();
          updateView();
        });
      });

      var resetBtn = container.querySelector('[data-g-reset]');
      if (resetBtn) {
        resetBtn.addEventListener('click', function () {
          applyDefaults(state.family);
          buildShell();
          updateView();
        });
      }

      container.querySelectorAll('[data-g-slider]').forEach(function (inp) {
        inp.addEventListener('input', function () {
          var key = inp.dataset.gSlider;
          state[key] = Number(inp.value);
          var valEl = container.querySelector('#mg-val-' + key);
          if (valEl) valEl.textContent = Number(inp.value).toFixed(2).replace(/\.00$/, '.0');
          updateView();
        });
      });

      container.querySelectorAll('[data-g-toggle]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (btn.dataset.gToggle === 'int') {
            state.showIntegral = !state.showIntegral;
            btn.classList.toggle('active', state.showIntegral);
            var ib = container.querySelector('#mg-int-box');
            if (ib) ib.classList.toggle('hidden', !state.showIntegral);
          } else {
            state.showTangent = !state.showTangent;
            btn.classList.toggle('active', state.showTangent);
            var tb = container.querySelector('#mg-tan-box');
            if (tb) tb.classList.toggle('hidden', !state.showTangent);
          }
          updateView();
        });
      });

      container.querySelectorAll('[data-g-int]').forEach(function (inp) {
        inp.addEventListener('input', function () {
          if (inp.dataset.gInt === 'from') {
            state.intFrom = Number(inp.value);
            var fv = container.querySelector('#mg-int-from-v');
            if (fv) fv.textContent = state.intFrom.toFixed(1);
          } else {
            state.intTo = Number(inp.value);
            var tv = container.querySelector('#mg-int-to-v');
            if (tv) tv.textContent = state.intTo.toFixed(1);
          }
          updateView();
        });
      });

      var tanInp = container.querySelector('[data-g-tan]');
      if (tanInp) {
        tanInp.addEventListener('input', function () {
          state.tangentX = Number(tanInp.value);
          var xv = container.querySelector('#mg-tan-x-v');
          if (xv) xv.textContent = state.tangentX.toFixed(1);
          updateView();
        });
      }

      ui.refreshIcons();
    }

    function computeExtrema(xMin, xMax) {
      var extrema = [];
      if (state.family === 'quadratic') {
        if (Math.abs(state.a) > 0.05) {
          var vx = -state.b / (2 * state.a);
          extrema.push({ x: vx, y: evaluate(vx), type: state.a > 0 ? 'min' : 'max' });
        }
      } else if (state.family === 'cubic') {
        if (Math.abs(state.a) > 0.05) {
          var A = 3 * state.a, B = 2 * state.b, C = state.c;
          var disc = B * B - 4 * A * C;
          if (disc > 1e-4) {
            [(-B - Math.sqrt(disc)) / (2 * A), (-B + Math.sqrt(disc)) / (2 * A)]
              .sort(function (u, v) { return u - v; })
              .forEach(function (rx) {
                var sd = 6 * state.a * rx + 2 * state.b;
                extrema.push({ x: rx, y: evaluate(rx), type: sd < 0 ? 'max' : 'min' });
              });
          }
        } else if (Math.abs(state.b) > 0.05) {
          /* Degenerate cubic -> quadratic bx^2 + cx + d */
          var qvx = -state.c / (2 * state.b);
          extrema.push({ x: qvx, y: evaluate(qvx), type: state.b > 0 ? 'min' : 'max' });
        }
      } else if (state.family === 'biquadratic') {
        if (Math.abs(state.a) > 0.05) {
          var roots = [0];
          var inn = -state.b / (2 * state.a);
          if (inn > 0.01) roots.push(-Math.sqrt(inn), Math.sqrt(inn));
          roots.sort(function (u, v) { return u - v; }).forEach(function (rx) {
            var sd = 12 * state.a * rx * rx + 2 * state.b;
            extrema.push({ x: rx, y: evaluate(rx), type: sd < 0 ? 'max' : 'min' });
          });
        } else if (Math.abs(state.b) > 0.05) {
          /* Degenerate biquadratic -> quadratic bx^2 + d */
          extrema.push({ x: 0, y: evaluate(0), type: state.b > 0 ? 'min' : 'max' });
        }
      } else if (state.family === 'trig' && Math.abs(state.a) > 0.05 && Math.abs(state.b) > 0.05) {
        for (var k = -6; k <= 6; k++) {
          var rx = (Math.PI / 2 + k * Math.PI - state.c) / state.b;
          if (rx >= xMin + 0.15 && rx <= xMax - 0.15) {
            var yv = evaluate(rx);
            var sdTrig = -state.a * state.b * state.b * Math.sin(state.b * rx + state.c);
            extrema.push({ x: rx, y: yv, type: sdTrig < 0 ? 'max' : 'min' });
          }
        }
        extrema.sort(function (u, v) { return u.x - v.x; });
      }
      return extrema.filter(function (pt) {
        return pt.x >= xMin && pt.x <= xMax && isFinite(pt.y) && Math.abs(pt.y) <= 15;
      });
    }

    function buildBBT(extrema, asym, edgeErr, isRationalConst) {
      if (edgeErr) {
        return '<tr><th>x</th><td class="text-muted">−∞</td><td class="text-danger" style="font-weight:700">Lỗi miền</td><td class="text-muted">+∞</td></tr>' +
          '<tr><th>y\'</th><td>—</td><td class="font-mono text-danger">||</td><td>—</td></tr>' +
          '<tr><th>y</th><td colspan="3" class="text-muted" style="font-size:0.75rem">' + ui.escapeHtml(edgeErr) + '</td></tr>';
      }

      if (state.family === 'log') {
        var base = getLogBase();
        var logMono = state.a * state.c * Math.log(base);
        var signStr = Math.abs(state.c) < 0.05 || Math.abs(state.a) < 0.05 ? '0' : (logMono > 0 ? '+' : '−');
        if (Math.abs(state.c) < 0.05) {
          var cVal = evaluate(0);
          return '<tr><th>x</th><td class="text-muted">−∞</td><td class="text-muted">+∞</td></tr>' +
            '<tr><th>y\'</th><td class="font-mono text-muted">0</td><td class="font-mono text-muted">0</td></tr>' +
            '<tr><th>y</th><td colspan="2" class="font-mono" style="font-weight:700">' + fmtNum(cVal) + ' (hằng số)</td></tr>';
        }
        var bound = -state.d / state.c;
        var limNearBound = (state.a * Math.log(base) > 0) ? '−∞' : '+∞';
        var limInf = (state.a * Math.log(base) > 0) ? '+∞' : '−∞';
        if (state.c > 0) {
          return '<tr><th>x</th><td class="text-muted">−∞</td><td class="font-mono text-secondary" style="font-weight:700">' + fmtNum(bound) + '</td><td class="text-muted">+∞</td></tr>' +
            '<tr><th>y\'</th><td class="text-muted" style="background:repeating-linear-gradient(45deg,transparent,transparent 4px,var(--border) 4px,var(--border) 5px)">K.XĐ</td><td class="font-mono" style="color:var(--secondary);font-weight:700">||</td><td class="font-mono" style="color:' + (signStr === '+' ? 'var(--success)' : 'var(--danger)') + ';font-weight:700">' + signStr + '</td></tr>' +
            '<tr><th>y</th><td class="text-muted">Không XĐ</td><td class="font-mono text-muted">' + limNearBound + '</td><td class="font-mono text-muted">' + (signStr === '+' ? '↗ ' : '↘ ') + limInf + '</td></tr>';
        }
        return '<tr><th>x</th><td class="text-muted">−∞</td><td class="font-mono text-secondary" style="font-weight:700">' + fmtNum(bound) + '</td><td class="text-muted">+∞</td></tr>' +
          '<tr><th>y\'</th><td class="font-mono" style="color:' + (signStr === '+' ? 'var(--success)' : 'var(--danger)') + ';font-weight:700">' + signStr + '</td><td class="font-mono" style="color:var(--secondary);font-weight:700">||</td><td class="text-muted" style="background:repeating-linear-gradient(45deg,transparent,transparent 4px,var(--border) 4px,var(--border) 5px)">K.XĐ</td></tr>' +
          '<tr><th>y</th><td class="font-mono text-muted">' + limInf + (signStr === '+' ? ' ↗' : ' ↘') + '</td><td class="font-mono text-muted">' + limNearBound + '</td><td class="text-muted">Không XĐ</td></tr>';
      }

      if (state.family === 'exp') {
        var eb = getExpBase();
        var isConstExp = Math.abs(state.a) < 0.05 || Math.abs(eb - 1) < 0.05;
        if (isConstExp) {
          var yConst = state.a + state.d;
          return '<tr><th>x</th><td class="text-muted">−∞</td><td class="text-muted">+∞</td></tr>' +
            '<tr><th>y\'</th><td class="font-mono text-muted">0</td><td class="font-mono text-muted">0</td></tr>' +
            '<tr><th>y</th><td colspan="2" class="font-mono" style="font-weight:700">' + fmtNum(yConst) + ' (hằng số)</td></tr>';
        }
        var incExp = state.a * Math.log(eb) > 0;
        var lLim = eb > 1 ? fmtNum(state.d) : (state.a > 0 ? '+∞' : '−∞');
        var rLim = eb > 1 ? (state.a > 0 ? '+∞' : '−∞') : fmtNum(state.d);
        return '<tr><th>x</th><td class="text-muted">−∞</td><td class="text-muted">+∞</td></tr>' +
          '<tr><th>y\'</th><td colspan="2" class="font-mono" style="color:' + (incExp ? 'var(--success)' : 'var(--danger)') + ';font-weight:700">' + (incExp ? '+' : '−') + '</td></tr>' +
          '<tr><th>y</th><td class="font-mono text-muted">' + lLim + '</td><td class="font-mono text-muted">' + (incExp ? '↗ ' : '↘ ') + rLim + '</td></tr>';
      }

      if (state.family === 'trig') {
        if (Math.abs(state.a) < 0.05 || Math.abs(state.b) < 0.05) {
          return '<tr><th>x</th><td class="text-muted">−∞</td><td class="text-muted">+∞</td></tr>' +
            '<tr><th>y\'</th><td colspan="2" class="font-mono text-muted">0</td></tr>' +
            '<tr><th>y</th><td colspan="2" class="font-mono" style="font-weight:700">' + fmtNum(evaluate(0)) + ' (hằng số)</td></tr>';
        }
        var sampleExt = extrema.slice(0, 3);
        var tx = '<td class="text-muted">−∞</td>';
        var tdy = '<td class="font-mono text-muted">' + (deriv(-4.2) >= 0 ? '+' : '−') + '</td>';
        var ty = '<td class="text-muted">Tuần hoàn</td>';
        sampleExt.forEach(function (pt) {
          tx += '<td class="font-mono" style="color:var(--primary);font-weight:700">' + pt.x.toFixed(1) + '</td>';
          var nextD = deriv(pt.x + 0.15);
          tdy += '<td class="font-mono text-muted">0 ' + (nextD >= 0 ? '+' : '−') + '</td>';
          ty += '<td class="font-mono" style="font-weight:700">' + pt.y.toFixed(1) + '<div style="font-size:0.65rem;color:var(--text-muted)">' + (pt.type === 'max' ? 'CĐ' : 'CT') + '</div></td>';
        });
        tx += '<td class="text-muted">+∞</td>';
        tdy += '<td class="font-mono text-muted">…</td>';
        ty += '<td class="text-muted">Tuần hoàn</td>';
        return '<tr><th>x</th>' + tx + '</tr><tr><th>y\'</th>' + tdy + '</tr><tr><th>y</th>' + ty + '</tr>';
      }

      if (isRationalConst && asym) {
        return '<tr><th>x</th><td class="text-muted">−∞</td><td class="font-mono" style="color:var(--secondary);font-weight:700">' + asym.v.toFixed(1) + '</td><td class="text-muted">+∞</td></tr>' +
          '<tr><th>y\'</th><td class="font-mono text-muted">0</td><td class="font-mono" style="color:var(--secondary);font-weight:700">||</td><td class="font-mono text-muted">0</td></tr>' +
          '<tr><th>y</th><td class="font-mono">' + fmtNum(asym.h) + '</td><td style="font-size:0.65rem;color:var(--secondary);font-weight:700">K.XĐ (ad=bc)</td><td class="font-mono">' + fmtNum(asym.h) + '</td></tr>';
      }

      var leftY = '−∞', rightY = '+∞';
      var leftDy = deriv(-3.5), rightDy = deriv(3.5);
      if (asym) {
        leftY = fmtNum(asym.h);
        rightY = fmtNum(asym.h);
        leftDy = deriv(asym.v - 1);
        rightDy = deriv(asym.v + 1);
      } else if (state.family === 'rational') {
        var slopeR = state.a / state.d;
        if (Math.abs(slopeR) < 0.05) {
          leftY = rightY = fmtNum(state.b / state.d);
          leftDy = rightDy = 0;
        } else {
          leftY = slopeR > 0 ? '−∞' : '+∞';
          rightY = slopeR > 0 ? '+∞' : '−∞';
        }
      } else if (state.family === 'quadratic' || (state.family === 'cubic' && Math.abs(state.a) <= 0.05) || (state.family === 'biquadratic' && Math.abs(state.a) <= 0.05)) {
        var qLead = state.family === 'quadratic' ? state.a : state.b;
        if (Math.abs(qLead) > 0.05) {
          leftY = qLead > 0 ? '+∞' : '−∞';
          rightY = qLead > 0 ? '+∞' : '−∞';
        } else {
          var slopeL = state.family === 'quadratic' ? state.b : (state.family === 'cubic' ? state.c : 0);
          if (Math.abs(slopeL) < 0.05) {
            leftY = rightY = fmtNum(evaluate(0));
            leftDy = rightDy = 0;
          } else {
            leftY = slopeL > 0 ? '−∞' : '+∞';
            rightY = slopeL > 0 ? '+∞' : '−∞';
          }
        }
      } else if (state.family === 'cubic' && Math.abs(state.a) > 0.05) {
        leftY = state.a > 0 ? '−∞' : '+∞';
        rightY = state.a > 0 ? '+∞' : '−∞';
      } else if (state.family === 'biquadratic' && Math.abs(state.a) > 0.05) {
        leftY = state.a > 0 ? '+∞' : '−∞';
        rightY = state.a > 0 ? '+∞' : '−∞';
      } else {
        leftY = evaluate(-4) < 0 ? '−∞' : '+∞';
        rightY = evaluate(4) < 0 ? '−∞' : '+∞';
      }

      var bbtX = '<td class="text-muted">−∞</td>';
      var bbtDy = '<td class="font-mono" style="color:' + (leftDy >= 0 ? 'var(--success)' : 'var(--danger)') + ';font-weight:700">' + (Math.abs(leftDy) < 1e-4 ? '0' : (leftDy >= 0 ? '+' : '−')) + '</td>';
      var bbtY = '<td class="text-muted">' + leftY + '</td>';
      extrema.forEach(function (pt) {
        bbtX += '<td class="font-mono" style="color:var(--primary);font-weight:700">' + pt.x.toFixed(1) + '</td>';
        var nextD = deriv(pt.x + 0.15);
        bbtDy += '<td class="font-mono text-muted">0 ' + (nextD >= 0 ? '+' : '−') + '</td>';
        bbtY += '<td class="font-mono" style="font-weight:700">' + pt.y.toFixed(1) + '<div style="font-size:0.65rem;color:var(--text-muted)">' + (pt.type === 'max' ? 'CĐ' : 'CT') + '</div></td>';
      });
      if (asym) {
        var det = state.a * state.d - state.b * state.c;
        var asymLeftArrow = det > 0 ? '+∞' : '−∞';
        var asymRightArrow = det > 0 ? '−∞' : '+∞';
        bbtX += '<td class="font-mono" style="color:var(--secondary);font-weight:700">' + asym.v.toFixed(1) + '</td>';
        bbtDy += '<td class="font-mono" style="color:var(--secondary);font-weight:700">||</td>';
        bbtY += '<td style="font-size:0.68rem;color:var(--secondary);font-weight:700">' + asymLeftArrow + ' || ' + asymRightArrow + '</td>';
      }
      bbtX += '<td class="text-muted">+∞</td>';
      bbtDy += '<td class="font-mono" style="color:' + (rightDy >= 0 ? 'var(--primary)' : 'var(--danger)') + ';font-weight:700">' + (Math.abs(rightDy) < 1e-4 ? '0' : (rightDy >= 0 ? '+' : '−')) + '</td>';
      bbtY += '<td class="text-muted">' + rightY + '</td>';

      return '<tr><th>x</th>' + bbtX + '</tr><tr><th>y\'</th>' + bbtDy + '</tr><tr><th>y</th>' + bbtY + '</tr>';
    }

    function updateView() {
      var W = 560, H = 340, xMin = -5, xMax = 5, yMin = -5, yMax = 5;
      var sx = function (x) { return ((x - xMin) / (xMax - xMin)) * W; };
      var sy = function (y) { return H - ((y - yMin) / (yMax - yMin)) * H; };

      var edgeErr = checkEdgeError();
      var alertEl = container.querySelector('#mg-edge-alert');
      if (alertEl) {
        if (edgeErr) {
          alertEl.textContent = edgeErr;
          alertEl.classList.remove('hidden');
        } else {
          alertEl.classList.add('hidden');
        }
      }

      var formulaEl = container.querySelector('#mg-formula-box');
      if (formulaEl) formulaEl.innerHTML = ui.renderMathBlock(formulaLatex());

      var isRationalConst = state.family === 'rational' && Math.abs(state.c) >= 0.05 && Math.abs(state.a * state.d - state.b * state.c) < 1e-4;
      var asym = (state.family === 'rational' && Math.abs(state.c) >= 0.05)
        ? { v: -state.d / state.c, h: state.a / state.c }
        : null;

      var metaEl = container.querySelector('#mg-meta-badges');
      if (metaEl) {
        if (edgeErr) {
          metaEl.innerHTML = '<span class="badge badge-rose">Tham số không hợp lệ</span>';
        } else if (isRationalConst && asym) {
          metaEl.innerHTML = '<span class="badge badge-amber">Hàm hằng y = ' + asym.h.toFixed(1) + ' (ad − bc = 0, bỏ tiệm cận)</span>';
        } else if (asym) {
          metaEl.innerHTML = '<span class="badge badge-violet">TCĐ: x = ' + asym.v.toFixed(1) + '</span><span class="badge badge-emerald">TCN: y = ' + asym.h.toFixed(1) + '</span>';
        } else if (state.family === 'log' && Math.abs(state.c) >= 0.05) {
          var bnd = -state.d / state.c;
          var domText = state.c > 0 ? '(' + bnd.toFixed(1) + '; +∞)' : '(−∞; ' + bnd.toFixed(1) + ')';
          metaEl.innerHTML = '<span class="badge badge-indigo">TXĐ: ' + domText + '</span>';
        } else {
          metaEl.innerHTML = '';
        }
      }

      /* Grid */
      var gridHtml = '';
      for (var n = -5; n <= 5; n++) {
        if (n !== 0) {
          gridHtml += '<line x1="' + sx(n) + '" y1="0" x2="' + sx(n) + '" y2="' + H + '" stroke="var(--grid-line)" stroke-width="1"/>';
          gridHtml += '<line x1="0" y1="' + sy(n) + '" x2="' + W + '" y2="' + sy(n) + '" stroke="var(--grid-line)" stroke-width="1"/>';
          if (n % 2 === 0) {
            gridHtml += '<text x="' + sx(n) + '" y="' + (sy(0) + 14) + '" text-anchor="middle" font-size="10" fill="var(--text-muted)">' + n + '</text>';
            gridHtml += '<text x="' + (sx(0) - 8) + '" y="' + (sy(n) + 3) + '" text-anchor="end" font-size="10" fill="var(--text-muted)">' + n + '</text>';
          }
        }
      }

      /* Curve paths */
      var segs = [];
      if (!edgeErr) {
        var cur = '';
        var prevY = NaN;
        for (var i = 0; i <= 480; i++) {
          var x = xMin + (i / 480) * (xMax - xMin);
          var y = evaluate(x);
          if (!isFinite(y) || Math.abs(y) > 25 || (isFinite(prevY) && Math.abs(y - prevY) > 15)) {
            if (cur) { segs.push(cur); cur = ''; }
            prevY = NaN;
            continue;
          }
          cur += (cur ? ' L ' : 'M ') + sx(x).toFixed(1) + ' ' + sy(y).toFixed(1);
          prevY = y;
        }
        if (cur) segs.push(cur);
      }

      /* Asymptote lines (only when valid and NOT rational constant) */
      var asymHtml = '';
      if (!edgeErr && asym && !isRationalConst) {
        asymHtml = '<line x1="' + sx(asym.v) + '" y1="0" x2="' + sx(asym.v) + '" y2="' + H + '" stroke="#7C3AED" stroke-width="1.6" stroke-dasharray="6 4"/>' +
          '<line x1="0" y1="' + sy(asym.h) + '" x2="' + W + '" y2="' + sy(asym.h) + '" stroke="#10B981" stroke-width="1.6" stroke-dasharray="6 4"/>';
      } else if (!edgeErr && state.family === 'log' && Math.abs(state.c) >= 0.05) {
        var logBound = -state.d / state.c;
        if (logBound >= xMin && logBound <= xMax) {
          asymHtml = '<line x1="' + sx(logBound) + '" y1="0" x2="' + sx(logBound) + '" y2="' + H + '" stroke="#7C3AED" stroke-width="1.5" stroke-dasharray="5 4"/>';
        }
      }

      /* Integral area */
      var intHtml = '';
      var intVal = 0;
      var intValid = false;
      if (state.showIntegral && !edgeErr) {
        var lo = Math.min(state.intFrom, state.intTo);
        var hi = Math.max(state.intFrom, state.intTo);
        if (hi - lo >= 0.05) {
          var steps = 100;
          var dx = (hi - lo) / steps;
          var sum = 0;
          var validPts = 0;
          var dStr = 'M ' + sx(lo).toFixed(1) + ' ' + sy(0).toFixed(1);
          for (var j = 0; j <= steps; j++) {
            var xi = lo + j * dx;
            var yi = evaluate(xi);
            var cy = isFinite(yi) ? Math.max(-12, Math.min(12, yi)) : 0;
            dStr += ' L ' + sx(xi).toFixed(1) + ' ' + sy(cy).toFixed(1);
            var w = (j === 0 || j === steps) ? 1 : (j % 2 === 0 ? 2 : 4);
            if (isFinite(yi)) { sum += w * yi; validPts++; }
          }
          dStr += ' L ' + sx(hi).toFixed(1) + ' ' + sy(0).toFixed(1) + ' Z';
          if (validPts > 2) {
            intVal = (sum * dx) / 3;
            intValid = true;
            intHtml = '<path d="' + dStr + '" fill="rgba(79,70,229,0.22)" stroke="rgba(79,70,229,0.55)" stroke-width="1"/>';
          }
        }
      }

      /* Extrema with overlap avoidance (< 0.4 apart) */
      var extrema = edgeErr ? [] : computeExtrema(xMin, xMax);
      var extHtml = '';
      var lastLabelX = -999;
      var lastLabelY = -999;
      extrema.forEach(function (pt, idx) {
        var col = pt.type === 'max' ? '#10B981' : '#7C3AED';
        var px = sx(pt.x);
        var py = sy(pt.y);
        var baseOffset = pt.type === 'max' ? -10 : 16;
        if (Math.abs(pt.x - lastLabelX) < 0.4 || (Math.abs(px - sx(lastLabelX)) < 75 && Math.abs(py + baseOffset - lastLabelY) < 16)) {
          baseOffset = pt.type === 'max' ? (idx % 2 === 0 ? -22 : -10) : (idx % 2 === 0 ? 28 : 16);
        }
        var ty = Math.max(12, Math.min(H - 6, py + baseOffset));
        lastLabelX = pt.x;
        lastLabelY = ty;
        extHtml += '<circle cx="' + px.toFixed(1) + '" cy="' + py.toFixed(1) + '" r="5.5" fill="' + col + '" stroke="#fff" stroke-width="2"/>' +
          '<text x="' + px.toFixed(1) + '" y="' + ty.toFixed(1) + '" text-anchor="middle" font-size="10" font-weight="700" fill="' + col + '">' +
          (pt.type === 'max' ? 'CĐ' : 'CT') + ' (' + pt.x.toFixed(1) + '; ' + pt.y.toFixed(1) + ')</text>';
      });

      /* Tangent line */
      var tanHtml = '';
      var tanSlope = NaN;
      if (state.showTangent && !edgeErr) {
        var y0 = evaluate(state.tangentX);
        var m = deriv(state.tangentX);
        tanSlope = m;
        if (isFinite(y0) && isFinite(m)) {
          var x1 = state.tangentX - 2.2, x2 = state.tangentX + 2.2;
          tanHtml = '<line x1="' + sx(x1) + '" y1="' + sy(y0 + m * (x1 - state.tangentX)) + '" x2="' + sx(x2) + '" y2="' + sy(y0 + m * (x2 - state.tangentX)) + '" stroke="#F59E0B" stroke-width="2" stroke-dasharray="5 3"/>' +
            '<circle cx="' + sx(state.tangentX) + '" cy="' + sy(y0) + '" r="5" fill="#F59E0B" stroke="#fff" stroke-width="1.5"/>';
        }
      }

      /* Update SVG */
      var svgWrap = container.querySelector('#mg-svg-wrap');
      if (svgWrap) {
        svgWrap.innerHTML =
          '<svg viewBox="0 0 ' + W + ' ' + H + '" style="display:block;width:100%;height:auto" role="img" aria-label="Đồ thị hàm số">' +
            gridHtml +
            '<line x1="0" y1="' + sy(0) + '" x2="' + W + '" y2="' + sy(0) + '" stroke="var(--grid-axis)" stroke-width="1.6"/>' +
            '<line x1="' + sx(0) + '" y1="0" x2="' + sx(0) + '" y2="' + H + '" stroke="var(--grid-axis)" stroke-width="1.6"/>' +
            '<text x="' + (W - 14) + '" y="' + (sy(0) - 8) + '" font-size="11" font-weight="700" fill="var(--text)">x</text>' +
            '<text x="' + (sx(0) + 10) + '" y="14" font-size="11" font-weight="700" fill="var(--text)">y</text>' +
            intHtml + asymHtml +
            segs.map(function (d) { return '<path d="' + d + '" fill="none" stroke="#4F46E5" stroke-width="2.8" stroke-linecap="round"/>'; }).join('') +
            tanHtml + extHtml +
          '</svg>';
      }

      /* Update integral & tangent readouts */
      var intLbl = container.querySelector('#mg-int-label');
      var intValEl = container.querySelector('#mg-int-val');
      if (intLbl) intLbl.innerHTML = ui.renderMathInText('$\\int_{' + state.intFrom.toFixed(1) + '}^{' + state.intTo.toFixed(1) + '} f(x)\\,dx$');
      if (intValEl) intValEl.textContent = intValid ? ('≈ ' + intVal.toFixed(2)) : '—';

      var tanSlopeEl = container.querySelector('#mg-tan-slope');
      if (tanSlopeEl) tanSlopeEl.textContent = 'f\'(x₀) = ' + (isFinite(tanSlope) ? tanSlope.toFixed(2) : '—');

      /* Update BBT */
      var bbtBody = container.querySelector('#mg-bbt-body');
      if (bbtBody) bbtBody.innerHTML = buildBBT(extrema, asym, edgeErr, isRationalConst);
    }

    buildShell();
    updateView();
  }

  window.MathViz.graph2d = { mount: mountFunctionGrapher };
})();

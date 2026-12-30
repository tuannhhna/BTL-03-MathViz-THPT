/* ============================================================================
   MathViz THPT — Shared Pages Controllers
   login.html, register.html, forgot-password.html, profile.html,
   settings.html, notifications.html, 403.html, 404.html
   ============================================================================ */
window.MathVizShared = {
  initLogin: function () {
    document.addEventListener('DOMContentLoaded', function () {
      var MV = window.MathViz;
      var ui = MV.ui;
      ui.refreshIcons();

      var form = document.getElementById('login-form');
      var emailInp = document.getElementById('login-email');
      var passInp = document.getElementById('login-pass');
      var passToggle = document.getElementById('login-pass-toggle');
      var errBox = document.getElementById('login-err');
      var refToggle = document.getElementById('login-ref-toggle');
      var refBox = document.getElementById('login-ref-box');
      var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (passToggle && passInp) {
        passToggle.addEventListener('click', function () {
          var isHidden = passInp.type === 'password';
          passInp.type = isHidden ? 'text' : 'password';
          passToggle.setAttribute('aria-label', isHidden ? 'Ẩn mật khẩu' : 'Hiện mật khẩu');
          passToggle.setAttribute('aria-pressed', isHidden ? 'true' : 'false');
          passToggle.innerHTML = '<i data-lucide="' + (isHidden ? 'eye-off' : 'eye') + '"></i>';
          ui.refreshIcons();
        });
      }

      if (refToggle && refBox) {
        refToggle.addEventListener('click', function () {
          refBox.classList.toggle('hidden');
        });
      }

      function attemptLogin(emailVal, passVal) {
        errBox.classList.add('hidden');
        var email = String(emailVal || '').trim();
        var pass = String(passVal || '');
        if (!email || !pass) {
          errBox.textContent = 'Vui lòng nhập đầy đủ email và mật khẩu.';
          errBox.classList.remove('hidden');
          return;
        }
        if (!emailRegex.test(email)) {
          errBox.textContent = 'Địa chỉ email chưa đúng định dạng (ví dụ: hocsinh.a@mathviz.edu.vn).';
          errBox.classList.remove('hidden');
          return;
        }
        var res = MV.auth.login(email, pass);
        if (!res.ok) {
          errBox.textContent = res.error;
          errBox.classList.remove('hidden');
          return;
        }
        if (MV.api && typeof MV.api.logActivity === 'function') {
          MV.api.logActivity({
            actorId: res.user.id,
            actorName: res.user.name,
            actorRole: res.user.role,
            action: 'LOGIN',
            targetType: 'user',
            targetId: res.user.id,
            detail: 'Đăng nhập thành công vào hệ thống',
          }).catch(function () {});
        }
        ui.toast('Xin chào, ' + res.user.name + '!', 'success');
        var redir = ui.getQueryParam('redirect');
        window.location.href = redir ? decodeURIComponent(redir) : MV.auth.getHomeUrlForRole(res.user.role);
      }

      document.querySelectorAll('[data-fill-acc]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          errBox.classList.add('hidden');
          emailInp.value = btn.dataset.email || '';
          passInp.value = btn.dataset.pass || '';
          emailInp.focus();
        });
      });

      document.querySelectorAll('[data-test-blocked]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          emailInp.value = btn.dataset.email || '';
          passInp.value = btn.dataset.pass || '';
          attemptLogin(emailInp.value, passInp.value);
        });
      });

      form.addEventListener('submit', function (e) {
        e.preventDefault();
        attemptLogin(emailInp.value, passInp.value);
      });
    });
  },

  initRegister: function () {
    document.addEventListener('DOMContentLoaded', async function () {
      var MV = window.MathViz;
      var ui = MV.ui;
      ui.refreshIcons();

      var form = document.getElementById('reg-form');
      var errBox = document.getElementById('reg-err');
      var disabledNotice = document.getElementById('reg-disabled-notice');
      var submitBtn = document.getElementById('reg-submit-btn');

      async function getSettingsSafe() {
        try {
          if (MV.api && typeof MV.api.getSiteSettings === 'function') {
            return await MV.api.getSiteSettings();
          }
        } catch (e) {}
        var db = MV.api && typeof MV.api.readDbSync === 'function' ? MV.api.readDbSync() : {};
        return db.siteSettings || {};
      }

      function applyRegistrationLock(isAllowed) {
        var locked = isAllowed === false;
        if (disabledNotice) disabledNotice.classList.toggle('hidden', !locked);
        if (form) {
          form.querySelectorAll('input, select, button').forEach(function (el) {
            el.disabled = locked;
          });
        }
        if (submitBtn) submitBtn.disabled = locked;
      }

      var initialSettings = await getSettingsSafe();
      applyRegistrationLock(initialSettings.allowPublicRegistration);

      form.addEventListener('submit', async function (e) {
        e.preventDefault();
        errBox.classList.add('hidden');

        var currentSettings = await getSettingsSafe();
        if (currentSettings.allowPublicRegistration === false) {
          applyRegistrationLock(false);
          errBox.textContent = 'Đăng ký tài khoản công khai hiện đang bị khóa bởi Quản trị viên.';
          errBox.classList.remove('hidden');
          return;
        }

        var name = document.getElementById('reg-name').value.trim();
        var email = document.getElementById('reg-email').value.trim();
        var pass = document.getElementById('reg-pass').value;
        var passConfirm = document.getElementById('reg-pass-confirm').value;
        var role = document.getElementById('reg-role').value;
        var cls = document.getElementById('reg-class').value.trim();

        if (name.length < 3) {
          errBox.textContent = 'Họ tên cần ít nhất 3 ký tự.';
          errBox.classList.remove('hidden');
          return;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          errBox.textContent = 'Email chưa đúng định dạng.';
          errBox.classList.remove('hidden');
          return;
        }
        if (pass.length < 6) {
          errBox.textContent = 'Mật khẩu tối thiểu 6 ký tự.';
          errBox.classList.remove('hidden');
          return;
        }
        if (pass !== passConfirm) {
          errBox.textContent = 'Mật khẩu xác nhận không khớp.';
          errBox.classList.remove('hidden');
          return;
        }

        try {
          var isTeacher = role === 'teacher';
          var created = await MV.api.createUser({
            name: name,
            email: email,
            password: pass,
            role: isTeacher ? 'teacher' : 'student',
            status: isTeacher ? 'pending' : 'active',
            className: cls || (isTeacher ? 'Tổ Toán THPT' : 'Lớp 12A1'),
          });

          if (isTeacher && MV.api && typeof MV.api.createNotification === 'function') {
            await MV.api.createNotification({
              userId: null,
              targetRole: 'admin',
              title: 'Tài khoản Giáo viên mới chờ duyệt',
              message: name + ' (' + email + ') vừa đăng ký tài khoản Giáo viên và đang chờ phê duyệt.',
              type: 'warning',
              read: false,
              link: 'admin-users.html',
            });
          }

          if (MV.api && typeof MV.api.logActivity === 'function') {
            await MV.api.logActivity({
              actorId: created.id,
              actorName: created.name,
              actorRole: created.role,
              action: isTeacher ? 'REGISTER_TEACHER_PENDING' : 'REGISTER_STUDENT',
              targetType: 'user',
              targetId: created.id,
              detail: isTeacher
                ? 'Đăng ký tài khoản Giáo viên chờ duyệt: ' + email
                : 'Đăng ký tài khoản Học sinh mới: ' + email,
            }).catch(function () {});
          }

          ui.toast(
            isTeacher ? 'Đã đăng ký! Tài khoản Giáo viên đang chờ Admin duyệt.' : 'Đăng ký thành công!',
            'success'
          );
          setTimeout(function () { window.location.href = 'login.html'; }, 800);
        } catch (err) {
          errBox.textContent = err.message;
          errBox.classList.remove('hidden');
        }
      });
    });
  },

  initForgotPassword: function () {
    document.addEventListener('DOMContentLoaded', function () {
      var MV = window.MathViz;
      var ui = MV.ui;
      ui.refreshIcons();

      var step = 1;
      var foundUser = null;
      var form = document.getElementById('fp-form');
      var errBox = document.getElementById('fp-err');
      var stepText = document.getElementById('fp-step-label');
      var btn = document.getElementById('fp-submit-btn');

      form.addEventListener('submit', async function (e) {
        e.preventDefault();
        errBox.classList.add('hidden');

        if (step === 1) {
          var em = document.getElementById('fp-email').value.trim().toLowerCase();
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) {
            errBox.textContent = 'Email chưa hợp lệ.';
            errBox.classList.remove('hidden');
            return;
          }
          try {
            var users = await MV.api.getUsers();
            foundUser = users.find(function (u) { return u.email && u.email.toLowerCase() === em; }) || null;
          } catch (err) {
            errBox.textContent = err.message || 'Không thể kiểm tra email từ hệ thống.';
            errBox.classList.remove('hidden');
            return;
          }
          if (!foundUser) {
            errBox.textContent = 'Không tìm thấy tài khoản nào đăng ký với email này.';
            errBox.classList.remove('hidden');
            return;
          }
          step = 2;
          document.getElementById('fp-s1').classList.add('hidden');
          document.getElementById('fp-s2').classList.remove('hidden');
          stepText.textContent = 'Bước 2/3: Nhập mã OTP xác thực cho ' + foundUser.email + '.';
          btn.textContent = 'Xác nhận OTP';
          ui.toast('Mã OTP mô phỏng là: 202503', 'info');
        } else if (step === 2) {
          if (document.getElementById('fp-otp').value.trim() !== '202503') {
            errBox.textContent = 'Sai OTP. Hãy nhập mã mô phỏng: 202503';
            errBox.classList.remove('hidden');
            return;
          }
          step = 3;
          document.getElementById('fp-s2').classList.add('hidden');
          document.getElementById('fp-s3').classList.remove('hidden');
          stepText.textContent = 'Bước 3/3: Thiết lập mật khẩu mới.';
          btn.textContent = 'Cập nhật mật khẩu';
        } else {
          var newPass = document.getElementById('fp-pass').value;
          var confirmPass = document.getElementById('fp-pass-confirm').value;
          if (newPass.length < 6) {
            errBox.textContent = 'Mật khẩu mới tối thiểu 6 ký tự.';
            errBox.classList.remove('hidden');
            return;
          }
          if (newPass !== confirmPass) {
            errBox.textContent = 'Mật khẩu xác nhận chưa khớp.';
            errBox.classList.remove('hidden');
            return;
          }
          try {
            await MV.api.updateUser(foundUser.id, { password: newPass });
            if (MV.api && typeof MV.api.logActivity === 'function') {
              await MV.api.logActivity({
                actorId: foundUser.id,
                actorName: foundUser.name,
                actorRole: foundUser.role,
                action: 'RESET_PASSWORD',
                targetType: 'user',
                targetId: foundUser.id,
                detail: 'Đặt lại mật khẩu mới qua quy trình OTP mô phỏng',
              }).catch(function () {});
            }
            ui.toast('Đã cập nhật mật khẩu mới thành công! Bạn có thể đăng nhập ngay.', 'success');
            setTimeout(function () { window.location.href = 'login.html'; }, 700);
          } catch (err) {
            errBox.textContent = err.message || 'Không thể lưu mật khẩu mới.';
            errBox.classList.remove('hidden');
          }
        }
      });
    });
  },

  initProfile: function () {
    document.addEventListener('DOMContentLoaded', function () {
      var MV = window.MathViz;
      if (!MV.auth.enforcePageAccess('profile.html')) return;
      var ui = MV.ui;
      var sessionUser = MV.auth.getCurrentUser();
      ui.mountPublicLayout('profile');

      var stateHost = document.getElementById('pf-state-host');
      var pfRoot = document.getElementById('pf-root');
      var avatarEl = document.getElementById('pf-avatar');
      var nameInp = document.getElementById('pf-name');
      var classInp = document.getElementById('pf-class');
      var targetWrap = document.getElementById('pf-target-wrap');
      var targetInp = document.getElementById('pf-target');
      var avatarUrlInp = document.getElementById('pf-avatar-url');
      var initialsPreview = document.getElementById('pf-initials-preview');
      var swatches = document.querySelectorAll('[data-avatar-color]');

      var loadedUser = null;
      var selectedColor = '#4f46e5';

      function computeInitials(fullName) {
        var parts = String(fullName || '').trim().split(/\s+/).filter(Boolean);
        if (parts.length === 0) return 'MV';
        if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
        return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
      }

      function renderAvatarPreview() {
        var initials = computeInitials(nameInp.value || (loadedUser && loadedUser.name));
        if (initialsPreview) initialsPreview.textContent = initials;
        var url = (avatarUrlInp.value || '').trim();
        if (url && /^(https?:\/\/|data:image\/)/i.test(url)) {
          avatarEl.style.background = 'var(--surface-muted)';
          avatarEl.innerHTML = '<img src="' + ui.escapeHtml(url) + '" alt="Ảnh đại diện" style="width:100%;height:100%;object-fit:cover">';
        } else {
          avatarEl.style.background = selectedColor || '#4f46e5';
          avatarEl.textContent = initials;
        }
        swatches.forEach(function (sw) {
          sw.classList.toggle('is-active', sw.dataset.avatarColor === selectedColor);
        });
      }

      function populateUser(u) {
        loadedUser = u;
        selectedColor = u.avatarColor || '#4f46e5';
        document.getElementById('pf-display-name').textContent = u.name;
        document.getElementById('pf-display-email').textContent = u.email;
        document.getElementById('pf-role-badge').textContent = ui.getRoleLabel(u.role);
        document.getElementById('pf-status-badge').textContent = ui.getStatusLabel(u.status);
        document.getElementById('pf-date-badge').textContent = 'Tham gia: ' + ui.formatDateVN(u.createdAt);
        nameInp.value = u.name || '';
        classInp.value = u.className || '';
        avatarUrlInp.value = u.avatarUrl || '';
        if (u.role === 'student') {
          targetWrap.classList.remove('hidden');
          targetInp.value = u.targetScore != null ? u.targetScore : 9.0;
        } else {
          targetWrap.classList.add('hidden');
        }
        renderAvatarPreview();
      }

      async function load() {
        pfRoot.classList.add('hidden');
        stateHost.innerHTML = ui.renderLoadingSkeleton(2);
        try {
          var users = await MV.api.getUsers();
          var found = users.find(function (u) { return u.id === sessionUser.id; });
          if (!found) {
            stateHost.innerHTML = ui.renderEmptyState('Không tìm thấy dữ liệu hồ sơ', 'Chế độ dữ liệu rỗng đang bật hoặc tài khoản chưa được đồng bộ.');
            ui.refreshIcons();
            return;
          }
          stateHost.innerHTML = '';
          pfRoot.classList.remove('hidden');
          populateUser(found);
          ui.refreshIcons();
        } catch (err) {
          stateHost.innerHTML = ui.renderErrorState(err.message, 'pf-retry');
          var retryBtn = document.getElementById('pf-retry');
          if (retryBtn) retryBtn.addEventListener('click', load);
          ui.refreshIcons();
        }
      }

      swatches.forEach(function (sw) {
        sw.addEventListener('click', function () {
          selectedColor = sw.dataset.avatarColor || '#4f46e5';
          renderAvatarPreview();
        });
      });
      nameInp.addEventListener('input', renderAvatarPreview);
      avatarUrlInp.addEventListener('input', renderAvatarPreview);

      var avatarFileInp = document.getElementById('pf-avatar-file');
      var avatarClearBtn = document.getElementById('pf-avatar-clear');
      if (avatarFileInp) {
        avatarFileInp.addEventListener('change', function () {
          var file = avatarFileInp.files && avatarFileInp.files[0];
          if (!file) return;
          if (!file.type || file.type.indexOf('image/') !== 0) {
            ui.toast('Vui lòng chọn đúng tệp hình ảnh (PNG, JPG, WebP…).', 'error');
            avatarFileInp.value = '';
            return;
          }
          if (file.size > 5 * 1024 * 1024) {
            ui.toast('Ảnh quá lớn (tối đa 5MB). Vui lòng chọn ảnh nhẹ hơn.', 'error');
            avatarFileInp.value = '';
            return;
          }
          var reader = new FileReader();
          reader.onload = function (ev) {
            var img = new Image();
            img.onload = function () {
              var maxDim = 256;
              var w = img.width;
              var h = img.height;
              if (w > maxDim || h > maxDim) {
                var ratio = Math.min(maxDim / w, maxDim / h);
                w = Math.round(w * ratio);
                h = Math.round(h * ratio);
              }
              var canvas = document.createElement('canvas');
              canvas.width = w;
              canvas.height = h;
              var ctx = canvas.getContext('2d');
              ctx.drawImage(img, 0, 0, w, h);
              avatarUrlInp.value = canvas.toDataURL('image/jpeg', 0.85);
              renderAvatarPreview();
              ui.toast('Đã nạp ảnh đại diện. Nhấn "Lưu thay đổi" để áp dụng.', 'info');
            };
            img.onerror = function () {
              ui.toast('Không thể đọc hình ảnh này. Vui lòng thử ảnh khác.', 'error');
            };
            img.src = ev.target.result;
          };
          reader.readAsDataURL(file);
        });
      }
      if (avatarClearBtn) {
        avatarClearBtn.addEventListener('click', function () {
          avatarUrlInp.value = '';
          if (avatarFileInp) avatarFileInp.value = '';
          renderAvatarPreview();
        });
      }

      document.getElementById('pf-form').addEventListener('submit', async function (e) {
        e.preventDefault();
        if (!loadedUser) return;
        var n = nameInp.value.trim();
        var url = avatarUrlInp.value.trim();
        if (n.length < 2) {
          ui.toast('Tên hiển thị cần ít nhất 2 ký tự.', 'error');
          return;
        }
        if (url && !/^(https?:\/\/|data:image\/)/i.test(url)) {
          ui.toast('URL ảnh đại diện phải bắt đầu bằng http://, https:// hoặc data:image/.', 'error');
          return;
        }
        var initials = computeInitials(n);
        try {
          var patch = {
            name: n,
            className: classInp.value.trim() || loadedUser.className,
            avatarInitials: initials,
            avatarColor: selectedColor,
            avatarUrl: url || '',
          };
          if (loadedUser.role === 'student') {
            var parsedScore = Number(targetInp.value);
            patch.targetScore = isNaN(parsedScore) ? 8.0 : Math.min(10, Math.max(0, parsedScore));
          }
          var updated = await MV.api.updateUser(loadedUser.id, patch);
          populateUser(updated);
          document.dispatchEvent(new CustomEvent('mathviz:profilechange', { detail: updated }));
          if (MV.api && typeof MV.api.logActivity === 'function') {
            MV.api.logActivity({
              actorId: updated.id,
              actorName: updated.name,
              actorRole: updated.role,
              action: 'UPDATE_PROFILE',
              targetType: 'user',
              targetId: updated.id,
              detail: 'Cập nhật thông tin hồ sơ cá nhân',
            }).catch(function () {});
          }
          ui.toast('Đã cập nhật hồ sơ cá nhân!', 'success');
        } catch (err) {
          ui.toast(err.message || 'Không thể lưu hồ sơ.', 'error');
        }
      });

      var passForm = document.getElementById('pf-pass-form');
      var passErr = document.getElementById('pf-pass-err');
      passForm.addEventListener('submit', async function (e) {
        e.preventDefault();
        if (!loadedUser) return;
        passErr.classList.add('hidden');
        var oldPass = document.getElementById('pf-old-pass').value;
        var newPass = document.getElementById('pf-new-pass').value;
        var confirmPass = document.getElementById('pf-confirm-pass').value;

        if (!oldPass) {
          passErr.textContent = 'Vui lòng nhập mật khẩu hiện tại.';
          passErr.classList.remove('hidden');
          return;
        }
        if (oldPass !== loadedUser.password) {
          passErr.textContent = 'Mật khẩu hiện tại chưa chính xác.';
          passErr.classList.remove('hidden');
          return;
        }
        if (newPass.length < 6) {
          passErr.textContent = 'Mật khẩu mới tối thiểu 6 ký tự.';
          passErr.classList.remove('hidden');
          return;
        }
        if (newPass !== confirmPass) {
          passErr.textContent = 'Mật khẩu mới xác nhận không khớp.';
          passErr.classList.remove('hidden');
          return;
        }
        if (newPass === oldPass) {
          passErr.textContent = 'Mật khẩu mới phải khác mật khẩu hiện tại.';
          passErr.classList.remove('hidden');
          return;
        }

        try {
          loadedUser = await MV.api.updateUser(loadedUser.id, { password: newPass });
          passForm.reset();
          if (MV.api && typeof MV.api.logActivity === 'function') {
            MV.api.logActivity({
              actorId: loadedUser.id,
              actorName: loadedUser.name,
              actorRole: loadedUser.role,
              action: 'CHANGE_PASSWORD',
              targetType: 'user',
              targetId: loadedUser.id,
              detail: 'Đổi mật khẩu tài khoản thành công',
            }).catch(function () {});
          }
          ui.toast('Đổi mật khẩu thành công!', 'success');
        } catch (err) {
          passErr.textContent = err.message || 'Không thể đổi mật khẩu.';
          passErr.classList.remove('hidden');
        }
      });

      document.addEventListener('mathviz:qachange', load);
      load();
    });
  },

  initSettings: function () {
    document.addEventListener('DOMContentLoaded', function () {
      var MV = window.MathViz;
      if (!MV.auth.enforcePageAccess('settings.html')) return;
      var ui = MV.ui;
      ui.mountPublicLayout('settings');

      var rm = document.getElementById('st-reduced');
      var kx = document.getElementById('st-katex');
      var fontSel = document.getElementById('st-font');
      var notifChk = document.getElementById('st-notif');
      var apiSel = document.getElementById('st-api');

      rm.checked = (function () { try { return localStorage.getItem('mathviz_reduced_motion') === 'true'; } catch (e) { return false; } })();
      kx.value = ui.getKatexScale();
      if (fontSel) fontSel.value = ui.getUiFontScale();
      if (notifChk) notifChk.checked = ui.isNotificationsEnabled();
      apiSel.value = MV.api.getApiSource();

      document.getElementById('st-light').addEventListener('click', function () {
        ui.applyTheme('light');
        ui.toast('Đã chuyển sang Light Mode.', 'info');
      });
      document.getElementById('st-dark').addEventListener('click', function () {
        ui.applyTheme('dark');
        ui.toast('Đã chuyển sang Dark Mode.', 'info');
      });
      rm.addEventListener('change', function () {
        ui.applyReducedMotion(rm.checked);
        ui.toast(rm.checked ? 'Đã bật chế độ giảm chuyển động.' : 'Đã tắt chế độ giảm chuyển động.', 'info');
      });
      kx.addEventListener('change', function () {
        ui.applyKatexScale(kx.value);
        ui.toast('Đã đổi cỡ công thức KaTeX.', 'info');
      });
      if (fontSel) {
        fontSel.addEventListener('change', function () {
          ui.applyUiFontScale(fontSel.value);
          ui.toast('Đã đổi cỡ chữ toàn trang.', 'info');
        });
      }
      if (notifChk) {
        notifChk.addEventListener('change', function () {
          ui.setNotificationsEnabled(notifChk.checked);
          ui.toast(
            notifChk.checked ? 'Đã bật hiển thị chấm đỏ & cảnh báo thông báo.' : 'Đã tắt chấm đỏ thông báo chưa đọc.',
            'info'
          );
        });
      }
      apiSel.addEventListener('change', function () {
        MV.api.setApiSource(apiSel.value);
        ui.toast('Đã đổi nguồn Mock API: ' + (apiSel.value === 'jsonServer' ? 'JSON Server (:3001)' : 'LocalStorage'), 'success');
      });
      document.getElementById('st-reset').addEventListener('click', function () {
        ui.confirmDialog({
          title: 'Khôi phục dữ liệu mẫu?',
          message: 'Mọi thay đổi CRUD sẽ trở về dữ liệu gốc db.json.',
          confirmText: 'Khôi phục ngay',
          onConfirm: function () {
            MV.api.resetDatabase();
            MV.api.setQAMode('normal');
            ui.toast('Đã khôi phục db.json.', 'success');
          },
        });
      });
    });
  },

  initNotifications: function () {
    document.addEventListener('DOMContentLoaded', function () {
      var MV = window.MathViz;
      if (!MV.auth.enforcePageAccess('notifications.html')) return;
      var ui = MV.ui;
      var user = MV.auth.getCurrentUser();
      ui.mountPublicLayout('notifications');

      var root = document.getElementById('nf-host');
      var filter = 'all';
      var items = [];

      function normalizeLink(link) {
        if (!link) return '';
        var clean = String(link).trim().replace(/^\/+/, '');
        if (!clean) return '';
        if (!/\.html($|[?#])/i.test(clean)) {
          var parts = clean.split(/([?#])/);
          clean = parts[0] + '.html' + parts.slice(1).join('');
        }
        return clean;
      }

      function syncHeaderNotifDot() {
        var unreadCount = items.filter(function (n) {
          if (n.read) return false;
          if (n.userId === user.id) return true;
          if (n.targetRole && n.targetRole === user.role) return true;
          if (n.userId === null && !n.targetRole) return true;
          return false;
        }).length;
        var bellBtn = document.querySelector('.nav-notif-btn');
        if (!bellBtn) return;
        var dot = bellBtn.querySelector('.notif-dot');
        var enabled = ui.isNotificationsEnabled();
        if (unreadCount > 0 && enabled) {
          if (!dot) {
            dot = document.createElement('span');
            dot.className = 'notif-dot tabular-nums';
            bellBtn.appendChild(dot);
          }
          dot.classList.remove('hidden');
          dot.textContent = String(unreadCount);
        } else if (dot) {
          dot.remove();
        }
      }

      function render() {
        var mine = items.filter(function (n) {
          var vis = n.userId === user.id || (n.targetRole && n.targetRole === user.role) || (n.userId === null && !n.targetRole);
          if (!vis) return false;
          if (filter === 'unread' && n.read) return false;
          return true;
        });
        document.getElementById('nf-all').className = 'btn ' + (filter === 'all' ? 'btn-primary' : 'btn-outline') + ' btn-sm';
        document.getElementById('nf-unread').className = 'btn ' + (filter === 'unread' ? 'btn-primary' : 'btn-outline') + ' btn-sm';
        syncHeaderNotifDot();

        if (mine.length === 0) {
          root.innerHTML = ui.renderEmptyState('Không có thông báo mới', 'Khi có phản hồi bài làm hoặc đề thi mới, thông báo sẽ hiện tại đây.');
          ui.refreshIcons();
          return;
        }
        root.innerHTML = '<div class="flex-col gap-3">' + mine.map(function (n) {
          var href = normalizeLink(n.link);
          return '<div class="surface-card flex flex-wrap justify-between items-start gap-3" style="padding:16px;' + (!n.read ? 'border-left:4px solid var(--primary)' : '') + '">' +
            '<div class="flex-1">' +
              '<div class="flex items-center gap-2">' +
                '<strong style="font-size:0.9rem">' + ui.escapeHtml(n.title) + '</strong>' +
                (!n.read ? '<span class="badge badge-indigo">Mới</span>' : '') +
              '</div>' +
              '<p class="text-muted mt-1" style="font-size:0.8rem">' + ui.escapeHtml(n.message) + '</p>' +
              '<div class="flex gap-3 mt-2 text-muted" style="font-size:0.72rem">' +
                '<span class="tabular-nums">' + ui.formatDateTimeVN(n.createdAt) + '</span>' +
                (href ? '<a href="' + ui.escapeHtml(href) + '" class="text-primary" style="font-weight:700">Xem chi tiết →</a>' : '') +
              '</div>' +
            '</div>' +
            '<div class="flex gap-1">' +
              (!n.read ? '<button type="button" class="btn btn-ghost btn-sm" data-nf-read="' + n.id + '">Đã đọc</button>' : '') +
              '<button type="button" class="btn btn-ghost btn-icon" data-nf-del="' + n.id + '" aria-label="Xóa thông báo"><i data-lucide="trash-2" style="color:var(--danger)"></i></button>' +
            '</div>' +
          '</div>';
        }).join('') + '</div>';

        root.querySelectorAll('[data-nf-read]').forEach(function (b) {
          b.addEventListener('click', async function () {
            await MV.api.markNotificationRead(Number(b.dataset.nfRead));
            ui.toast('Đã đánh dấu đã đọc.', 'info');
            load();
          });
        });
        root.querySelectorAll('[data-nf-del]').forEach(function (b) {
          b.addEventListener('click', async function () {
            await MV.api.deleteNotification(Number(b.dataset.nfDel));
            ui.toast('Đã xóa thông báo.', 'info');
            load();
          });
        });
        ui.refreshIcons();
      }

      async function load() {
        root.innerHTML = ui.renderLoadingSkeleton(3);
        try {
          items = await MV.api.getNotifications();
          render();
        } catch (err) {
          root.innerHTML = ui.renderErrorState(err.message, 'nf-retry');
          var retryBtn = document.getElementById('nf-retry');
          if (retryBtn) retryBtn.onclick = load;
          ui.refreshIcons();
        }
      }

      document.getElementById('nf-all').addEventListener('click', function () { filter = 'all'; render(); });
      document.getElementById('nf-unread').addEventListener('click', function () { filter = 'unread'; render(); });
      document.getElementById('nf-mark-all').addEventListener('click', async function () {
        await MV.api.markAllNotificationsRead();
        ui.toast('Đã đánh dấu đọc tất cả.', 'success');
        load();
      });
      document.addEventListener('mathviz:qachange', load);
      load();
    });
  },

  init403: function () {
    document.addEventListener('DOMContentLoaded', function () {
      var MV = window.MathViz;
      var ui = MV.ui;
      var user = MV.auth.getCurrentUser();
      var from = ui.getQueryParam('from') || '';
      document.getElementById('err403-msg').textContent =
        'Vai trò hiện tại của bạn là ' + ui.getRoleLabel(user ? user.role : 'guest') +
        (from ? (' và không được phép truy cập đường dẫn ' + from + '.') : '.');

      var homeBtn = document.getElementById('err403-home');
      if (homeBtn) {
        var target = MV.auth.getHomeUrlForRole(user ? user.role : null);
        homeBtn.setAttribute('href', target);
        homeBtn.innerHTML = '<i data-lucide="home"></i> ' + (user ? 'Về không gian của tôi' : 'Về trang chủ');
      }
      ui.refreshIcons();
    });
  },

  init404: function () {
    document.addEventListener('DOMContentLoaded', function () {
      var MV = window.MathViz;
      var ui = MV.ui;
      var user = MV.auth.getCurrentUser();
      var box = document.getElementById('err404-math');
      if (box) box.innerHTML = ui.renderMathBlock('\\lim_{x \\to 404} \\text{page}(x) = \\emptyset');

      var homeBtn = document.getElementById('err404-home');
      if (homeBtn) {
        var target = MV.auth.getHomeUrlForRole(user ? user.role : null);
        homeBtn.setAttribute('href', target);
        homeBtn.innerHTML = '<i data-lucide="home"></i> ' + (user ? 'Về không gian của tôi' : 'Về trang chủ');
      }
      ui.refreshIcons();
    });
  },
};

(function () {
  var body = document.body;
  var key = body && body.dataset && body.dataset.mvShared;
  if (key && window.MathVizShared && typeof window.MathVizShared[key] === 'function') {
    window.MathVizShared[key]();
  }
})();

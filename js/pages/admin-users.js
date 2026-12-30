/* ============================================================================
   MathViz THPT — Admin User Management (admin-users.html)
   ============================================================================ */
document.addEventListener('DOMContentLoaded', function () {
  var MV = window.MathViz;
  if (!MV.auth.enforcePageAccess('admin-users.html')) return;
  var ui = MV.ui;
  var currentUser = MV.auth.getCurrentUser();
  ui.mountWorkspaceLayout('admin-users', 'Quản lý tài khoản', 'Phê duyệt, từ chối, vô hiệu hóa & gán vai trò tài khoản tượng trưng');

  var root = document.getElementById('au-host');
  var badgesEl = document.getElementById('au-badges');
  var searchInp = document.getElementById('au-search');
  var roleSel = document.getElementById('au-role');
  var statusSel = document.getElementById('au-status');
  var users = [];

  function logAdminAction(action, targetId, detail) {
    if (!MV.api || typeof MV.api.logActivity !== 'function') return Promise.resolve();
    return MV.api.logActivity({
      actorId: currentUser ? currentUser.id : null,
      actorName: (currentUser && currentUser.name) || 'Quản trị viên A',
      actorRole: (currentUser && currentUser.role) || 'admin',
      action: action,
      targetType: 'user',
      targetId: targetId,
      detail: detail,
    }).catch(function () {});
  }

  async function notifyPendingDecision(targetUser, nextStatus) {
    if (!MV.api || typeof MV.api.createNotification !== 'function') return;
    var approved = nextStatus === 'active';
    await MV.api.createNotification({
      userId: targetUser.id,
      targetRole: targetUser.role,
      title: approved ? 'Tài khoản của bạn đã được phê duyệt' : 'Yêu cầu kích hoạt tài khoản bị từ chối',
      message: approved
        ? 'Quản trị viên đã phê duyệt tài khoản ' + targetUser.name + ' (' + ui.getRoleLabel(targetUser.role) + '). Bạn có thể sử dụng đầy đủ tính năng ngay bây giờ.'
        : 'Yêu cầu tài khoản ' + targetUser.name + ' đã bị từ chối. Vui lòng liên hệ Quản trị viên để biết thêm chi tiết.',
      type: approved ? 'success' : 'warning',
      read: false,
      link: approved ? 'notifications.html' : 'login.html',
    });
  }

  function openCreateModal() {
    ui.openModal({
      title: 'Tạo tài khoản mới (tên tượng trưng)',
      html:
        '<form id="au-form" class="flex-col gap-3" novalidate>' +
          '<div id="au-err" class="callout callout-danger hidden"></div>' +
          '<div class="field"><label for="auf-name">Họ tên tượng trưng <span class="field-req">*</span></label><input id="auf-name" class="input" placeholder="Ví dụ: Nguyễn Văn G…"></div>' +
          '<div class="field"><label for="auf-email">Email <span class="field-req">*</span></label><input id="auf-email" type="email" class="input" spellcheck="false" placeholder="hocsinh.g@mathviz.edu.vn…"></div>' +
          '<div class="grid-2">' +
            '<div class="field"><label for="auf-role">Vai trò</label><select id="auf-role" class="select"><option value="student">Học sinh</option><option value="teacher">Giáo viên</option><option value="admin">Quản trị viên</option></select></div>' +
            '<div class="field"><label for="auf-class">Lớp / Tổ</label><input id="auf-class" class="input" value="Lớp 12A1"></div>' +
          '</div>' +
          '<div class="flex justify-end gap-2 mt-2"><button type="button" class="btn btn-outline" data-close-modal>Hủy</button><button type="submit" class="btn btn-primary">Tạo tài khoản</button></div>' +
        '</form>',
      onMount: function (body) {
        body.querySelector('#au-form').addEventListener('submit', async function (e) {
          e.preventDefault();
          var errBox = body.querySelector('#au-err');
          errBox.classList.add('hidden');
          var name = body.querySelector('#auf-name').value.trim();
          var email = body.querySelector('#auf-email').value.trim();
          var role = body.querySelector('#auf-role').value;
          var className = body.querySelector('#auf-class').value.trim() || 'Lớp 12A1';
          if (name.length < 3) { errBox.textContent = 'Tên cần ít nhất 3 ký tự.'; errBox.classList.remove('hidden'); return; }
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { errBox.textContent = 'Email chưa hợp lệ.'; errBox.classList.remove('hidden'); return; }
          try {
            var created = await MV.api.createUser({
              name: name,
              email: email,
              password: '123456',
              role: role,
              status: 'active',
              className: className,
            });
            await logAdminAction('CREATE_USER', created.id, 'Tạo tài khoản "' + name + '" (' + ui.getRoleLabel(role) + ')');
            ui.closeModal();
            ui.toast('Đã tạo tài khoản mới (mật khẩu mặc định: 123456).', 'success');
            load();
          } catch (err) {
            errBox.textContent = err.message;
            errBox.classList.remove('hidden');
          }
        });
      },
    });
  }

  function render() {
    var q = (searchInp.value || '').trim().toLowerCase();
    var rf = roleSel.value;
    var sf = statusSel.value;
    badgesEl.innerHTML =
      '<span class="badge">Tổng: ' + users.length + '</span>' +
      '<span class="badge badge-amber">Chờ duyệt: ' + users.filter(function (u) { return u.status === 'pending'; }).length + '</span>' +
      '<span class="badge badge-emerald">Hoạt động: ' + users.filter(function (u) { return u.status === 'active'; }).length + '</span>';

    var list = users.filter(function (u) {
      if (rf !== 'all' && u.role !== rf) return false;
      if (sf !== 'all' && u.status !== sf) return false;
      if (q && u.name.toLowerCase().indexOf(q) === -1 && u.email.toLowerCase().indexOf(q) === -1) return false;
      return true;
    });

    if (list.length === 0) {
      root.innerHTML = ui.renderEmptyState('Không có tài khoản nào khớp bộ lọc', 'Thử thay đổi bộ lọc, từ khóa tìm kiếm hoặc tạo bản ghi mới.');
      ui.refreshIcons();
      return;
    }

    root.innerHTML = '<div class="surface-card table-wrap" style="padding:18px"><table class="data-table"><thead><tr><th>Tài khoản</th><th>Vai trò</th><th>Lớp / Tổ</th><th>Trạng thái</th><th>Ngày tạo</th><th class="text-right">Thao tác</th></tr></thead><tbody>' +
      list.map(function (u) {
        var isSelf = !!(currentUser && Number(currentUser.id) === Number(u.id));
        var sCls = u.status === 'active' ? 'badge-emerald' : (u.status === 'pending' ? 'badge-amber' : 'badge-rose');
        var actions = '';
        if (isSelf) {
          actions = '<span class="badge badge-violet" title="Không thể tự vô hiệu hóa tài khoản đang đăng nhập">Đang đăng nhập</span>';
        } else if (u.status === 'pending') {
          actions = '<button type="button" class="btn btn-success btn-sm" data-au-st="' + u.id + '" data-val="active">Duyệt</button> ' +
            '<button type="button" class="btn btn-outline btn-sm" data-au-cf="' + u.id + '" data-val="rejected">Từ chối</button>';
        } else if (u.status === 'active' && u.role !== 'admin') {
          actions = '<button type="button" class="btn btn-ghost btn-sm" data-au-cf="' + u.id + '" data-val="disabled"><i data-lucide="shield-off" style="color:var(--danger)"></i> Vô hiệu hóa</button>';
        } else if (u.status === 'disabled' || u.status === 'rejected') {
          actions = '<button type="button" class="btn btn-outline btn-sm" data-au-st="' + u.id + '" data-val="active">Kích hoạt lại</button>';
        }

        return '<tr>' +
          '<td><div class="flex items-center gap-2"><span class="avatar-chip avatar-chip-lg">' + ui.escapeHtml(u.avatarInitials) + '</span><div><div class="flex items-center gap-1.5 flex-wrap"><strong>' + ui.escapeHtml(u.name) + '</strong>' + (isSelf ? '<span class="badge badge-indigo">Bạn</span>' : '') + '</div><div class="text-muted" style="font-size:0.74rem">' + ui.escapeHtml(u.email) + '</div></div></div></td>' +
          '<td><select class="select" style="height:34px;width:145px;font-size:0.78rem" data-au-role="' + u.id + '" aria-label="Vai trò của ' + ui.escapeHtml(u.name) + '" ' + (isSelf ? 'disabled title="Không thể tự thay đổi vai trò của chính mình"' : '') + '>' +
            '<option value="student" ' + (u.role === 'student' ? 'selected' : '') + '>Học sinh</option>' +
            '<option value="teacher" ' + (u.role === 'teacher' ? 'selected' : '') + '>Giáo viên</option>' +
            '<option value="admin" ' + (u.role === 'admin' ? 'selected' : '') + '>Quản trị viên</option>' +
          '</select></td>' +
          '<td class="text-muted" style="font-size:0.78rem">' + ui.escapeHtml(u.className) + '</td>' +
          '<td><span class="badge ' + sCls + '">' + ui.getStatusLabel(u.status) + '</span></td>' +
          '<td class="text-muted tabular-nums" style="font-size:0.76rem">' + ui.formatDateVN(u.createdAt) + '</td>' +
          '<td class="text-right">' + actions + '</td>' +
        '</tr>';
      }).join('') + '</tbody></table></div>';

    root.querySelectorAll('[data-au-role]').forEach(function (sel) {
      sel.addEventListener('change', async function () {
        var targetId = Number(sel.dataset.auRole);
        var u = users.find(function (x) { return x.id === targetId; });
        if (currentUser && Number(currentUser.id) === targetId) {
          sel.value = currentUser.role;
          ui.toast('Không thể tự thay đổi vai trò của tài khoản Quản trị viên đang đăng nhập.', 'error');
          return;
        }
        var nextRole = sel.value;
        await MV.api.updateUser(targetId, { role: nextRole });
        await logAdminAction('CHANGE_USER_ROLE', targetId, 'Đổi vai trò của "' + (u ? u.name : ('#' + targetId)) + '" thành ' + ui.getRoleLabel(nextRole));
        ui.toast('Đã cập nhật vai trò tài khoản.', 'success');
        load();
      });
    });

    root.querySelectorAll('[data-au-st]').forEach(function (btn) {
      btn.addEventListener('click', async function () {
        var targetId = Number(btn.dataset.auSt);
        var nextStatus = btn.dataset.val;
        var u = users.find(function (x) { return x.id === targetId; });
        if (currentUser && Number(currentUser.id) === targetId && nextStatus !== 'active') {
          ui.toast('Không thể tự vô hiệu hóa tài khoản đang đăng nhập.', 'error');
          return;
        }
        var wasPending = !!(u && u.status === 'pending');
        await MV.api.updateUser(targetId, { status: nextStatus });
        if (wasPending && u) {
          await notifyPendingDecision(u, nextStatus);
        }
        await logAdminAction(
          wasPending && nextStatus === 'active' ? 'APPROVE_USER' : 'UPDATE_USER_STATUS',
          targetId,
          (wasPending && nextStatus === 'active' ? 'Phê duyệt' : 'Cập nhật trạng thái (' + ui.getStatusLabel(nextStatus) + ')') + ' tài khoản "' + (u ? u.name : ('#' + targetId)) + '"'
        );
        ui.toast(wasPending && nextStatus === 'active' ? 'Đã phê duyệt tài khoản & gửi thông báo!' : 'Đã cập nhật trạng thái tài khoản.', 'success');
        load();
      });
    });

    root.querySelectorAll('[data-au-cf]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var targetId = Number(btn.dataset.auCf);
        var u = users.find(function (x) { return x.id === targetId; });
        var st = btn.dataset.val;
        if (!u) return;
        if (currentUser && Number(currentUser.id) === u.id) {
          ui.toast('Không thể tự vô hiệu hóa tài khoản đang đăng nhập.', 'error');
          return;
        }
        var wasPending = u.status === 'pending';
        ui.confirmDialog({
          title: st === 'rejected' ? 'Từ chối tài khoản?' : 'Vô hiệu hóa tài khoản?',
          message: 'Tài khoản ' + u.name + ' sẽ bị chuyển sang trạng thái ' + ui.getStatusLabel(st) + '.',
          confirmText: 'Xác nhận',
          onConfirm: async function () {
            await MV.api.updateUser(u.id, { status: st });
            if (wasPending && st === 'rejected') {
              await notifyPendingDecision(u, 'rejected');
            }
            await logAdminAction(
              st === 'rejected' ? 'REJECT_USER' : 'DISABLE_USER',
              u.id,
              (st === 'rejected' ? 'Từ chối' : 'Vô hiệu hóa') + ' tài khoản "' + u.name + '"'
            );
            ui.toast((wasPending && st === 'rejected') ? 'Đã từ chối & gửi thông báo tới ' + u.name + '.' : 'Đã cập nhật trạng thái của ' + u.name + '.', 'success');
            load();
          },
        });
      });
    });

    ui.refreshIcons();
  }

  async function load() {
    root.innerHTML = ui.renderLoadingSkeleton(4);
    try {
      users = await MV.api.getUsers();
      render();
    } catch (err) {
      root.innerHTML = ui.renderErrorState(err.message, 'au-retry');
      var r = document.getElementById('au-retry');
      if (r) r.addEventListener('click', load);
      ui.refreshIcons();
    }
  }

  document.getElementById('au-create-btn').addEventListener('click', openCreateModal);
  [searchInp, roleSel, statusSel].forEach(function (el) { el.addEventListener(el === searchInp ? 'input' : 'change', render); });
  document.addEventListener('mathviz:qachange', load);
  load();
});
